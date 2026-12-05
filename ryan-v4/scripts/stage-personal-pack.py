#!/usr/bin/env python3
"""Stage the verified private package as unchanged, content-addressed storage objects."""
import argparse
import hashlib
import json
from pathlib import Path


def stage(package, descriptor, target):
    raw = descriptor.read_bytes()
    manifest = json.loads(raw)
    chunks = manifest['chunks']
    if not 1 <= len(chunks) <= 100 or target.exists():
        raise ValueError('Use a new output folder and a supported package descriptor')
    parts = target / 'parts'
    parts.mkdir(parents=True)
    with package.open('rb') as source:
        for part in chunks:
            size = part['size']
            if type(size) is not int or not 0 < size <= 8 * 1024 * 1024:
                raise ValueError('Invalid shard size')
            data = source.read(size)
            digest = hashlib.sha256(data).hexdigest()
            if len(data) != size or digest != part['sha256']:
                raise ValueError('Private package does not match the descriptor')
            (parts / f'{digest}.bin').write_bytes(data)
        if source.read(1) or source.tell() != manifest['size']:
            raise ValueError('Private package size mismatch')
    (target / 'install.json').write_bytes(raw)


if __name__ == '__main__':
    args = argparse.ArgumentParser(description=__doc__)
    args.add_argument('package', type=Path)
    args.add_argument('descriptor', type=Path)
    args.add_argument('target', type=Path)
    options = args.parse_args()
    stage(options.package, options.descriptor, options.target)
