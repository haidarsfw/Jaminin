# Menyatukan templat, QR, dan huruf (base64) menjadi berkas HTML yang jalan tanpa sinyal.
# Jalankan dari akar repo: python3 docs/poster/rakit.py
import base64, pathlib
D = pathlib.Path(__file__).parent; F = pathlib.Path('node_modules/@fontsource-variable')
b64 = lambda p: base64.b64encode(p.read_bytes()).decode()
huruf = (b64(F/'bricolage-grotesque/files/bricolage-grotesque-latin-wght-normal.woff2'), b64(F/'plus-jakarta-sans/files/plus-jakarta-sans-latin-wght-normal.woff2'))
qr = (D/'qr.svg').read_text().replace('height="512" width="512"', 'class="qr"')
for tpl in sorted(D.glob('*.tpl.html')):
    out = tpl.read_text().replace('{{DISP}}', huruf[0]).replace('{{SANS}}', huruf[1]).replace('{{QR}}', qr)
    tpl.with_name(tpl.name.replace('.tpl.html', '.html')).write_text(out)
    # Versi web di jaminin-demo.vercel.app/a dan /b (aturan di vercel.json).
    pendek = {'poster-a-tiket-terpisah': 'a', 'poster-b-tiket-lebar': 'b'}[tpl.name.replace('.tpl.html', '')]
    pathlib.Path('public/poster').mkdir(exist_ok=True); pathlib.Path(f'public/poster/{pendek}.html').write_text(out)
