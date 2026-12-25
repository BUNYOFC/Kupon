"""Oyunu itch.io için paketler: python3 paketle.py  ->  rastgele-reis.zip
Yazı tipini (Baloo 2, SIL Open Font License 1.1) dosyanın içine gömer, dışarıdan hiçbir şey indirilmez."""
import base64, re, zipfile, pathlib
K = pathlib.Path(__file__).resolve().parent
def hazirla():
    s = (K.parent / 'hamsi-akini' / 'index.html').read_text(encoding='utf-8')
    yuz = ''.join('@font-face{font-family:"Baloo 2";font-weight:%d;src:url(data:font/woff2;base64,%s) format("woff2")}\n'
                  % (w, base64.b64encode((K / f'baloo-{w}.woff2').read_bytes()).decode()) for w in (600, 800))
    s, a = re.subn(r'<link rel="stylesheet" href="https://fonts\.googleapis[^>]*>\n<style>\n', lambda m: '<style>\n' + yuz, s)
    s, b = re.subn(r'<meta name="claude:search"[^>]*>\n', '<meta name="description" content="Karadeniz\'den Akdeniz\'e bir balıkçı macerası.">\n<!-- Yazı tipi: Baloo 2, Copyright 2019 The Baloo 2 Project Authors, SIL Open Font License 1.1 (openfontlicense.org) -->\n', s)
    assert a == b == 1 and 'https://fonts' not in s
    return s

if __name__ == '__main__':
  with zipfile.ZipFile(K / 'rastgele-reis.zip', 'w', zipfile.ZIP_DEFLATED, compresslevel=9) as z:
    z.writestr('index.html', hazirla())
  print('rastgele-reis.zip', (K / 'rastgele-reis.zip').stat().st_size // 1024, 'KB')
