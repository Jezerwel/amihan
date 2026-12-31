"""Write lib/blur.ts: a copy of each photograph 16 pixels wide, small enough to sit in the page itself and show while the
photograph loads. Run from the project root again whenever a photograph is added or replaced:

    python scripts/build-blur.py"""
import base64
import io
from pathlib import Path
from PIL import Image

IMG = Path('public/assets/img')

lines = []
for name in sorted({f.stem.split('-')[1] for f in IMG.glob('photo-*.webp')}):
    im = Image.open(IMG / f'photo-{name}-500.webp').convert('RGB')
    im = im.resize((16, round(16 * im.height / im.width)), Image.LANCZOS)
    out = io.BytesIO()
    im.save(out, 'WEBP', quality=40, method=6)
    lines.append(f"  {name}: '{base64.b64encode(out.getvalue()).decode()}',")

Path('lib/blur.ts').write_text('''// Written by scripts/build-blur.py: each photograph 16 pixels wide, as a WebP in base64.
export const blur: Record<string, string> = {
''' + '\n'.join(lines) + '\n};\n')
print(f'{len(lines)} photographs')
