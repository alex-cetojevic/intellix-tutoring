"""Build share-en.jpg and share-it.jpg, the picture shown when a link to the site is shared (WhatsApp, iMessage, LinkedIn).

Usage: python3 tools/share-image/build.py      (needs Google Chrome and Pillow)
After a change, raise the ?v= number of the share image in _includes/head.html, so apps fetch the new one.
"""
import subprocess
import tempfile
from pathlib import Path

from PIL import Image

ROOT = Path(__file__).resolve().parents[2]
CHROME = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'
TEXT = {
    'en': ('IB Maths &amp; Physics, taught by someone who scored&nbsp;43/45.', 'IB, SAT Math and Bocconi. Online, one to one.'),
    'it': ('Matematica e Fisica IB, con chi ha preso 43/45.', 'IB, SAT Math e Bocconi. Lezioni individuali online.'),
}


def face(family, weight, name, ext):
    span = 'U+0100-02BA' if ext else 'U+0000-00FF,U+2000-206F'
    return (f"@font-face{{font-family:'{family}';font-weight:{weight};src:url('{(ROOT / 'fonts' / name).as_uri()}');unicode-range:{span}}}")


FACES = (face('Newsreader', 300, 'newsreader-display-latin-300-normal.woff2', False)
         + face('Newsreader', 400, 'newsreader-text-latin-400-normal.woff2', False)
         + face('Hanken Grotesk', '400 700', 'hanken-grotesk-latin-wght-normal.woff2', False))


def page(title, line):
    return f'''<!doctype html><meta charset="utf-8"><style>{FACES}
*{{margin:0;box-sizing:border-box}}
body{{width:1200px;height:630px;overflow:hidden;display:grid;grid-template-columns:730px 470px;background:#43151A;color:#fff}}
.text{{display:flex;flex-direction:column;padding:58px 40px 56px 64px}}
.logo{{display:flex;align-items:center;gap:16px;font:400 36px/1 'Newsreader'}}
.logo i{{width:1px;height:32px;background:#fff}}
.logo span{{font:600 15px/1 'Hanken Grotesk';letter-spacing:.24em}}
h1{{margin:auto 0;font:300 74px/1.04 'Newsreader';letter-spacing:-.025em;text-wrap:balance}}
p{{padding-top:22px;border-top:1px solid #C9A978;font:400 25px/1.3 'Hanken Grotesk';color:#DFC59A}}
.photo{{overflow:hidden}}
img{{display:block;width:470px;height:630px;object-fit:cover;object-position:50% 22%;transform:scale(1.4);transform-origin:46% 14%}}
</style><div class="text"><div class="logo">Intellix<i></i><span>TUTORING</span></div><h1>{title}</h1><p>{line}</p></div>
<div class="photo"><img src="{(ROOT / 'alex-1200.jpg').as_uri()}"></div>'''


for lang, words in TEXT.items():
    with tempfile.TemporaryDirectory() as tmp:
        src, shot = Path(tmp) / 'share.html', Path(tmp) / 'share.png'
        src.write_text(page(*words), encoding='utf-8')
        subprocess.run([CHROME, '--headless=new', '--allow-file-access-from-files', '--hide-scrollbars', '--window-size=1200,630',
                        '--force-device-scale-factor=2', '--virtual-time-budget=3000', f'--screenshot={shot}', src.as_uri()],
                       check=True, capture_output=True, timeout=60)
        out = ROOT / f'share-{lang}.jpg'
        Image.open(shot).convert('RGB').resize((1200, 630), Image.LANCZOS).save(out, quality=88, optimize=True, progressive=True)
        print(out.name, out.stat().st_size // 1024, 'KB')
