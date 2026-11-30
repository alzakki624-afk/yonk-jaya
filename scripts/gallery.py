from pathlib import Path
import html
root=Path(__file__).resolve().parents[1]
folder=root/'docs/previews'
cards=[]
for p in sorted(folder.glob('*.png')):
    label=p.stem.replace('-',' ').title()
    cards.append(f'<a class="card" href="{html.escape(p.name)}"><img loading="lazy" src="{html.escape(p.name)}" alt="{html.escape(label)}"><strong>{html.escape(label)}</strong><span>Buka gambar ukuran penuh ↗</span></a>')
page='''<!doctype html><html lang="id"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Galeri UI YONK JAYA</title><style>
*{box-sizing:border-box}body{margin:0;padding:40px;background:#f1effb;color:#191731;font:15px/1.7 system-ui}header{max-width:1000px;margin:0 auto 32px}h1{font-size:36px;line-height:1.2}p{color:#65617b}nav a{display:inline-block;padding:10px 16px;margin-right:10px;background:#5745e8;color:white;border-radius:9px;text-decoration:none}.grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(260px,1fr));gap:24px;max-width:1400px;margin:auto}.card{background:#ffffffc9;border:1px solid white;border-radius:16px;overflow:hidden;text-decoration:none;color:inherit;box-shadow:0 12px 28px #3520600b}.card img{width:100%;height:260px;object-fit:cover;object-position:top;background:#ece8f9}.card strong,.card span{display:block;margin:12px 18px}.card span{font-size:12px;color:#60597b}a:focus-visible{outline:3px solid #6550ea;outline-offset:4px}@media(max-width:600px){body{padding:20px}h1{font-size:28px}}</style></head><body><header><p>YONK JAYA · A26-CS049 · HANDOFF UI/UX</p><h1>Ruang kerja bengkel, dari desktop sampai ponsel.</h1><p>Gambar berikut adalah hasil render aplikasi, bukan ilustrasi fitur yang belum terhubung. Jalankan server lokal untuk mencoba formulir, modal dan prototipe interaktif. Data yang tampil adalah simulasi.</p><nav><a href="http://localhost:3000/login">Buka prototipe lokal</a><a href="../UI-UX.md">Spesifikasi UI/UX</a></nav></header><main class="grid">'''+''.join(cards)+'</main></body></html>'
(folder/'index.html').write_text(page,'utf8')
print('Gallery:',len(cards),'screenshots')
