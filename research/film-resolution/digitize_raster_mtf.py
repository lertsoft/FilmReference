"""Approximate color-layer MTF50 envelopes from inspected embedded PDF charts.

Requires pypdf and Pillow. Raster curves often overlap; this reads their outer
frequency envelope, not each individual color layer. Two probes straddle the
50% grid, avoiding the grid itself. Limits exclude endpoint labels. Coordinates
are manually calibrated from labeled axes. No formal error model is available.
"""
from pathlib import Path
from io import BytesIO
import hashlib
import json
from PIL import Image
from pypdf import PdfReader

ROOT = Path(__file__).resolve().parents[2]
# film, page (one-based), image index, x10, x100, y50, x search bounds.
CALIBRATIONS = [
    ('kodak_vision3_50d', 3, 2, 321, 530, 193, (390, 490)),
    ('kodak_vision3_200t', 3, 2, 335, 558, 214, (425, 530)),
    ('kodak_vision3_250d', 3, 2, 308, 521, 190, (400, 495)),
    ('kodak_vision3_500t', 3, 2, 326, 550, 201, (415, 515)),
    ('kodak_ektachrome_100d', 2, 0, 351, 544, 254, (385, 500)),
]


def main():
    records = []
    for film, page, index, x10, x100, y50, bounds in CALIBRATIONS:
        pdf = ROOT / 'static/datasheets' / (film + '.pdf')
        embedded = PdfReader(pdf).pages[page-1].images[index]
        im = Image.open(BytesIO(embedded.data)).convert('RGB')
        pixels = im.load()
        probes = []
        for y in [y50-5, y50+5]:
            hits = []
            for x in range(*bounds):
                rgb = pixels[x, y]
                if film == 'kodak_ektachrome_100d':
                    # The source has colored curves and gray gridlines.
                    on_curve = max(rgb) - min(rgb) > 60 and min(rgb) < 170
                else:
                    dark = lambda yy: sum(pixels[x, yy]) < 450
                    # Reject a column that remains black throughout the vertical neighborhood.
                    on_curve = dark(y) and sum(dark(yy) for yy in range(y50-20, y50+21)) <= 30
                if on_curve:
                    hits.append(x)
            if not hits:
                raise ValueError(f'{film}: probe at {y} did not meet any curve')
            probes.append({'y': y, 'minX': min(hits), 'maxX': max(hits)})
        intersections = [(probes[0][key] + probes[1][key])/2 for key in ['minX', 'maxX']]
        frequencies = [10**(1+(x-x10)/(x100-x10)) for x in intersections]
        records.append({
            'filmId': film, 'sourceFile': str(pdf.relative_to(ROOT)),
            'sourceSha256': hashlib.sha256(pdf.read_bytes()).hexdigest(),
            'page': page, 'embeddedImageIndex': index, 'imageSize': im.size,
            'embeddedImageSha256': hashlib.sha256(embedded.data).hexdigest(),
            'derivation': 'graph-digitized-raster-envelope', 'thresholdPercent': 50,
            'calibrationPixels': {'x10': x10, 'x100': x100, 'y50': y50, 'searchBounds': bounds},
            'probes': probes, 'interpolatedEnvelopeX': intersections,
            'cyclesPerMmRange': [round(x, 6) for x in frequencies],
            'minimumSamplingMegapixels35mmRange': [round(4*24*36*x*x/1e6, 6) for x in frequencies],
            'unitInterpretation': 'Published axis explicitly states cycles/mm; one cycle is one line pair.',
            'uncertainty': None, 'mtf10': None,
            'rangeMeaning': 'Approximate outer frequency envelope across the plotted color curves; not a confidence interval.',
            'warning': 'Raster probe interpolation and manually selected chart bounds; read coarsely. Film-only response, not camera equivalence. No extrapolation or independent measurement.'
        })
    Path(__file__).with_name('raster-mtf-estimates.json').write_text(json.dumps(records, indent=2)+'\n')
    for r in records:
        print(r['filmId'], [round(x, 1) for x in r['cyclesPerMmRange']])


if __name__ == '__main__':
    main()
