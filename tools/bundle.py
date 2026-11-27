"""Inline css/ and js/ into one self-contained page: dist/dojo.html (for the Claude artifact or a single-file share)."""
import pathlib, re
root = pathlib.Path(__file__).resolve().parent.parent
html = (root / 'index.html').read_text(encoding='utf8')
html = html.replace('<link rel="stylesheet" href="css/dojo.css">', '<style>\n' + (root / 'css/dojo.css').read_text(encoding='utf8') + '</style>')
html = re.sub(r'<script src="([^"]+)"></script>', lambda m: '<script>\n' + (root / m.group(1)).read_text(encoding='utf8') + '</script>', html)
(root / 'dist').mkdir(exist_ok=True)
(root / 'dist/dojo.html').write_text(html, encoding='utf8')
print('dist/dojo.html', len(html.encode()) // 1024, 'KB')
