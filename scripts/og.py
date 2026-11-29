# Robot de la imagen de vista previa (og-image.png) — Shenzhen para Latinos
# Corre en GitHub Actions: busca una foto real de Shenzhen en Wikimedia Commons
# (licencia libre), la recorta a 1200x630 y le pone el texto de la app con estilo futurista (neón cian y magenta).
# Solo trabaja una vez: cuando termina deja data/og-foto.json con el crédito de la foto.
import io, json, os, re, sys, urllib.request, urllib.parse
from PIL import Image, ImageDraw, ImageFont, ImageFilter

RAIZ = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
UA = {'User-Agent': 'VibrasPositivasHM-robot/1.0 (shenzhen-para-latinos.netlify.app)'}
BUSQUEDAS = ['Shenzhen skyline night', 'Futian CBD Shenzhen night', 'Ping An Finance Center Shenzhen', 'Shenzhen skyline']
FUENTES = {
    'orb': 'https://github.com/google/fonts/raw/main/ofl/orbitron/Orbitron%5Bwght%5D.ttf',
    'b500': 'https://github.com/google/fonts/raw/main/ofl/barlow/Barlow-Medium.ttf',
    'b700': 'https://github.com/google/fonts/raw/main/ofl/barlow/Barlow-Bold.ttf',
}
CY, MG, BG, WHITE = (0, 229, 255), (255, 43, 214), (5, 8, 20), (255, 255, 255)

def get(url):
    with urllib.request.urlopen(urllib.request.Request(url, headers=UA), timeout=40) as r:
        return r.read()

def buscar_foto():
    for q in BUSQUEDAS:
        api = ('https://commons.wikimedia.org/w/api.php?action=query&format=json&generator=search&gsrnamespace=6'
               '&gsrlimit=10&gsrsearch=' + urllib.parse.quote(q + ' filetype:bitmap') +
               '&prop=imageinfo&iiprop=url|size|extmetadata&iiurlwidth=1600')
        pages = json.loads(get(api)).get('query', {}).get('pages', {})
        for p in sorted(pages.values(), key=lambda x: x.get('index', 99)):
            ii = (p.get('imageinfo') or [{}])[0]
            if ii.get('width', 0) >= 1200 and ii.get('width', 0) > ii.get('height', 0) * 1.2:
                meta = ii.get('extmetadata', {})
                autor = re.sub('<[^>]+>', '', meta.get('Artist', {}).get('value', '')).strip()[:60]
                lic = meta.get('LicenseShortName', {}).get('value', '')
                return ii.get('thumburl') or ii['url'], p.get('title', ''), autor, lic, ii.get('descriptionurl', '')
    return None

def main():
    if os.path.exists(os.path.join(RAIZ, 'data', 'og-foto.json')):
        print('La imagen de vista previa ya tiene foto real.'); return
    foto = buscar_foto()
    if not foto:
        print('No encontré foto en Commons; se deja la imagen actual.'); return
    url, titulo, autor, lic, pagina = foto
    img = Image.open(io.BytesIO(get(url))).convert('RGB')
    bytes_f = {k: get(u) for k, u in FUENTES.items()}

    def font(k, s, w=None):
        f = ImageFont.truetype(io.BytesIO(bytes_f[k]), s)
        if w:
            try: f.set_variation_by_axes([w])
            except Exception: pass
        return f

    W, H = 1200, 630
    r = max(W / img.width, H / img.height)
    img = img.resize((int(img.width * r) + 1, int(img.height * r) + 1), Image.LANCZOS)
    x0 = max(0, min((img.width - W) // 2 + 150, img.width - W)); y0 = (img.height - H) // 2
    lienzo = img.crop((x0, y0, x0 + W, y0 + H))
    # tono nocturno azul-violeta sobre la foto real
    tinte = Image.new('RGB', (W, H), (20, 10, 60))
    lienzo = Image.blend(lienzo, tinte, 0.25)
    capa = Image.new('RGBA', (W, H), (0, 0, 0, 0)); d = ImageDraw.Draw(capa)
    for x in range(W):  # degradado oscuro a la izquierda para el texto
        a = int(235 * max(0, 1 - x / 760))
        d.line([(x, 0), (x, H)], fill=BG + (a,))
    for y in range(0, H, 3):  # líneas de escaneo
        d.line([(0, y), (W, y)], fill=(255, 255, 255, 8))
    lienzo = Image.alpha_composite(lienzo.convert('RGBA'), capa)
    d = ImageDraw.Draw(lienzo, 'RGBA')
    # marco HUD en las esquinas
    for (cx, cy, sx, sy, c) in [(20, 20, 1, 1, CY), (W - 20, 20, -1, 1, CY), (20, H - 20, 1, -1, MG), (W - 20, H - 20, -1, -1, MG)]:
        d.line([(cx, cy), (cx + 40 * sx, cy)], fill=c, width=4); d.line([(cx, cy), (cx, cy + 40 * sy)], fill=c, width=4)
    d.rounded_rectangle([60, 58, 392, 106], radius=8, outline=CY, width=3)
    d.text((78, 66), 'RECIÉN LLEGADO', font=font('orb', 26, 700), fill=CY)
    brillo = Image.new('RGBA', (W, H), (0, 0, 0, 0)); bd = ImageDraw.Draw(brillo)
    bd.text((58, 124), 'SHENZHEN', font=font('orb', 100, 900), fill=CY + (255,))
    brillo = brillo.filter(ImageFilter.GaussianBlur(10))
    lienzo = Image.alpha_composite(lienzo, brillo); d = ImageDraw.Draw(lienzo, 'RGBA')
    d.text((58, 124), 'SHENZHEN', font=font('orb', 100, 900), fill=WHITE)
    d.text((62, 248), 'PARA LATINOS', font=font('orb', 46, 800), fill=MG)
    for i, l in enumerate(['Visa · 240 h · Trabajo · Salario 2026', 'Metro · Alipay · Salud · Mandarín', 'Huaqiangbei · Drones · Playas · Hong Kong']):
        d.text((62, 330 + i * 42), l, font=font('b500', 30), fill=WHITE)
    d.rounded_rectangle([60, 478, 420, 528], radius=25, fill=CY)
    d.text((86, 486), 'Gratis · Español / English', font=font('b700', 26), fill=(0, 16, 24))
    d.text((62, 584), 'Desarrollada por Vibras Positivas HM', font=font('b700', 18), fill=WHITE)
    cred = f'Foto: {autor or "Wikimedia Commons"} · {lic}'.strip(' ·')
    tw = d.textlength(cred, font=font('b500', 14))
    d.rounded_rectangle([W - tw - 42, H - 46, W - 28, H - 22], radius=10, fill=(0, 0, 0, 200))
    d.text((W - tw - 35, H - 43), cred, font=font('b500', 14), fill=WHITE)
    lienzo.convert('RGB').save(os.path.join(RAIZ, 'og-image.png'), optimize=True)
    with open(os.path.join(RAIZ, 'data', 'og-foto.json'), 'w', encoding='utf-8') as fh:
        json.dump({'archivo': titulo, 'autor': autor, 'licencia': lic, 'pagina': pagina}, fh, ensure_ascii=False, indent=2)
    print('Imagen de vista previa creada con', titulo)

if __name__ == '__main__':
    try: main()
    except Exception as e:
        print('No se pudo crear la imagen de vista previa:', e); sys.exit(0)
