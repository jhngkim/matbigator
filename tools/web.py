"""앱 파일을 웹 주소용으로 옮긴다. python3 tools/web.py 앱폴더
앱폴더에 있는 것만 바꾸므로 feed.json과 visits.json만 있어도 된다. 화면에 쓰지 않는 도구와 원자료는 옮기지 않는다."""
import hashlib, re, shutil, sys
from pathlib import Path

URL = 'https://jhngkim.github.io/matbigator/'
FILES = ['index.html', 'thumb.png', 'dong.json', 'feed.json', 'visits.json', 'street.json', 'name.json', 'trust.json'] + [
    n + '.js' for n in 'app art data food golf guide info korea land peak pick picks place rail road scene water'.split()]
HEAD = f'''<link rel="manifest" href="manifest.webmanifest">
<link rel="icon" href="icon-192.png?v=6">
<link rel="apple-touch-icon" href="icon-apple.png?v=6">
<script>if (/SamsungBrowser/.test(navigator.userAgent)) {{ document.querySelector('link[rel=manifest]').href = 'manifest-samsung.webmanifest'; document.querySelectorAll('link[rel=icon],link[rel=apple-touch-icon]').forEach(function (l) {{ l.href = 'icon-samsung-192.png?v=1'; }}); }}</script>
<meta name="apple-mobile-web-app-title" content="입모아">
<meta name="theme-color" content="#b3dbe6">
<meta property="og:type" content="website">
<meta property="og:url" content="{URL}">
<meta property="og:title" content="홍재의 입모아 (베타)">
<meta property="og:description" content="인플루언서도 TV도 미쉐린도 고른 집만 모았어요. 열고 5초면 갈 곳이 정해집니다">
<meta property="og:image" content="{URL}thumb.png?v=6">
'''


def main(src):
    root = Path(__file__).resolve().parent.parent
    names = FILES + sorted(f'{d}/{p.name}' for d in ('street', 'alley') for p in (src / d).glob('*.json'))
    names += sorted(str(p.relative_to(src)) for p in (src / 'japan').rglob('*') if p.suffix in ('.js', '.json'))  # 일본 지도
    for name in names:
        if not (src / name).is_file():
            continue
        (root / name).parent.mkdir(parents=True, exist_ok=True)
        if name == 'index.html':
            page = (src / name).read_text('utf8')
            assert page.count('</title>\n') == 1, 'index.html의 제목 줄이 달라졌습니다'
            (root / name).write_text(page.replace('</title>\n', '</title>\n' + HEAD), 'utf8')
        elif name == 'app.js':
            code, n = re.subn(r"const LINK = '[^']*'", f"const LINK = '{URL}'", (src / name).read_text('utf8'))
            assert n == 1, 'app.js의 LINK 줄이 달라졌습니다'
            (root / name).write_text(code, 'utf8')
        else:
            shutil.copyfile(src / name, root / name)
    # 스크립트가 바뀌면 주소도 바뀌게 해서 휴대폰에 남은 옛 파일과 섞이지 않게 한다.
    page = (root / 'index.html').read_text('utf8')
    stamp = lambda m: f'<script src="{m[1]}?v={hashlib.sha256((root / m[1]).read_bytes()).hexdigest()[:10]}">'
    (root / 'index.html').write_text(re.sub(r'<script src="([\w-]+\.js)(?:\?v=\w+)?">', stamp, page), 'utf8')


main(Path(sys.argv[1]).resolve())
