import re
B='/home/claude/fp2/build/'
def sheet(svg,title,sub,rows,note):
    s=open('/home/claude/v2/plans/'+svg).read()
    r=''.join(f'<div><dt>{a}</dt><dd>{b}</dd></div>' for a,b in rows)
    return f'''<!doctype html><meta charset=utf-8><title>{title}</title><style>
@font-face{{font-family:Cormorant;src:url(site/cormorant.woff2);font-weight:500}}
@font-face{{font-family:Manrope;src:url(site/manrope.woff2);font-weight:200 800}}
@font-face{{font-family:'DM Mono';src:url({B}fonts/dm-mono-latin-400-normal.woff2)}}
@page{{size:297mm 420mm;margin:0}}*{{box-sizing:border-box;margin:0}}
body{{width:297mm;height:419.5mm;background:#fff;color:#17130f;font:10.5pt/1.45 Manrope;padding:16mm 16mm 13mm;display:grid;grid-template-rows:auto 1fr auto;gap:8mm;-webkit-print-color-adjust:exact}}
header{{display:flex;justify-content:space-between;align-items:end;border-bottom:.35mm solid #17130f;padding-bottom:5mm}}
header img{{height:15mm}}h1{{font:500 34pt/1 Cormorant;font-variant-numeric:lining-nums}}header p{{margin-top:2mm;color:#5b5348}}
main{{display:grid;grid-template-columns:1fr 62mm;gap:10mm;min-height:0}}
.p{{display:flex;justify-content:center;min-height:0}}.p svg{{height:326mm;width:auto;max-width:100%}}
dl div{{border-bottom:.2mm solid #cfc6b6;padding:3.2mm 0}}dt{{color:#6d6457;font-size:9pt}}dd{{margin:0;font-weight:650;font-size:11.5pt}}
.n{{margin-top:7mm;font-size:9pt;color:#5b5348}}
footer{{display:flex;justify-content:space-between;gap:10mm;font-size:8.8pt;color:#5b5348;border-top:.2mm solid #cfc6b6;padding-top:3.5mm}}footer b{{color:#17130f;font-size:11pt;white-space:nowrap}}footer{{line-height:1.6}}.r{{text-align:right}}</style>
<header><div><h1>{title}</h1><p>{sub}</p></div><img src="site/logo.png"></header>
<main><div class=p>{s}</div><aside><dl>{r}</dl></aside></main>
<footer><div><b>Plot D-15, Bada Lalpur, Opp. Apollo Hospital, Chandmari, Varanasi 221003</b></div><div class=r><b>+91 81140 80609</b> &nbsp; leasing@shrineva.in</div></footer>'''
open('s_typ.html','w').write(sheet('plan_typical.svg','Floors 1, 2 and 3','One plan, repeated on three floors. North is at the top.',[('Gross area, each floor','About 3,500 sq ft'),('Floor to floor','About 11′-6″'),('Column face to column face','35′-6″ × 84′-6″'),('Clear width beside the core','23′-4½″'),('Front','40′-6″ of glass, facing north'),('Condition','Open shell, fitted out by the tenant')],''))
open('s_gr.html','w').write(sheet('plan_ground.svg','Ground level','Covered level under the building. The road (north) is at the top.',[('Covered area','About 3,000 sq ft'),('Floor to floor','About 9′-6″'),('Column face to column face','35′-6″ × 84′-6″'),('Plot frontage','About 50 ft on the 24 m road'),('Entries','West and east, to the lift lobby'),('Setbacks','Open on all four sides')],''))
