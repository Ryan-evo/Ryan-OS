#!/usr/bin/env python3
"""Replace selected records in a private V4 shard package, reusing its data."""
import argparse
from collections import defaultdict
from hashlib import sha256
import json
import os
from pathlib import Path
import tempfile

MAX_BLOCK = 2 * 1024 * 1024


def digest(data):
    return sha256(data).hexdigest()


def encode(value):
    return json.dumps(value, ensure_ascii=False, allow_nan=False, sort_keys=True, separators=(',', ':')).encode()


def checked(data, size, expected):
    if len(data) != size or digest(data) != expected:
        raise ValueError('Study pack checksum mismatch')
    return data


class PackEditor:
    def __init__(self, source, target, descriptor):
        self.source = source
        self.target = target
        self.chunk_size = descriptor['chunkSize']
        if not 0 < self.chunk_size <= 8 * 1024 * 1024:
            raise ValueError('Source chunk size exceeds reader limits')
        self.chunks = []
        self.buffer = bytearray()
        self.original = descriptor
        self.manifest = json.loads(self.read(descriptor['manifest']))
        if self.manifest['format'] != 'ryan-study-shards-v1' or self.manifest['hash'] != descriptor['hash']:
            raise ValueError('Unexpected study pack format or release')
        self.buckets = {bucket: json.loads(self.read(pointer))
                        for bucket, pointer in self.manifest['routes'].items()}

    def read(self, pointer):
        part, offset, size, expected, *_ = pointer
        if offset < 0 or size <= 0 or offset + size > self.original['chunks'][part]['size']:
            raise ValueError('Invalid study pack pointer')
        self.source.seek(part * self.chunk_size + offset)
        return checked(self.source.read(size), size, expected)

    def copy_original(self):
        self.source.seek(0)
        for index, part in enumerate(self.original['chunks']):
            data = checked(self.source.read(part['size']), part['size'], part['sha256'])
            if len(data) > self.chunk_size or (index + 1 < len(self.original['chunks']) and
                                              len(data) != self.chunk_size):
                raise ValueError('Unexpected short source chunk')
            self.buffer.extend(data)
            self.flush(pad=True)
        if self.source.read(1):
            raise ValueError('Extra bytes in original package')

    def flush(self, pad=False):
        if not self.buffer:
            return
        if pad:
            self.buffer.extend(b'\0' * (self.chunk_size - len(self.buffer)))
        self.chunks.append({'sha256': digest(self.buffer), 'size': len(self.buffer)})
        self.target.write(self.buffer)
        self.buffer.clear()

    def append(self, data):
        if not 0 < len(data) <= min(self.chunk_size, MAX_BLOCK):
            raise ValueError('Replacement block exceeds reader limits')
        if len(self.buffer) + len(data) > self.chunk_size:
            self.flush(pad=True)
        pointer = [len(self.chunks), len(self.buffer), len(data), digest(data)]
        self.buffer.extend(data)
        return pointer

    def route(self, name, pointer):
        bucket = digest(name.encode())[:2]
        self.buckets.setdefault(bucket, {})[name] = pointer

    def write_release(self, changes, image_directory, version):
        old_buckets = {key: dict(b) for key, b in self.buckets.items()}
        self.copy_original()
        pending = defaultdict(list)
        keys = set()
        for kind, key, value in changes['records']:
            name = f'{kind}:{key}'
            if name in keys or kind == 'image':
                raise ValueError(f'Duplicate or invalid replacement route: {name}')
            keys.add(name)
            pending[kind].append(([kind, key, value], name))
        for group in pending.values():
            block, names, size = [], [], 2
            for value, name in group:
                payload = encode(value)
                if block and size + len(payload) + 1 > MAX_BLOCK:
                    pointer = self.append(b'[' + b','.join(block) + b']')
                    for route in names:
                        self.route(route, pointer)
                    block, names, size = [], [], 2
                block.append(payload)
                names.append(name)
                size += len(payload) + 1
            pointer = self.append(b'[' + b','.join(block) + b']')
            for route in names:
                self.route(route, pointer)
        for key, item in changes.get('images', {}).items():
            name = Path(item['file'])
            if name.name != str(name) or item['mime'] not in ('image/png', 'image/jpeg', 'image/webp'):
                raise ValueError(f'Invalid image record: {key}')
            pointer = self.append((image_directory / name).read_bytes())
            self.route(f'image:{key}', [*pointer, item['mime']])
        for bucket, routes in self.buckets.items():
            if routes != old_buckets.get(bucket):
                self.manifest['routes'][bucket] = self.append(encode(routes))
        self.manifest.update(changes.get('metadata', {}), version=version)
        self.manifest.pop('hash')
        self.manifest['hash'] = digest(encode(self.manifest))
        pointer = self.append(encode(self.manifest))
        self.flush()
        if len(self.chunks) > 100:
            raise ValueError('Updated package has too many chunks')
        return {'hash': self.manifest['hash'], 'version': version, 'manifest': pointer,
                'chunks': self.chunks, 'chunkSize': self.chunk_size,
                'size': sum(part['size'] for part in self.chunks)}


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--base-pack', type=Path, required=True)
    parser.add_argument('--base-descriptor', type=Path, required=True)
    parser.add_argument('--changes', type=Path, required=True)
    parser.add_argument('--version', required=True)
    parser.add_argument('--out', type=Path, required=True)
    args = parser.parse_args()
    descriptor = json.loads(args.base_descriptor.read_bytes())
    changes = json.loads(args.changes.read_bytes())
    target = args.out
    if target.exists():
        raise FileExistsError(target)
    if set(changes.get('metadata', {})) - {'counts', 'mathClassification'}:
        raise ValueError('Replacement metadata is limited to resource counts and classification')
    target.mkdir(parents=True)
    pack = target / 'resources.ryanstudy'
    with tempfile.NamedTemporaryFile(dir=target) as handle, args.base_pack.open('rb') as original:
        editor = PackEditor(original, handle, descriptor)
        result = editor.write_release(changes, args.changes.parent, args.version)
        handle.flush()
        os.link(handle.name, pack)
    with (target / 'install.json').open('xb') as output:
        output.write(encode(result) + b'\n')


if __name__ == '__main__':
    main()
