"""Reproduce approximate MTF50 readings from seven manufacturer PDF vector plots.

Requires pdfplumber. Run from any directory. Output is derived research evidence,
not a manufacturer's numeric specification or a camera megapixel measurement.
The calibration coordinates below are PDF points from inspected labeled grids.
No curve is extrapolated beyond its published endpoint.
"""
from pathlib import Path
import hashlib
import json
import pdfplumber

ROOT = Path(__file__).resolve().parents[2]
CALIBRATIONS = [
    # film, PDF page (one-based), plot bounds (top-down PDF points),
    # x at 10 cycles/mm, x at 100 cycles/mm, y at 50% response.
    ('kodak_portra_160', 4, (349, 350, 552, 504), 421.814, 494.677, 390.482),
    ('kodak_portra_400', 4, (348, 345, 552, 512), 421.598, 494.715, 388.866),
    ('kodak_portra_800', 5, (71, 345, 275, 500), 144.481, 217.337, 385.724),
    ('kodak_ektar_100', 4, (347, 358, 551, 512), 420.478, 493.326, 398.269),
    ('kodak_ektachrome_e100', 3, (357, 126, 561, 280), 430.530, 503.369, 166.886),
    ('kodak_aerocolor_iv_2460', 5, (359, 77, 563, 231), 432.413, 505.265, 117.693),
    ('kodak_verita_200d', 3, (68, 229, 270, 366), 169.1145712, 269.684596, 288.3916181),
]


def flatten(path):
    """Sample cubic Bezier segments, preserving straight-line endpoints."""
    points = []
    for op, *args in path:
        if op == 'm':
            if points:
                raise ValueError('Unexpected multi-subpath curve')
            points.append(args[0])
        elif op == 'l':
            points.append(args[0])
        elif op == 'c':
            p0 = points[-1]
            p1, p2, p3 = args
            for step in range(1, 201):
                t = step / 200
                u = 1 - t
                points.append(tuple(u**3*p0[k] + 3*u*u*t*p1[k] +
                                    3*u*t*t*p2[k] + t**3*p3[k] for k in (0, 1)))
        else:
            raise ValueError(f'Unsupported curve operator: {op}')
    return points


def crossing(points, target_y):
    hits = []
    for a, b in zip(points, points[1:]):
        if a[1] <= target_y < b[1]:
            t = (target_y - a[1]) / (b[1] - a[1])
            hits.append(a[0] + t*(b[0] - a[0]))
    if len(hits) != 1:
        raise ValueError(f'Expected one falling-response crossing, found {len(hits)}')
    return hits[0]


def main():
    output = []
    for film, page_number, bounds, x10, x100, y50 in CALIBRATIONS:
        pdf = ROOT / 'static' / 'datasheets' / (film + '.pdf')
        with pdfplumber.open(pdf) as doc:
            page = doc.pages[page_number-1]
            curves = [c for c in page.curves if c['stroke'] and not c['fill'] and
                      70 < c['width'] < 180 and c['height'] < 100 and len(c['path']) > 5 and
                      bounds[0] <= c['x0'] < c['x1'] <= bounds[2] and
                      bounds[1] <= c['top'] < c['bottom'] <= bounds[3]]
            if len(curves) != 3:
                raise ValueError(f'{film}: expected three RGB curves, found {len(curves)}')
            readings = []
            for c in curves:
                x = crossing(flatten(c['path']), y50)
                frequency = 10 ** (1 + (x-x10)/(x100-x10))
                readings.append({'intersectionPdfPoints': [round(x, 6), y50],
                                 'cyclesPerMm': round(frequency, 6)})
            frequencies = sorted(r['cyclesPerMm'] for r in readings)
            output.append({
                'filmId': film, 'sourceFile': str(pdf.relative_to(ROOT)),
                'sourceSha256': hashlib.sha256(pdf.read_bytes()).hexdigest(),
                'page': page_number, 'derivation': 'graph-digitized-vector',
                'thresholdPercent': 50, 'uncertainty': None,
                'rangeMeaning': 'Minimum and maximum across the three plotted color-layer curves; not a confidence interval.',
                'calibrationPdfPoints': {'plotBounds': bounds, 'x10': x10, 'x100': x100, 'y50': y50},
                'curveReadings': readings, 'cyclesPerMmRange': [frequencies[0], frequencies[-1]],
                'unitInterpretation': 'Published axis explicitly states cycles/mm; one cycle is one line pair.',
                'minimumSamplingMegapixels35mmRange': [round(4*24*36*f*f/1e6, 6) for f in (frequencies[0], frequencies[-1])],
                'mtf10': None, 'mtf10Reason': 'MTF10 not extracted in this audit; no extrapolated limiting-resolution figure supplied.',
                'warning': 'Approximate film-only response threshold. Not limiting resolution, not independently measured, and not equivalent camera detail.'
            })
    dest = Path(__file__).with_name('mtf-estimates.json')
    dest.write_text(json.dumps(output, indent=2) + '\n')
    for r in output:
        print(r['filmId'], [round(x, 1) for x in r['cyclesPerMmRange']],
              [round(x, 1) for x in r['minimumSamplingMegapixels35mmRange']])


if __name__ == '__main__':
    main()
