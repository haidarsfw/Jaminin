# Menyatukan templat, QR, dan huruf (base64) menjadi satu berkas HTML yang jalan tanpa sinyal.
# Jalankan dari akar repo: python3 docs/poster/rakit.py
import base64, pathlib
D = pathlib.Path(__file__).parent; F = pathlib.Path('node_modules/@fontsource-variable')
b64 = lambda p: base64.b64encode(p.read_bytes()).decode()
out = (D/'poster.tpl.html').read_text() \
  .replace('{{DISP}}', b64(F/'bricolage-grotesque/files/bricolage-grotesque-latin-wght-normal.woff2')) \
  .replace('{{SANS}}', b64(F/'plus-jakarta-sans/files/plus-jakarta-sans-latin-wght-normal.woff2')) \
  .replace('{{QR}}', (D/'qr.svg').read_text().replace('height="512" width="512"', 'class="qr"'))
(D/'poster-jaminin.html').write_text(out)
