"""Generate display derivatives; preserve original images and research evidence.

Requires cwebp (libwebp). Run when film packaging or audit images change.
Generated files are committed; deployment does not require an image encoder.
"""
from pathlib import Path
from subprocess import run

root = Path(__file__).resolve().parents[1]
sources = sorted((root / 'static/films').glob('*.png'))
before = after = 0
for source in sources:
    target = source.with_suffix('.webp')
    run(['cwebp', '-quiet', '-q', '85', '-m', '6', '-resize', '160', '160', str(source), '-o', str(target)], check=True)
    before += source.stat().st_size
    after += target.stat().st_size
for source in sorted((root / 'static/research-assets').glob('*audit.png')):
    target = source.with_suffix('.webp')
    # Lossless derivatives retain chart labels and threshold annotations.
    run(['cwebp', '-quiet', '-lossless', '-m', '6', str(source), '-o', str(target)], check=True)
    before += source.stat().st_size
    after += target.stat().st_size
print(f'{len(sources)} film thumbnails and 2 lossless charts: {before:,} → {after:,} bytes ({100 * (1-after/before):.1f}% smaller).')
