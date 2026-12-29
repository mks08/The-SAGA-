"""Checks the finished PDFs and gives them their description: python3 check-pdf.py file.pdf ...
Fails when anything see-through is left (soft masks, transparent colours, fades, patterns), because some viewers draw it in the wrong colour."""
import sys, datetime
import pikepdf
from pikepdf import Name, Dictionary, Stream
INFO = {'brochure': ('SHRINEVA Varanasi brochure: commercial space for rent and lease, Bada Lalpur, Chandmari', 'Brochure of SHRINEVA, the commercial building in Bada Lalpur, Chandmari, Varanasi: open floors of about 3,500 sq ft for rent and lease on a 24 m wide main road opposite the upcoming Apollo Hospital, with floor plans, distances, specification and location map.', 'SHRINEVA, SHRINEVA Varanasi, SHRINEVA brochure, commercial space for lease Varanasi, commercial hall for rent Varanasi, commercial space for rent Bada Lalpur, office space Varanasi, floor plans, near NIFT Varanasi, opposite upcoming Apollo Hospital'),
        'floor-plans': ('SHRINEVA Varanasi floor plans: ground level, Floors 1 to 3, fourth floor and upper deck', 'Floor plans of the SHRINEVA commercial building in Bada Lalpur, Chandmari, Varanasi, with dimensions and areas: ground level about 5,600 sq ft, Floors 1 to 3 about 3,500 sq ft gross each, fourth floor and upper deck as planned structure, with location map and specification.', 'SHRINEVA Varanasi floor plans, SHRINEVA floor plan PDF, commercial floor plan Varanasi, 3500 sq ft floor plan, Bada Lalpur, SHRINEVA PDF')}
bad = 0
for f in sys.argv[1:]:
    d = pikepdf.open(f, allow_overwriting_input=True); o_ = []
    for o in d.objects:
        if isinstance(o, Stream):
            if o.get('/Subtype') == '/Image' and '/SMask' in o: o_.append(f'see-through picture {o.Width} x {o.Height}')
            if '/PatternType' in o: o_.append('pattern fill')
            if '/ShadingType' in o: o_.append('fade')
        elif isinstance(o, Dictionary):
            if '/ShadingType' in o or o.get('/PatternType') == 2: o_.append('fade')
            if '/ca' in o and (float(o.ca) < 1 or float(o.get('/CA', 1)) < 1): o_.append(f'transparent colour {float(o.ca)}')
            if '/SMask' in o and o.SMask != '/None': o_.append('soft mask')
    sizes = {tuple(round(float(v), 1) for v in p.MediaBox) for p in d.pages}
    if len(sizes) != 1: o_.append(f'pages of different size {sizes}')
    t = next((v for k, v in INFO.items() if k in f), None)
    if t:
        now = datetime.datetime.now().astimezone()
        with d.open_metadata(set_pikepdf_as_editor=False) as m: m['dc:title'] = t[0]; m['dc:description'] = t[1]; m['dc:creator'] = ['SHRINEVA']; m['dc:subject'] = set(x.strip() for x in t[2].split(',')); m['pdf:Keywords'] = t[2]; m['dc:language'] = {'en-IN'}; m['xmp:CreatorTool'] = 'SHRINEVA'
        d.docinfo['/Title'] = t[0]; d.docinfo['/Subject'] = t[1]; d.docinfo['/Author'] = 'SHRINEVA'; d.docinfo['/Keywords'] = t[2]; d.docinfo['/Creator'] = 'SHRINEVA'; d.Root.Lang = pikepdf.String('en-IN'); d.Root.ViewerPreferences = Dictionary(DisplayDocTitle=True); d.save(f, linearize=True)
    print(f.split('/')[-1], len(d.pages), 'pages', sizes, 'clean' if not o_ else 'PROBLEMS ' + '; '.join(sorted(set(o_))[:8])); bad += bool(o_)
sys.exit(1 if bad else 0)
