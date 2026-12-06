#!/usr/bin/env python3
"""Build the static, data-free application shell from a fixed source allowlist."""
import argparse
import hashlib
from html import escape
import json
import os
import re
from pathlib import Path
import shutil
import subprocess
import struct
import zlib

ROOT = Path(__file__).resolve().parents[1]
SOURCE = ROOT / 'app'
APP_RELEASE = 'v1.1.8.19'
# Keep this allowlist narrow. Each file is an exact block from the approved
# public bundle, not a separate or reclassified question bank.
QUICK_START_KEYS = ('catalog:math', 'directory:math', 'classification:math',
                    'prompt:ZY:ZY2027-M1-A-00-006', 'answer:ZY:ZY2027-M1-A-00-006')
FILES = ['index.html', 'manifest.webmanifest', 'study.css', 'main.mjs', 'ui.mjs', 'storage.mjs',
         'math-tiers.mjs','math-stage-references.mjs','math-completion-index.mjs','math-completion-data.mjs','math-completion-page.mjs','math-audit-archive.mjs','math-audit-archive-data.mjs','review-state.mjs', 'review-page.mjs','progress.mjs','search.mjs','math-extras.mjs','legacy-exams.mjs','legacy-exam-audit.mjs','question-edit.mjs','browser-release.mjs','public-study.mjs', 'public-questions.mjs', 'public-math-directory.mjs', 'companion.mjs', 'planning.mjs', 'reward-dates.mjs', 'dogs/corgi.webp', 'dogs/samoyed.webp', 'dogs/retriever.webp', 'dogs/dachshund.webp', 'courses.mjs', 'sessions.mjs', 'practice.mjs', 'vendor/katex/LICENSE', 'vendor/katex/katex.mjs', 'vendor/katex/katex.min.css']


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


def public_resource_files(directory):
    descriptor_path = directory / 'install.json'
    raw = descriptor_path.read_bytes()
    approval = json.loads((directory / 'publication.json').read_bytes())
    if approval.get('descriptor_sha256') != sha(raw) or not approval.get('rights_reference', '').strip():
        raise SystemExit('Public resource descriptor needs a matching publication approval.')
    descriptor = json.loads(raw)
    chunks = descriptor['chunks']
    hash_pattern = re.compile(r'[0-9a-f]{64}')
    if not hash_pattern.fullmatch(descriptor['hash']) or not 1 <= len(chunks) <= 100:
        raise SystemExit('Invalid public resource descriptor.')
    files = {'install.json': descriptor_path}
    total = 0
    for part in chunks:
        digest, size = part['sha256'], part['size']
        if not hash_pattern.fullmatch(digest) or type(size) is not int or not 0 < size <= 8 * 1024 * 1024:
            raise SystemExit('Invalid public resource chunk.')
        name = f'parts/{digest}.bin'
        path = directory / name
        if path.stat().st_size != size or sha(path.read_bytes()) != digest:
            raise SystemExit(f'Public resource chunk checksum mismatch: {name}')
        files[name] = path
        total += size
    if descriptor['size'] != total:
        raise SystemExit('Public resource size does not match the descriptor.')
    def read_block(pointer):
        index, offset, size, digest = pointer[:4]
        if (not 0 <= index < len(chunks) or not 0 <= offset or not 0 < size <= 2 * 1024 * 1024 or
                offset + size > chunks[index]['size']):
            raise SystemExit('Public resource pointer is invalid.')
        with files[f"parts/{chunks[index]['sha256']}.bin"].open('rb') as part:
            part.seek(offset)
            data = part.read(size)
        if sha(data) != digest:
            raise SystemExit('Public resource block checksum mismatch.')
        return data

    manifest_bytes = read_block(descriptor['manifest'])
    manifest = json.loads(manifest_bytes)
    if manifest['hash'] != descriptor['hash'] or manifest['format'] != 'ryan-study-shards-v1':
        raise SystemExit('Public resource manifest format mismatch.')
    legacy_name = 'legacy-exam:index'
    directory = manifest['routes'].get(sha(legacy_name.encode())[:2])
    legacy = json.loads(read_block(directory)).get(legacy_name) if directory else None
    has_legacy_exams = legacy and any(kind == 'legacy-exam' and key == 'index' and value
                                    for kind, key, value in json.loads(read_block(legacy)))
    summary = {'counts': manifest['counts'], 'legacyExams': bool(has_legacy_exams),
               'size': descriptor['size'], 'chunks': descriptor['chunks'],
               'entryDigest': descriptor['manifest'][3]}
    inline = {f"entry-{descriptor['manifest'][3]}.json": manifest_bytes}
    shortcuts = {}
    for name in QUICK_START_KEYS:
        directory = manifest['routes'].get(sha(name.encode())[:2])
        if not directory:
            continue
        directory_bytes = read_block(directory)
        pointer = json.loads(directory_bytes).get(name)
        if pointer:
            shortcuts[name] = [directory[3], pointer]
            inline[f'quick/{directory[3]}.bin'] = directory_bytes
            inline[f'quick/{pointer[3]}.bin'] = read_block(pointer)
    quick = {name: data for name, data in inline.items() if name.startswith('quick/')}
    if sum(map(len, quick.values())) > 5 * 1024 * 1024 // 2:
        raise SystemExit('Quick-start derivatives would exceed their 2.5 MiB budget.')
    summary['quickRoutes'] = shortcuts
    summary['quickBlocks'] = [Path(name).stem for name in quick]
    return files, inline, summary


def build(out, hosted=False, local=False, public=False, public_resources=None, personal_project='', personal_key=''):
    if out.exists():
        raise SystemExit('Use a new empty public build directory.')
    if public_resources and (not public or hosted or local):
        raise SystemExit('Static resource publication requires a standalone public build.')
    personal = bool(personal_project or personal_key)
    if personal and (not public or public_resources or hosted or local or
                     not re.fullmatch(r'https://[a-z0-9]{20}\.supabase\.co', personal_project) or
                     not re.fullmatch(r'sb_publishable_[A-Za-z0-9_-]+', personal_key)):
        raise SystemExit('Personal sync needs a Supabase project URL and a browser publishable key only.')
    resources, public_blocks, bank_summary = public_resource_files(public_resources) if public_resources else ({}, {}, None)
    css = (SOURCE / 'vendor/katex/katex.min.css').read_text()
    fonts = sorted(set(re.findall(r'url\((fonts/[\w.-]+)\)', css)))
    filenames = FILES + ['personal-sync.mjs'] + [f'vendor/katex/{f}' for f in fonts]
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
        if personal:
            attrs = f'data-personal-project="{personal_project}" data-personal-key="{personal_key}"'
            index.write_text(index.read_text().replace('data-public="true"', f'data-public="true" {attrs}')
                             .replace("connect-src 'none'", f"connect-src {personal_project}"))
        if resources:
            summary = escape(json.dumps(bank_summary, separators=(',', ':')), quote=True)
            attrs = f'data-public="true" data-public-resources="true" data-public-bank="{summary}"'
            index.write_text(index.read_text().replace('data-public="true"', attrs)
                             .replace("connect-src 'none'", "connect-src 'self'"))
    for size in (192, 512):
        name = f'icon-{size}.png'
        (out / name).write_bytes(draw_icon(size))
        filenames.append(name)
    if local:
        from legacy_exams import copy_legacy_exams
        filenames.extend(copy_legacy_exams(ROOT.parent, out))
    template = (SOURCE / 'sw.template.js').read_text()
    index = out / 'index.html'
    index.write_text(index.read_text().replace('<html lang="zh-CN"', f'<html lang="zh-CN" data-release="{APP_RELEASE}"', 1))
    hashes = {name: sha((out / name).read_bytes()) for name in filenames}
    app_version = sha(json.dumps(hashes, sort_keys=True).encode() + template.encode())[:12]
    index = out / 'index.html'
    index.write_text(index.read_text().replace('<html lang="zh-CN"', f'<html lang="zh-CN" data-version="{app_version}"'))
    document = 'index.html'
    if hosted and public:
        # Hosted HTML is decorated by the platform. Cache the same document as inert bytes.
        document = 'index.offline'
        shutil.copyfile(out / 'index.html', out / document)
        filenames.append(document)
        del hashes['index.html']
    hashes[document] = sha((out / document).read_bytes())
    version = sha(json.dumps(hashes, sort_keys=True).encode() + template.encode())[:16]
    script = template.replace('__RYAN_VERSION__', version).replace('__RYAN_FILES__', json.dumps(hashes)).replace('__RYAN_DOCUMENT__', document)
    (out / 'sw.js').write_text(script)
    (out / '.nojekyll').touch()
    resource_names = [f'study-resources/{name}' for name in resources]
    total_bytes = sum((out / name).stat().st_size for name in filenames + ['sw.js'])
    total_bytes += sum(path.stat().st_size for path in resources.values()) + sum(map(len, public_blocks.values()))
    if total_bytes > 1_000_000_000:
        raise SystemExit('Published files would exceed the GitHub Pages 1 GB limit.')
    for name, path in zip(resource_names, resources.values()):
        target = out / name
        target.parent.mkdir(parents=True, exist_ok=True)
        shutil.copyfile(path, target)
    for name, data in public_blocks.items():
        target = out / 'study-resources' / name
        target.parent.mkdir(parents=True, exist_ok=True)
        target.write_bytes(data)
        resource_names.append(f'study-resources/{name}')
    output_files = sorted(str(p.relative_to(out)) for p in out.rglob('*') if p.is_file())
    assert set(output_files) == set(filenames + resource_names) | {'sw.js', '.nojekyll'}
    print(json.dumps({'shell_version': version, 'files': len(output_files), 'bytes':
                      total_bytes, 'resource_bytes': sum(path.stat().st_size for path in resources.values()) + sum(map(len, public_blocks.values()))}, indent=2))


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--out', type=Path, default=ROOT / 'dist')
    parser.add_argument('--public', action='store_true')
    parser.add_argument('--public-resources', type=Path, help='Approved static shard release directory')
    args = parser.parse_args()
    public_resources = args.public_resources
    cloudflare_bundle = ROOT / 'deploy' / 'cloudflare-bank-v45'
    if (public_resources is None and args.public and os.environ.get('CF_PAGES') == '1'
            and os.environ.get('CF_PAGES_BRANCH') == 'main' and cloudflare_bundle.is_dir()):
        public_resources = cloudflare_bundle
    build(args.out, public=args.public, public_resources=public_resources,
          personal_project=os.environ.get('RYAN_PERSONAL_PROJECT_URL', ''),
          personal_key=os.environ.get('RYAN_PERSONAL_PUBLISHABLE_KEY', ''))
