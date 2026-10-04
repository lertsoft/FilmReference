"""Build the requested megapixel calculation input ledger from reviewed evidence.

Run after digitize_additional_mtf.py. This intentionally separates the selected
resolution criterion, source-film identity and frame dimensions in each result.
The PDF identity registry remains the authoritative document inventory.
"""
from pathlib import Path
from collections import Counter
import hashlib
import json

ROOT=Path(__file__).resolve().parents[2]
HERE=Path(__file__).parent


def read(name): return json.loads((HERE/name).read_text())
def mp(r,w=36,h=24): return round(w*h*(2*r)**2/1e6,6)
def fmt(values):
    if not values: return '—'
    return f'{values[0]:.2f}' if values[0]==values[-1] else f'{values[0]:.2f}–{values[-1]:.2f}'


def main():
    registry=json.loads((ROOT/'src/lib/data/datasheetDocuments.json').read_text())
    catalog=read('catalog.json');published=read('published-resolving-power.json')
    extra=read('additional-mtf-estimates.json')
    mtf=read('mtf-estimates.json')+read('raster-mtf-estimates.json')+extra
    docs={d['repositoryPath']:d for d in registry['documents']}
    names={f['filmId']:f['name'] for f in catalog['films']}
    names.update({p['filmId']:p['name'] for p in published})
    inputs=[]
    for p in published:
        for v in p['values']:
            inputs.append({
                'id':p['filmId']+'-target-'+v['testObjectContrast'].replace(':','-'),
                'filmId':p['filmId'],'sourceFilmId':p['filmId'],'criterion':'resolving-power-target',
                'testObjectContrast':v['testObjectContrast'],'thresholdPercent':None,
                'derivation':'manufacturer-published-number','scope':p['scope'],
                'originalUnit':p['originalUnit'],'originalValue':v['publishedValue'],
                'cyclesPerMmRange':[v['interpretedCyclesPerMm']]*2,
                'unitInterpretation':p['conversionAssumption'],
                'sourceFile':p.get('sourceLocalFile'),'sourceSha256':p.get('sourceSha256'),
                'sourceUrl':p['sourceUrl'],'page':p.get('page'),
                'processingConditions':p['processingConditions'],
                'proxy':False,'completeAcrossPublishedCurves':None,
            })
    for r in mtf:
        # Includes four explicitly partial MTF10 crossings; never promotes them to all-layer results.
        values=r.get('cyclesPerMmRange') or r.get('visibleCrossingsCyclesPerMmRange')
        if not values: continue
        doc=docs[r['sourceFile']]
        complete=r.get('completeAcrossPublishedCurves',True)
        record={
            'id':r['filmId']+'-mtf'+str(r['thresholdPercent']),
            'filmId':r['filmId'],'sourceFilmId':r['filmId'],
            'criterion':'MTF'+str(r['thresholdPercent']) if complete else 'MTF'+str(r['thresholdPercent'])+'-partial-layer',
            'thresholdPercent':r['thresholdPercent'],'testObjectContrast':None,
            'derivation':r['derivation'],'scope':'site-catalog' if r['filmId'] in names and r['filmId']!='kodak_tmax_100' else 'article-supplement',
            'originalUnit':'cycles/mm','cyclesPerMmRange':values,
            'sourceFile':r['sourceFile'],'sourceSha256':r['sourceSha256'],
            'sourceUrl':doc['sourceUrl'],'page':r['page'],
            'processingConditions':r.get('processingConditions','Manufacturer plot conditions; see full source page.'),
            'proxy':False,'completeAcrossPublishedCurves':complete,
            'uncertainty':None,'evidenceFile':'additional-mtf-estimates.json' if r in extra else ('raster-mtf-estimates.json' if 'raster' in r['derivation'] else 'mtf-estimates.json'),
        }
        if not complete:
            record['visibleCurveLabels']={
                'kodak_ektachrome_e100':['R'], 'kodak_aerocolor_iv_2460':['R'],
                'kodak_verita_200d':['Blue'], 'kodak_ektachrome_100d':['red plotted line'],
            }[r['filmId']]
            record['missingLayersReason']='Other published layer curves end above the 10% response threshold. No complete MTF10 envelope can be computed.'
        inputs.append(record)
    # First-party identities established by the referenced datasheet audit.
    proxies={
        'flic_elektra_100':('kodak_aerocolor_iv_2460','Retail C-41 differs from the historical AN-6 aerial-film chart.'),
        'ilfochrome_100':('kodak_ektachrome_100d','Japanese supplier identifies Eastman 5294; this is base-stock guidance for the retail respool.'),
    }
    for film,(source,condition) in proxies.items():
        binding=registry['films'][film]
        assert binding['status']=='underlying-stock-reference'
        for r in list(inputs):
            if r['filmId']==source:
                proxy={**r,'id':film+'-'+r['criterion'].lower(),'filmId':film,'proxy':True,
                       'identitySourceId':binding['identitySourceId'],'proxyConditions':condition,'scope':'site-catalog'}
                inputs.append(proxy)
    for r in inputs:
        r['calculatedMegapixelEquivalent35mmRange']=[mp(v) for v in r['cyclesPerMmRange']]
        r['conditionalMegapixelEquivalent56x67Range']=[mp(v,56,67) for v in r['cyclesPerMmRange']]
        r['samplingPixelsPerInchRange']=[round(2*v*25.4,6) for v in r['cyclesPerMmRange']]
        r['frameAssumption']='36 x 24 mm for 35mm; 56 x 67 mm is a separate area scenario, not a format-availability claim.'
    films=[]
    for f in catalog['films']:
        records=[r for r in inputs if r['filmId']==f['filmId']]
        binding=registry['films'][f['filmId']]
        if any(r['proxy'] for r in records): status='ready-base-stock-proxy'
        elif any(r['criterion']=='resolving-power-target' for r in records): status='ready-published-resolving-power'
        elif records: status='ready-MTF50'
        elif binding.get('documentId'): status='PDF-lacks-spatial-resolution-input'
        else: status='matching-PDF-not-available'
        films.append({'filmId':f['filmId'],'name':f['name'],'process':f['process'],
                      'catalogFormats':f['catalogFormats'],'calculationStatus':status,
                      'documentId':binding.get('documentId'),'documentationStatus':binding['status'],
                      'inputIds':[r['id'] for r in records],
                      'checkedSourceIds':binding['checkedSourceIds'],
                      'referencePages':f['referencePages'],
                      'remainingInputNeeded':None if records else 'A numeric resolving-power value with units/test contrast, or an MTF curve with calibrated cycles/mm and response axes.'})
    assessments=[]
    for doc in registry['documents']:
        local=[p for p in published if p.get('sourceLocalFile')==doc['repositoryPath'] and p.get('page') is not None]
        curves=[r for r in mtf if r['sourceFile']==doc['repositoryPath']]
        curve_pages=sorted({r['page'] for r in curves})
        if doc['id']=='kodak-tmax-400-sheet': curve_pages=[7] # Embedded legend not detected by text-only search.
        if doc['id']=='fujifilm_professional_guide':
            capability='historical-collection-and-method';notes='Multiple historical stock tables/charts at PDF pp.24–34,53–54; MTF method pp.61–62 and resolving-power method p.64. Match each historical product/generation before using it. Individual stock sheets used for calculations.'
        elif local and curve_pages: capability='published-resolving-power-and-MTF';notes='Direct numbers and calibrated response curves are usable; retain their different criteria.'
        elif local: capability='published-resolving-power';notes='Direct resolving-power figure supplies R; retain the dedicated development/test condition.'
        elif curve_pages: capability='MTF';notes='Frequency axis supplies R at a selected response threshold; extracted values are approximate.'
        else:
            capability='no-spatial-resolution-input'
            if doc['id'] in ['fujifilm_200','fujifilm_400']: notes='PDF has characteristic/spectral curves, but no spatial MTF or resolving-power value. Current US specification webpage supplies 125 lines/mm at 1000:1 separately.'
            elif doc['id'] in ['kodak_gold_200','kodak_ultramax_400','kodak_pro_image_100']: notes='Grain information and exposure/spectral/density curves do not supply a spatial-frequency input.'
            elif doc['id'].startswith('harman_'): notes='Exposure/processing/scanning or spectral/density guidance; no numeric spatial-resolution input found.'
            elif doc['id'].startswith('wolfen_'): notes='ISO, base thickness and characteristic density curves; no spatial MTF or resolving-power number.'
            elif doc['id'].startswith('lomo'): notes='Exposure, process, color effects and push/pull guide; no spatial-resolution input.'
            elif doc['id'].startswith('ilfocolor_'): notes='ISO, base thickness and density/log-exposure characteristic curve; no spatial MTF or resolving-power number.'
            elif doc['id'].startswith('santacolor_'): notes='Distributor-authored product specifications and handling guidance; no spatial MTF or resolving-power number. Does not identify Aerocolor IV 2460.'
            elif doc['id'].startswith('candido_'): notes='Current 800 Reserve process-specific exposure guide identifies VISION3 500T 5219, but provides no spatial MTF or resolving-power number. Coating generation and equivalence to older 800T samples remain unconfirmed.'
            else: notes='Backing-transition notice; no spatial-resolution input.'
        assessments.append({**{k:doc[k] for k in ['id','repositoryPath','title','sourceUrl','sha256','pageCount','catalogFilmIds','purpose']},
                            'calculationCapability':capability,'resolvingPowerPages':sorted({p['page'] for p in local}),
                            'MTFPages':curve_pages,'reviewNotes':notes})
    counts=Counter(f['calculationStatus'] for f in films)
    out={'checkedAt':'2026-10-02','definition':'Approximate digital megapixel equivalent under the user-supplied spatial sampling formula, at the stated resolving-power target or MTF response threshold.',
         'formula':{'expression':'MP = widthMm * heightMm * (2 * cyclesPerMm)^2 / 1e6',
                    'samplesPerCycle':2,'referenceFrameMm':[36,24],
                    'missingValueMeaning':'Unavailable; never zero.','unitsPolicy':'MTF cycles/mm and ADOX lp/mm are explicit. Resolving-power lines/mm is interpreted as line-pair cycles as in the supplied article; original wording retained.'},
         'summary':{'catalogFilms':len(films),'verifiedPDFsAssessed':len(assessments),'filmStatuses':dict(counts),
                    'documentCapabilities':dict(Counter(d['calculationCapability'] for d in assessments)),
                    'directCatalogFilmsWithInputs':sum(f['calculationStatus'] in ['ready-MTF50','ready-published-resolving-power'] for f in films),
                    'baseStockProxyFilms':counts['ready-base-stock-proxy'],
                    'inputRecords':len(inputs),'completeCatalogMTF50Stocks':sum(r['criterion']=='MTF50' and not r['proxy'] and r['filmId'] in {f['filmId'] for f in films} for r in inputs),
                    'completeCatalogMTF10Stocks':0,'partialMTF10SourceStocks':4},
         'inputs':inputs,'films':films,'documentAssessments':assessments,
         'supplementalFilmIds':[p['filmId'] for p in published if p['scope']!='site-catalog']}
    for d in assessments: assert hashlib.sha256((ROOT/d['repositoryPath']).read_bytes()).hexdigest()==d['sha256']
    (HERE/'calculation-inputs.json').write_text(json.dumps(out,indent=2)+'\n')
    lines=['# Documents and inputs for calculated film megapixel equivalents','',
           f'Checked 2 October 2026. Uses the supplied article’s formula and the reviewed registry from **Audit film datasheet matches**. All **{len(assessments)} unique archived PDFs** were assessed, and all **{len(films)} catalog films** appear below. The report identifies the documents that supply R, extracts usable values, and calculates the requested approximate MP equivalents.','',
           f"**Ready now:** {out['summary']['directCatalogFilmsWithInputs']} catalog films have their own usable inputs: {counts['ready-published-resolving-power']} published resolving-power records and {counts['ready-MTF50']} additional stocks with digitized MTF50. {counts['ready-base-stock-proxy']} more have confirmed, explicitly labeled base-stock estimates. For the other {counts['PDF-lacks-spatial-resolution-input']+counts['matching-PDF-not-available']}, {counts['PDF-lacks-spatial-resolution-input']} have a guide/sheet reference without spatial-resolution data and {counts['matching-PDF-not-available']} lack a retrievable verified PDF reference.",'',
           '```text','MP = W_mm × H_mm × (2 × R_cycles/mm)² / 1,000,000','35mm (36 × 24 mm): MP = 0.003456 × R²','6×7 example (56 × 67 mm): MP = 0.015008 × R²','```','',
           'Choose the criterion before calculating: low-contrast resolving power, high-contrast resolving power, MTF50, or a visible MTF10 layer crossing. These produce different, labeled equivalents. Values below use 36 × 24 mm; the JSON also contains the conditional 56 × 67 mm scenario and required sampling PPI. For another gate/crop, substitute its actual dimensions.','',
           'MTF axes explicitly use cycles/mm. The article’s line-pair interpretation is retained for resolving-power tables worded “lines/mm”; ADOX explicitly uses lp/mm. Approximate graph readings are rounded here, with original coordinates, hashes and full precision retained in the evidence files. No missing curves are extrapolated.','',
           '## Calculation inputs and results','',
           '| Film | Criterion / condition | R, cycles/mm | Calculated 35mm MP equivalent | Document / page |','|---|---|---:|---:|---|']
    for r in inputs:
        condition=r['testObjectContrast'] if r['criterion']=='resolving-power-target' else r['criterion']
        if r['criterion'].endswith('partial-layer'): condition+=' ('+', '.join(r['visibleCurveLabels'])+' only)'
        name=names.get(r['filmId'],r['filmId'])+(' · base-stock proxy' if r['proxy'] else '')
        source=f"[PDF p. {r['page']}]({r['sourceUrl']}#page={r['page']})" if r['sourceFile'] else f"[manufacturer specification page]({r['sourceUrl']})"
        lines.append(f"| {name} | {condition} | {fmt(r['cyclesPerMmRange'])} | {fmt(r['calculatedMegapixelEquivalent35mmRange'])} | {source} |")
    lines+=['','**Eight new MTF findings:** the six historical Fujifilm sheets now have MTF50 readings; T-MAX 100’s chart gives approximately 124.2 cycles/mm at MTF50; T-MAX 400’s published curve stops just above 50%, so it does not give an exact MTF50 crossing. Its direct 50/200 resolving-power values remain usable.','',
            '**MTF10:** E100, Aerocolor IV, VERITA and EKTACHROME 100D each show one layer reaching 10%. None supplies a complete three-layer MTF10 envelope in the selected sheet. The four VISION3 charts and six Fujifilm charts stop above 10%; Portra/Ektar’s selected curves do too. A chart axis extending to 600/1000 cycles/mm does not establish film detail at that frequency.','',
            '**Proxy conditions:** Elektra’s supplier identifies Aerocolor IV, but the source MTF was developed in AN-6 rather than retail C-41. The Japanese ILFOCHROME supplier identifies Eastman 5294. Both have computed base-stock estimates, explicitly separated from product-specific measurements. Historical Fuji data and March 2026 AHU VISION3 data retain their own documented generations/processes.','',
            '![Reviewed source charts with added MTF50/visible MTF10 crossings](additional-mtf-audit.png)','',
            '## Does each audited PDF contain the needed information?','',
            'A correct product match answers identity; the following audit separately answers calculation readiness. Every URL below has a local, hash-checked PDF in the registry. The assessment applies to that edition.','',
            '| Audited document | Input capability | Quantitative pages | Finding |','|---|---|---|---|']
    for d in assessments:
        pages=[]
        if d['resolvingPowerPages']: pages.append('R: '+', '.join(map(str,d['resolvingPowerPages'])))
        if d['MTFPages']: pages.append('MTF: '+', '.join(map(str,d['MTFPages'])))
        if d['id']=='fujifilm_professional_guide': pages=['Historical charts: 24–34,53–54; methods: 61–62,64']
        lines.append(f"| [{d['title']}]({d['sourceUrl']}) | {d['calculationCapability']} | {'; '.join(pages) or 'None'} | {d['reviewNotes']} |")
    lines+=['','## All 60 catalog films','',
            '“Ready” means the required spatial-frequency input is available for a labeled calculation. It does not require a published MP number. “PDF lacks input” means the retrieved edition has useful product information but no value/curve that supplies R.','',
            '| Film | Calculation readiness | Reviewed PDF |','|---|---|---|']
    byid={d['id']:d for d in assessments}
    for f in films:
        doc=byid.get(f['documentId']);label=f['calculationStatus']
        if f['filmId'] in ['fujifilm_200','fujifilm_400']: label+=' · webpage supplies R; PDF does not'
        source=f"[{doc['id']}]({doc['sourceUrl']})" if doc else 'Not available · '+f['documentationStatus']
        lines.append(f"| {f['name']} | {label} | {source} |")
    lines+=['','## Additional source investigation','',
            '- **Current FUJIFILM 200/400:** rechecked the two [200](https://www.fujifilm.com/us/en/consumer/films/consumer-film/fujifilm-200/specifications) / [400](https://www.fujifilm.com/us/en/consumer/films/consumer-film/fujifilm-400/specifications) specification pages. Each states 125 lines/mm at 1000:1; this is sufficient for the article’s 54 MP calculation although neither PDF prints it. No historical low-contrast number is substituted.','',
            '- **Gold/UltraMax:** the [March 2022 Gold sheet](https://www.kodakprofessional.com/sites/default/files/wysiwyg/E7022-1.pdf), [2007 Gold edition](https://125px.com/docs/film/kodak/E7022-Gold_100_200.pdf), [2007 UltraMax edition](https://125px.com/docs/film/kodak/E7019_en-Ultra_Max_400.pdf) and [2009 UltraMax edition](https://125px.com/docs/film/kodak/E7023-Ultra_Max_400.pdf) were examined in addition to the archived audited editions. They have grain/exposure/density/spectral information, without a located resolving-power table or MTF input. The historical PDFs are manufacturer-authored archive copies. No resolution is inferred from PGI.','',
            '- **ILFOCOLOR Vintage Tone 400+:** the exact [10 September 2024 V2 technical PDF](https://ilfocolor.com/wp-content/uploads/2024/09/datasheet_ILFORD_VintageTone400_V2.pdf) was downloaded through the browser after command-line HTTP 403. Local bytes, extracted identity and the rendered page are verified. It shows ISO, base thickness and a density/log-exposure characteristic curve, without an R input. The metadata title misleadingly mentions Sprite 35-II; identity comes from visible document content.','',
            '- **SantaColor / Candido:** the [Polyphoto distributor sheet](https://fotospina.com/wp-content/uploads/2023/07/SantaFilm_SchedaTecnica.pdf) and current Candido 800 Reserve [C-41](https://www.candidocollective.com/s/Candido-800-Reserve-C-41-Technical-Data-Sheet.pdf) / [ECN-2](https://www.candidocollective.com/s/Candido-800-Reserve-ECN-2-Technical-Data-Sheet.pdf) technical guides were downloaded and visually/content verified. None supplies R. Candido explicitly names 5219, but the older tested 800T coating generation remains unconfirmed. The SantaColor document does not identify Aerocolor IV. See the complete [23-film follow-up](../datasheets/deep-research.md) for searches, rejected candidates and the 20 remaining download gaps.','',
            '- **ILFOCOLOR Vivid:** checked [ILFORD Japan’s product information](https://ilford.co.jp/photo/product/vivid400/) and searched for an exact film technical PDF. No numeric resolving-power/MTF input was located. C-41 chemical-kit PDFs, paper specifications and Vintage Tone documents are different products.','',
            '- **CineStill:** checked [manufacturer technical guidance](https://cinestill.film/blogs/news/cinestill-800t-in-your-toolbox) in addition to the product/FAQ links in the film ledger. Base-film descriptions and development guidance do not provide a calibrated CineStill-product MTF or numeric R. ECN-2 Kodak curves are not silently assigned to C-41 CineStill products.','',
            'For unresolved films, the next useful document must publish resolving power (with units/test contrast) or spatial MTF (with frequency and response axes). More ISO/base-thickness/sensitometry documents alone will not supply the missing variable. The per-film checked source IDs and links are retained in the JSON and the [datasheet identity investigation](../datasheets/README.md).','',
            '## Evidence and reproduction','',
            f'- [calculation-inputs.json](calculation-inputs.json): all films, all {len(assessments)} document assessments, source URLs/pages/hashes, numerical inputs, criterion labels, computed MP/PPI and proxy scope.','- [additional-mtf-estimates.json](additional-mtf-estimates.json): new curve calibrations, per-layer crossings and explicitly missing thresholds.','- [published-resolving-power.json](published-resolving-power.json), [mtf-estimates.json](mtf-estimates.json), [raster-mtf-estimates.json](raster-mtf-estimates.json): original extracted evidence.','- Run `python digitize_additional_mtf.py` then `python build_calculation_inputs.py` from this directory with [requirements.txt](requirements.txt). Run `bun research/film-resolution/validate.ts` from the repository root to validate coverage, hashes and every MP calculation.','',
            'T-MAX 400 is an additional repository-photo/FilmBench film; T-MAX 100 and CMS 20 II PRO are the article’s supplementary examples. They are included in the input table and archived documents without adding them to the 60-film color catalog. Calculations are mathematical equivalents under the supplied model; graph readings remain approximate and no independent roll measurements were made.','']
    (HERE/'calculation-inputs.md').write_text('\n'.join(lines))
    print(json.dumps(out['summary'],indent=2))


if __name__=='__main__': main()
