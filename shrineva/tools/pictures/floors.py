"""The opened floors of the website: python3 tools/pictures/floors.py <folder with P_g, P_1, P_2, P_3, P_4, P_all _iso_day.png> [prefix]
Six renders from one camera, each with the floors above taken away and without parked cars: the whole frame on nothing (transparent), so that the floors lie exactly over each
other on the colour of the section, and a card cut close on the paper of the chat. A changed picture gets a new name: browsers keep pictures for a year."""
import os, sys
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, os.path.join(HERE, '..', 'brochure'))
from free import free
R = sys.argv[1]; P = sys.argv[2] if len(sys.argv) > 2 else 'P'; OUT = os.path.join(HERE, '..', '..', 'src/assets/images/floors/'); os.makedirs(OUT, exist_ok=True)
for k, n in (('g', 'ground-level'), ('1', 'first-floor'), ('2', 'second-floor'), ('3', 'third-floor'), ('4', 'fourth-floor'), ('all', 'terrace')):
    f = f'{R}/{P}_{k}_iso_day.png'
    if not os.path.exists(f): print('missing', f); continue
    im = free(f, None, 1200, paper=(243, 238, 227), alpha=True)
    for w, q in ((1200, 78), (640, 76)): im.resize((w, round(w * im.height / im.width)), 1).save(f'{OUT}shrineva-{n}-opened-{w}.webp', 'WEBP', quality=q, alpha_quality=70, method=6)
    free(f, 1.6, 560, paper=(243, 238, 227), pad=.035).save(f'{OUT}shrineva-{n}-opened-card.webp', 'WEBP', quality=80, method=6)                # cut close, for the chat
    print(n, im.size, [os.path.getsize(f'{OUT}shrineva-{n}-opened-{w}.webp') // 1024 for w in (1200, 640)], 'KB')
