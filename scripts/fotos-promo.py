# Descarga fotos reales de Shenzhen (Wikimedia Commons, licencia libre) para el flyer y el video promocional.
import json, os, re, urllib.request, urllib.parse
UA = {'User-Agent': 'VibrasPositivasHM-robot/1.0 (shenzhen-para-latinos.netlify.app)'}
OUT = 'capturas/fotos'; os.makedirs(OUT, exist_ok=True)
TEMAS = {
  'skyline': ['Shenzhen skyline night', 'Shenzhen skyline'],
  'pingan': ['Ping An Finance Center Shenzhen', 'Ping An Finance Centre'],
  'futian': ['Futian CBD Shenzhen', 'Futian District skyline'],
  'civic': ['Shenzhen Civic Center', 'Shenzhen Civic Centre'],
  'huaqiang': ['Huaqiangbei', 'Huaqiangbei electronics market'],
  'bay': ['Shenzhen Bay Park', 'Shenzhen Bay'],
  'metro': ['Shenzhen Metro train', 'Shenzhen Metro station'],
  'dameisha': ['Dameisha beach', 'Dameisha Shenzhen'],
  'lanterns': ['red lanterns Chinese New Year', 'Chinese lanterns red'],
  'window': ['Window of the World Shenzhen'],
  'drone': ['drone light show China', 'drone light show'],
  'dimsum': ['dim sum', 'Cantonese dim sum'],
  'wutong': ['Wutong Mountain Shenzhen'],
  'nanshan': ['Nanshan District Shenzhen skyline', 'Shenzhen Bay skyline Nanshan'],
}
def get(u):
    with urllib.request.urlopen(urllib.request.Request(u, headers=UA), timeout=60) as r: return r.read()
cred = {}
usadas = set()
for k, qs in TEMAS.items():
    for q in qs:
        api = ('https://commons.wikimedia.org/w/api.php?action=query&format=json&generator=search&gsrnamespace=6&gsrlimit=12&gsrsearch='
               + urllib.parse.quote(q + ' filetype:bitmap') + '&prop=imageinfo&iiprop=url|size|extmetadata&iiurlwidth=1920')
        try: pages = json.loads(get(api)).get('query', {}).get('pages', {})
        except Exception as e: print('falló', q, e); continue
        hit = None
        for p in sorted(pages.values(), key=lambda x: x.get('index', 99)):
            ii = (p.get('imageinfo') or [{}])[0]
            if ii.get('width', 0) >= 1200 and p['title'] not in usadas:
                hit = (p, ii); break
        if hit:
            p, ii = hit; usadas.add(p['title'])
            m = ii.get('extmetadata', {})
            open(f'{OUT}/{k}.jpg', 'wb').write(get(ii.get('thumburl') or ii['url']))
            cred[k] = {'archivo': p['title'], 'autor': re.sub('<[^>]+>', '', m.get('Artist', {}).get('value', '')).strip()[:80], 'licencia': m.get('LicenseShortName', {}).get('value', ''), 'ancho': ii.get('width'), 'alto': ii.get('height')}
            print('ok', k, p['title']); break
json.dump(cred, open(f'{OUT}/creditos.json', 'w'), ensure_ascii=False, indent=2)
