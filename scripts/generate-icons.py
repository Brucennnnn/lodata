#!/usr/bin/env python3
"""Generate simple PNG icons for the Loadata extension."""
import os
import struct
import zlib

def make_png(size: int, r: int, g: int, b: int) -> bytes:
    """Create a solid-color PNG with the given size and RGB color."""
    def chunk(name: bytes, data: bytes) -> bytes:
        body = name + data
        return struct.pack('>I', len(data)) + body + struct.pack('>I', zlib.crc32(body) & 0xFFFFFFFF)

    signature = b'\x89PNG\r\n\x1a\n'
    ihdr_data = struct.pack('>IIBBBBB', size, size, 8, 2, 0, 0, 0)
    ihdr = chunk(b'IHDR', ihdr_data)

    # Build raw image: each row = filter byte (0) + RGB pixels
    row = b'\x00' + bytes([r, g, b] * size)
    raw = row * size
    idat = chunk(b'IDAT', zlib.compress(raw, 9))
    iend = chunk(b'IEND', b'')

    return signature + ihdr + idat + iend


def main():
    out_dir = os.path.join(os.path.dirname(__file__), '..', 'icons')
    os.makedirs(out_dir, exist_ok=True)

    # Indigo #6366f1 = R:99 G:102 B:241
    r, g, b = 99, 102, 241

    for size in [16, 48, 128]:
        path = os.path.join(out_dir, f'icon{size}.png')
        with open(path, 'wb') as f:
            f.write(make_png(size, r, g, b))
        print(f'Created {path}')

    print('Icons generated successfully.')


if __name__ == '__main__':
    main()
