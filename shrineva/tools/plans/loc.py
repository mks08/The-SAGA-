import re,segno
B='/home/claude/fp2/build/'
LINK='https://maps.app.goo.gl/5JrrRBfjWuyE6VtN6'
segno.make(LINK+'?g_st=iw',error='m').save('qr.svg',border=0,dark='#17130f',xmldecl=False,svgns=True,omitsize=True)
qr=open('qr.svg').read()
s=open('s_typ.html').read(); css=s[s.index('<style>')+7:s.index('</style>')]
W,H=1560,1725
def tag(x,y,t,sub,c='',dx=0,dy=0):
    return f'<div class="t {c}" style="left:{x/W*100}%;top:{y/H*100}%"><b>{t}</b><span>{sub}</span></div>'
# source px in gsat = crop + (640,80)
tags=tag(1207-700-20,905-60+22,'SHRINEVA','Plot D-15','me')+tag(870-700,420-60,'NIFT Varanasi','About 100 metres')+tag(1560-700,330-60,'Apollo Hospital','Upcoming, about 50 metres')
open('s_loc.html','w').write(f'''<!doctype html><meta charset=utf-8><title>Location</title><style>{css}
main{{display:block}}.map{{position:relative;width:265mm;height:{265*H/W:.1f}mm;overflow:hidden}}.map img{{width:100%;height:100%;display:block}}
.t{{position:absolute;transform:translate(-50%,-50%);background:#fff;padding:2.2mm 4mm 2.4mm;border-radius:1.2mm;text-align:center;line-height:1.25;white-space:nowrap;box-shadow:0 .4mm 2mm #0006}}
.t b{{display:block;font-size:13pt}}.t span{{font-size:9.5pt;color:#5b5348}}.t.me{{background:#17130f;transform:translate(-100%,0)}}.t.me b{{color:#fff;font-size:16pt;letter-spacing:.06em}}.t.me span{{color:#e4cfa0}}
.att{{position:absolute;right:0;bottom:0;background:#fffc;font-size:7.5pt;padding:.8mm 2mm;color:#222}}
.go{{display:grid;grid-template-columns:1fr auto;gap:10mm;align-items:center;margin-top:7mm}}
.go a{{color:#17130f;font-weight:650;font-size:13pt;text-underline-offset:1mm}}.go p{{color:#5b5348;margin-top:1.5mm;max-width:150mm}}.qr{{display:flex;gap:4mm;align-items:center;font-size:9pt;color:#5b5348}}.qr svg{{width:26mm;height:26mm;display:block}}</style>
<header><div><h1>Location</h1><p>On the 24 m road at Bada Lalpur, opposite the upcoming Apollo Hospital. North is at the top.</p></div><img src="site/logo.png"></header>
<main><div class=map><img src="gloc.jpg">{tags}<div class=att>Map data ©2026 Google. Imagery ©2026 Airbus, Maxar Technologies</div></div>
<div class=go><div><a href="{LINK}?g_st=iw">Open the location in Google Maps</a><p>{LINK.replace('https://','')}<br>25.383306, 82.978028</p></div><div class=qr>Scan for directions{qr}</div></div></main>
{s[s.index('<footer>'):]}''')
