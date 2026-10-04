"""Read additional, visually reviewed MTF crossings from archived manufacturer PDFs.

Run with the pinned requirements.txt environment. PDF points are top-down.
Raster coordinates refer to the original embedded image, never a resized preview.
Only crossings inside published curves are accepted; a missing crossing is not zero.
"""
from io import BytesIO
from pathlib import Path
import hashlib
import json
import pdfplumber
from PIL import Image
from pypdf import PdfReader
from digitize_mtf import CALIBRATIONS, flatten, crossing

ROOT = Path(__file__).resolve().parents[2]
DEST = Path(__file__).parent
Y10 = {
    'kodak_portra_160': 436.926, 'kodak_portra_400': 439.212,
    'kodak_portra_800': 432.176, 'kodak_ektar_100': 444.748,
    'kodak_ektachrome_e100': 213.262, 'kodak_aerocolor_iv_2460': 164.152,
    'kodak_verita_200d': 320.138,
}
# film, page, plot bounds, x10, x100, y50, y10, processing in plot legend.
FUJI_VECTOR = [
    ('fujicolor_superia_xtra_400', 6, (93,389,271,538), 171.924,246.621,426.203,480.609,'CN-16; daylight'),
    ('fujicolor_pro_400h', 8, (85,374,285,540), 173.958,256.037,415.818,477.223,'C-41; daylight'),
    ('fujichrome_velvia_100', 8, (85,448,282,596), 170.912,255.196,485.978,541.115,'E-6/CR-56; daylight'),
    ('kodak_tmax_100', 8, (71,260,274,414), 142.875,216.103,299.556,346.248,'D-76, small tank, 20 C; tungsten'),
    ('kodak_tmax_400', 7, (360,249,565,402), 433.836,506.707,288.612,335.083,'D-76, small tank, 20 C; tungsten'),
]
# film, page, embedded image, x10, x100, y50, y10, probe search bounds, process.
FUJI_RASTER = [
    ('fujicolor_c200',6,5,842.5,1464.5,342.5,795.5,(1190,1430),'CN-16; daylight'),
    ('fujichrome_provia_100f',6,4,462.5,789.5,189.5,418,(610,680),'E-6/CR-56; daylight'),
    ('fujichrome_velvia_50',8,0,872.5,1535.5,368,832,(1240,1400),'E-6/CR-56; daylight'),
]


def pdf_path(film):
    if film.startswith('kodak_tmax_'):
        return ROOT / 'research/film-resolution/documents' / (film.replace('_','-')+'-sheet.pdf')
    return ROOT / 'static/datasheets' / (film+'.pdf')


def frequency(x, x10, x100):
    return 10 ** (1 + (x-x10)/(x100-x10))


def base(film, page, method):
    pdf = pdf_path(film)
    return {'filmId':film, 'sourceFile':str(pdf.relative_to(ROOT)),
            'sourceSha256':hashlib.sha256(pdf.read_bytes()).hexdigest(),
            'page':page, 'derivation':method, 'unit':'cycles/mm',
            'uncertainty':None, 'extrapolated':False}


def vector_readings(curves, y, x10, x100):
    out=[]
    for index, curve in enumerate(curves):
        points=flatten(curve['path'])
        if points[0][0]>points[-1][0]: points.reverse()
        # These reviewed paths each represent one published response curve.
        hits=sum(a[1] <= y < b[1] for a,b in zip(points,points[1:]))
        if hits>1:
            raise ValueError('Ambiguous falling-response crossing')
        x=crossing(points,y) if hits else None
        out.append({'curveIndex':index,'cyclesPerMm':round(frequency(x,x10,x100),6) if x else None,
                    'intersectionPdfPoints':[round(x,6),y] if x else None,
                    'publishedEndpointPdfPoints':points[-1],
                    'publishedEndpointCyclesPerMm':round(frequency(points[-1][0],x10,x100),6),
                    'status':'crossing-visible' if x else 'published-curve-stops-above-threshold'})
    return out


def threshold_record(record, threshold, readings):
    values=[r['cyclesPerMm'] for r in readings if r['cyclesPerMm'] is not None]
    complete=len(values)==len(readings)
    record.update({'thresholdPercent':threshold,'curveReadings':readings,
                   'completeAcrossPublishedCurves':complete,
                   'cyclesPerMmRange':[min(values),max(values)] if complete else None,
                   'visibleCrossingsCyclesPerMmRange':[min(values),max(values)] if values else None,
                   'rangeMeaning':'Single published curve or layer envelope; not statistical uncertainty. Partial crossings are not an all-layer envelope.'})
    return record


def main():
    records=[]
    for film,page_number,bounds,x10,x100,y50 in CALIBRATIONS:
        with pdfplumber.open(pdf_path(film)) as doc:
            p=doc.pages[page_number-1]
            curves=[c for c in p.curves if c['stroke'] and not c['fill'] and
                    70<c['width']<180 and c['height']<100 and len(c['path'])>5 and
                    bounds[0]<=c['x0']<c['x1']<=bounds[2] and bounds[1]<=c['top']<c['bottom']<=bounds[3]]
            if len(curves)!=3: raise ValueError(f'{film}: expected three curves')
            r=base(film,page_number,'graph-digitized-vector')
            r['calibrationPdfPoints']={'plotBounds':bounds,'x10':x10,'x100':x100,'y10':Y10[film]}
            records.append(threshold_record(r,10,vector_readings(curves,Y10[film],x10,x100)))
    for film,n,bounds,x10,x100,y50,y10,process in FUJI_VECTOR:
        with pdfplumber.open(pdf_path(film)) as doc:
            p=doc.pages[n-1]
            curves=[c for c in p.curves if c['stroke'] and not c['fill'] and c['width']>60 and c['height']>10 and
                    bounds[0]<=c['x0']<c['x1']<=bounds[2] and bounds[1]<=c['top']<c['bottom']<=bounds[3]]
            if len(curves)!=1: raise ValueError(f'{film}: expected one curve, got {len(curves)}')
            for threshold,y in [(50,y50),(10,y10)]:
                r=base(film,n,'graph-digitized-vector');r['processingConditions']=process
                r['calibrationPdfPoints']={'plotBounds':bounds,'x10':x10,'x100':x100,'targetY':y}
                records.append(threshold_record(r,threshold,vector_readings(curves,y,x10,x100)))
    for film,n,index,x10,x100,y50,y10,bounds,process in FUJI_RASTER:
        embedded=PdfReader(pdf_path(film)).pages[n-1].images[index]
        im=Image.open(BytesIO(embedded.data)).convert('RGB');px=im.load()
        probes=[]
        for y in [round(y50-5),round(y50+5)]:
            hits=[]
            for x in range(*bounds):
                dark=lambda yy: sum(px[x,yy])<450
                if dark(y) and sum(dark(yy) for yy in range(round(y50-20),round(y50+21)))<=30:
                    hits.append(x)
            if not hits: raise ValueError(f'{film}: empty probe')
            probes.append({'y':y,'minX':min(hits),'maxX':max(hits),'centerX':(min(hits)+max(hits))/2})
        x=sum(p['centerX'] for p in probes)/2
        value=round(frequency(x,x10,x100),6)
        r=base(film,n,'graph-digitized-raster-single-curve');r.update({
            'processingConditions':process,'embeddedImageIndex':index,'imageSize':im.size,
            'embeddedImageSha256':hashlib.sha256(embedded.data).hexdigest(),
            'calibrationPixels':{'x10':x10,'x100':x100,'y50':y50,'y10':y10,'searchBounds':bounds},
            'probes':probes,'interpolatedX':x})
        records.append(threshold_record(r,50,[{'curveIndex':0,'cyclesPerMm':value,'status':'crossing-visible'}]))
        # Visual inspection: all three single curves end above 10%; no fitted tail.
        missing=base(film,n,'visually-reviewed-raster-endpoint');missing['processingConditions']=process
        records.append(threshold_record(missing,10,[{'curveIndex':0,'cyclesPerMm':None,'status':'published-curve-stops-above-threshold'}]))
    # EKTACHROME 100D has one visible red crossing at 10%; the other two stop above it.
    film='kodak_ektachrome_100d';embedded=PdfReader(pdf_path(film)).pages[1].images[0]
    im=Image.open(BytesIO(embedded.data)).convert('RGB');px=im.load();probes=[]
    for y in [362,372]:
        hits=[x for x in range(490,535) if px[x,y][0]>170 and px[x,y][0]-max(px[x,y][1:])>60]
        if not hits: raise ValueError('EKTACHROME 100D: no red 10% crossing')
        probes.append({'y':y,'centerX':(min(hits)+max(hits))/2})
    x=sum(p['centerX'] for p in probes)/2
    r=base(film,2,'graph-digitized-raster-single-layer');r.update({
        'embeddedImageIndex':0,'embeddedImageSha256':hashlib.sha256(embedded.data).hexdigest(),
        'calibrationPixels':{'x10':351,'x100':544,'y10':367,'searchBounds':[490,535]},'probes':probes})
    readings=[{'curveLabel':'red plotted line','cyclesPerMm':round(frequency(x,351,544),6),'status':'crossing-visible'},
              {'curveLabel':'green plotted line','cyclesPerMm':None,'status':'published-curve-stops-above-threshold'},
              {'curveLabel':'blue plotted line','cyclesPerMm':None,'status':'published-curve-stops-above-threshold'}]
    records.append(threshold_record(r,10,readings))
    (DEST/'additional-mtf-estimates.json').write_text(json.dumps(records,indent=2)+'\n')
    for r in records:
        print(r['filmId'],r['thresholdPercent'],r['visibleCrossingsCyclesPerMmRange'],r['completeAcrossPublishedCurves'])


if __name__=='__main__': main()
