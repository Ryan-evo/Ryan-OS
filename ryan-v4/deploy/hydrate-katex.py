"""Install the exact public KaTeX distribution required by the build lock."""
import hashlib
import io
import json
from pathlib import Path
import tarfile
from urllib.request import urlopen

root = Path(__file__).resolve().parents[1]
lock = json.loads((root / 'dependencies.lock.json').read_text())['katex']
app = root / 'app'
source = lock['source']
if source != f"https://registry.npmjs.org/katex/-/katex-{lock['version']}.tgz":
    raise SystemExit('Unexpected KaTeX package URL')
with urlopen(source, timeout=30) as response:
    payload = response.read(16 * 1024 * 1024 + 1)
if hashlib.sha256(payload).hexdigest() != lock['archive_sha256']:
    raise SystemExit('KaTeX distribution hash mismatch')
with tarfile.open(fileobj=io.BytesIO(payload), mode='r:gz') as archive:
    for target, expected in lock['files'].items():
        path = Path(target)
        if not path.is_relative_to('vendor/katex') or '..' in path.parts:
            raise SystemExit(f'Unexpected KaTeX path: {target}')
        relative = path.relative_to('vendor/katex').as_posix()
        published = 'package/LICENSE' if relative == 'LICENSE' else 'package/dist/' + relative
        with archive.extractfile(published) as source_file:
            content = source_file.read()
        if hashlib.sha256(content).hexdigest() != expected:
            raise SystemExit(f'KaTeX file hash mismatch: {relative}')
        dest = app / path
        dest.parent.mkdir(parents=True, exist_ok=True)
        dest.write_bytes(content)
