#!/usr/bin/env python3
"""Build the static, data-free application shell from a fixed source allowlist."""
import argparse
import hashlib
import json
import re
from pathlib import Path
import shutil
import subprocess
import struct
import zlib

ROOT = Path(__file__).resolve().parents[1]
SOURCE = ROOT / 'app'
FILES = ['index.html', 'manifest.webmanifest', 'study.css', 'main.mjs', 'ui.mjs', 'storage.mjs',
         'review-state.mjs', 'review-page.mjs','progress.mjs','search.mjs','math-extras.mjs','legacy-exams.mjs','question-edit.mjs','browser-release.mjs','public-study.mjs', 'companion.mjs', 'planning.mjs', 'reward-dates.mjs', 'dogs/corgi.webp', 'dogs/samoyed.webp', 'dogs/retriever.webp', 'dogs/dachshund.webp', 'courses.mjs', 'sessions.mjs', 'practice.mjs', 'vendor/katex/LICENSE', 'vendor/katex/katex.mjs', 'vendor/katex/katex.min.css']


def png_chunk(name, value):
    return struct.pack('>I', len(value)) + name + value + struct.pack('>I', zlib.crc32(name + value))


def draw_icon(size):
    background = b'\x14\x3b\x32'
    foreground = b'\xe7\xf6\xe9'
    lines = []
    for y in range(size):
        row = bytearray(b'\x00')
        v = y / size
        for x in range(size):
            u = x / size
            upright = .29 <= u <= .39 and .26 <= v <= .74
            outer = ((u - .44) / .25) ** 2 + ((v - .417) / .157) ** 2 <= 1
            inner = ((u - .45) / .145) ** 2 + ((v - .416) / .064) ** 2 < 1
            bowl = .36 <= u <= .70 and .26 <= v <= .575 and outer and not inner
            leg = .53 <= v <= .74 and abs(u - (.49 + (v - .53) * .83)) <= .059
            row.extend(foreground if upright or bowl or leg else background)
        lines.append(row)
    return b'\x89PNG\r\n\x1a\n' + png_chunk(b'IHDR', struct.pack('>IIBBBBB', size, size, 8, 2, 0, 0, 0)) + \
        png_chunk(b'IDAT', zlib.compress(b''.join(lines), 9)) + png_chunk(b'IEND', b'')


def sha(data):
    return hashlib.sha256(data).hexdigest()


def build(out, hosted=False, local=False, public=False):
    if out.exists():
        raise SystemExit('Use a new empty public build directory.')
    css = (SOURCE / 'vendor/katex/katex.min.css').read_text()
    fonts = sorted(set(re.findall(r'url\((fonts/[\w.-]+)\)', css)))
    filenames = FILES + [f'vendor/katex/{f}' for f in fonts]
    lock = json.loads((ROOT / 'dependencies.lock.json').read_text())['katex']
    vendored = {n for n in filenames if n.startswith('vendor/')}
    if vendored != lock['files'].keys() or any(sha((SOURCE / n).read_bytes()) != lock['files'][n] for n in vendored):
        raise SystemExit('KaTeX vendor lock failed')
    out.mkdir(parents=True)
    for name in filenames:
        file = out / name
        file.parent.mkdir(parents=True, exist_ok=True)
        shutil.copyfile(SOURCE / name, file)
    # Compile the original reward computation without bringing legacy question banks into the shell.
    compiler = "import {stripTypeScriptTypes} from 'node:module'; import {readFileSync} from 'node:fs'; process.stdout.write(stripTypeScriptTypes(readFileSync(0,'utf8')));"
    for source, output in [('rewards.ts','reward-rules.mjs'), ('tasks.ts','task-rules.mjs')]:
        script = (ROOT.parent / 'src' / source).read_text().replace("'./domain.ts'", "'./reward-dates.mjs'")
        compiled = subprocess.run(['node','--no-warnings','--input-type=module','-e',compiler],
                                  input=script, text=True, capture_output=True, check=True)
        (out / output).write_text(compiled.stdout)
        filenames.append(output)
    if hosted:
        index = out / 'index.html'
        index.write_text(index.read_text().replace('<html lang="zh-CN">', '<html lang="zh-CN" data-hosted="true">')
                         .replace("connect-src 'none'", "connect-src 'self'"))
    if local:
        index = out / 'index.html'
        index.write_text(index.read_text().replace('data-hosted="true"', 'data-hosted="true" data-local="true"'))
    if public:
        index = out / 'index.html'
        index.write_text(index.read_text().replace('<html lang="zh-CN"', '<html lang="zh-CN" data-public="true"'))
    for size in (192, 512):
        name = f'icon-{size}.png'
        (out / name).write_bytes(draw_icon(size))
        filenames.append(name)
    if local:
        from legacy_exams import copy_legacy_exams
        filenames.extend(copy_legacy_exams(ROOT.parent, out))
    document = 'index.html'
    if hosted and public:
        # Hosted HTML is decorated by the platform. Cache the same document as inert bytes.
        document = 'index.offline'
        shutil.copyfile(out / 'index.html', out / document)
        filenames.append(document)
    hashes = {name: sha((out / name).read_bytes()) for name in filenames
              if name != 'index.html' or document == name}
    template = (SOURCE / 'sw.template.js').read_text()
    version = sha(json.dumps(hashes, sort_keys=True).encode() + template.encode())[:16]
    script = template.replace('__RYAN_VERSION__', version).replace('__RYAN_FILES__', json.dumps(hashes)).replace('__RYAN_DOCUMENT__', document)
    (out / 'sw.js').write_text(script)
    (out / '.nojekyll').touch()
    output_files = sorted(str(p.relative_to(out)) for p in out.rglob('*') if p.is_file())
    assert set(output_files) == set(filenames) | {'sw.js', '.nojekyll'}
    print(json.dumps({'shell_version': version, 'files': len(output_files), 'bytes':
                      sum((out / name).stat().st_size for name in output_files)}, indent=2))


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--out', type=Path, default=ROOT / 'dist')
    parser.add_argument('--public', action='store_true')
    args = parser.parse_args()
    build(args.out, public=args.public)
