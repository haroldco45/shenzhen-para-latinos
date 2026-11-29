/* =========================================================
   Shenzhen para Latinos — Vibras Positivas HM
   PWA bilingüe (ES/EN) para latinos recién llegados a Shenzhen, provincia de Guangdong, China.
   Sin emojis ni íconos: fotos reales de Wikipedia / Wikimedia Commons y videos reales de YouTube.
   ========================================================= */
'use strict';

/* ---------- Utilidades ---------- */
const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => Array.from(el.querySelectorAll(s));
const store = {
  get(k, d) { try { const v = localStorage.getItem('szl_' + k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } },
  set(k, v) { try { localStorage.setItem('szl_' + k, JSON.stringify(v)); } catch (e) {} }
};
let LANG = store.get('lang', (navigator.language || 'es').slice(0, 2) === 'en' ? 'en' : 'es');
const L = o => (o == null ? '' : typeof o === 'string' ? o : (o[LANG] ?? o.es ?? ''));
const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const fmt = (n, d = 2) => new Intl.NumberFormat(LANG === 'es' ? 'es-CO' : 'en-US', { minimumFractionDigits: d, maximumFractionDigits: d }).format(n);
const cny = (n, d = 0) => (n < 0 ? '-¥' : '¥') + fmt(Math.abs(n), d);
const cop = n => (n < 0 ? '-$' : '$') + fmt(Math.abs(Math.round(n)), 0);
async function getJSON(url) { const r = await fetch(url); if (!r.ok) throw new Error(r.status); return r.json(); }
function toast(msg) { const t = $('#toast'); t.textContent = msg; t.classList.add('on'); clearTimeout(t._h); t._h = setTimeout(() => t.classList.remove('on'), 2400); }
const gmaps = q => 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(q);
const amap = q => 'https://uri.amap.com/search?keyword=' + encodeURIComponent(q) + '&city=440300';
const ZONE = 'Asia/Shanghai', ZONE_CO = 'America/Bogota';
const PALETTE = ['#0B1636', '#1A0B36', '#0B2A3A', '#2A0B4A', '#081F33', '#1E0B2E'];
const num = (b, i) => `<b style="color:var(--neo);font-family:var(--fh);font-size:.95rem;margin-right:10px;text-shadow:0 0 8px var(--neo)">${String(i + 1).padStart(2, '0')}</b>${b}`;
const CITY = 'Shenzhen, Guangdong, China';

/* ---------- Textos de interfaz ---------- */
const T = {
  appName: { es: 'Shenzhen para Latinos', en: 'Shenzhen for Latinos' },
  tagline: { es: 'Tu guía para empezar en la ciudad del futuro', en: 'Your guide to starting out in the city of the future' },
  nHome: { es: 'Inicio', en: 'Home' }, nPapers: { es: 'Visa', en: 'Visa' }, nMap: { es: 'Mapa', en: 'Map' }, nTalk: { es: 'Hablar', en: 'Talk' },
  cxT: { es: 'Otras ciudades para latinos', en: 'More cities for Latinos' },
  cxS: { es: 'La misma guía en otras ciudades del mundo. Toca una para abrirla.', en: 'The same guide in other cities around the world. Tap one to open it.' },
  footNote: {
    es: 'Información de referencia, no es asesoría legal. Verifica visas en la embajada o consulado de China de tu país y en en.nia.gov.cn, y trámites de residencia en la Oficina de Entrada y Salida de Shenzhen. Mapa © colaboradores de OpenStreetMap, © CARTO. Fotos: Wikipedia / Wikimedia Commons. Clima: Open-Meteo. Cambio: ExchangeRate-API.',
    en: 'Reference information, not legal advice. Check visas with the Chinese embassy or consulate in your country and at en.nia.gov.cn, and residence procedures with the Shenzhen Exit-Entry Administration. Map © OpenStreetMap contributors, © CARTO. Photos: Wikipedia / Wikimedia Commons. Weather: Open-Meteo. Rates: ExchangeRate-API.'
  },
  updated: { es: 'Información verificada', en: 'Information checked' },
  installT: { es: 'Instala la app en tu celular para usarla sin internet.', en: 'Install the app on your phone to use it offline.' },
  install: { es: 'Instalar', en: 'Install' },
  tapClose: { es: '(Toca para cerrar)', en: '(Tap to close)' },
  back: { es: '‹ Volver al inicio', en: '‹ Back to home' }
};
const VERIFIED = '29 nov 2026';

/* ---------- Fotos reales (Wikipedia / Commons) ---------- */
// key: [título en en.wikipedia, búsquedas de respaldo en Commons en orden]
const PH = {
  shenzhen: ['Shenzhen', 'Shenzhen skyline'],
  pingan: ['Ping An Finance Center', 'Ping An Finance Centre Shenzhen'],
  futian: ['Futian District', 'Futian CBD Shenzhen skyline'],
  civic: ['', 'Shenzhen Civic Center', 'Shenzhen Civic Centre night', 'Futian Shenzhen night'],
  lianhua: ['Lianhuashan Park', 'Lianhuashan Park Shenzhen'],
  bay: ['', 'Shenzhen Bay Park', 'Shenzhen Bay Park sunset', 'Shenzhen Bay'],
  talent: ['', 'Shenzhen Talent Park', 'Talent Park Shenzhen', 'Nanshan Shenzhen skyline night'],
  huaqiang: ['Huaqiangbei', 'Huaqiangbei electronics market'],
  seg: ['SEG Plaza', 'SEG Plaza Shenzhen'],
  tencent: ['', 'Tencent Seafront Towers', 'Tencent Binhai Mansion', 'Tencent building Shenzhen'],
  byd: ['', 'BYD electric bus Shenzhen', 'BYD bus', 'electric bus China'],
  drone: ['', 'drone light show', 'drone show night sky', 'quadcopter drone flying'],
  robot: ['', 'robotaxi China', 'Apollo Go robotaxi', 'autonomous vehicle China'],
  window: ['Window of the World (Shenzhen)', 'Window of the World Shenzhen'],
  oct: ['', 'OCT Harbour Shenzhen', 'OCT Harbour', 'Overseas Chinese Town Shenzhen'],
  dafen: ['Dafen Village', 'Dafen oil painting village', 'Dafen Shenzhen'],
  shekou: ['Shekou', 'Sea World Shekou Shenzhen'],
  nantou: ['', 'Nantou Ancient City Shenzhen', 'Nantou Old Town Shenzhen', 'Nantou Shenzhen'],
  dameisha: ['', 'Dameisha beach Shenzhen', 'Dameisha', 'Shenzhen beach'],
  xichong: ['', 'Xichong beach Shenzhen', 'Xichong Dapeng', 'Dapeng Peninsula'],
  wutong: ['Wutong Mountain', 'Wutong Mountain Shenzhen'],
  mangrove: ['', 'Futian Mangrove Nature Reserve', 'mangrove Shenzhen Bay', 'Shenzhen mangrove'],
  dapeng: ['Dapeng Fortress', 'Dapeng Fortress Shenzhen'],
  metro: ['Shenzhen Metro', 'Shenzhen Metro train', 'Shenzhen Metro station'],
  rail: ['Futian railway station', 'Futian railway station Shenzhen', 'Shenzhen North railway station'],
  airport: ["Shenzhen Bao'an International Airport", 'Shenzhen Bao an airport terminal'],
  border: ['', 'Shenzhen Bay Port', 'Luohu Port', 'Futian Port'],
  hk: ['Hong Kong', 'Victoria Harbour Hong Kong'],
  hospital: ['University of Hong Kong–Shenzhen Hospital', 'HKU Shenzhen Hospital', 'hospital Shenzhen'],
  yuan: ['Renminbi', 'Renminbi banknotes'],
  dimsum: ['Dim sum', 'dim sum'],
  cantonese: ['Cantonese cuisine', 'Cantonese roast goose'],
  hotpot: ['', 'Chaoshan beef hotpot', 'beef hotpot', 'hot pot China'],
  cny: ['Chinese New Year', 'Chinese New Year lanterns'],
  flower: ['', 'Chinese New Year flower market', 'spring festival flower market', 'flower market Lunar New Year'],
  lantern: ['Lantern Festival', 'Lantern Festival lanterns'],
  marathon: ['', 'Shenzhen Marathon', 'marathon runners city China'],
  lights: ['', 'Shenzhen skyline night', 'Shenzhen night lights', 'Shenzhen at night'],
  house: ['', 'Shenzhen residential towers', 'Shenzhen apartment buildings', 'Shenzhen residential'],
  village: ['', 'urban village Shenzhen', 'Shenzhen urban village', 'Baishizhou'],
  rain: ['', 'Shenzhen rain', 'rain street China umbrella', 'typhoon rain city'],
  phone: ['', 'mobile payment QR code China', 'Alipay QR code', 'QR code payment'],
  bike: ['', 'shared bicycles Shenzhen', 'bike sharing China', 'shared bikes China'],
  deng: ['', 'Deng Xiaoping statue Lianhuashan', 'Deng Xiaoping statue Shenzhen', 'Deng Xiaoping billboard Shenzhen'],
  signs: ['', 'Chinese neon signs street', 'Chinese street signs', 'Chinese characters neon'],
  tea: ['Yum cha', 'yum cha'],
  dragonboat: ['Dragon boat', 'dragon boat race China']
};
const FIXED_PH = {};

const PHOTO_CACHE = Object.assign(store.get('photos1', {}), FIXED_PH);
function fbColor(key) { let h = 0; for (const c of key) h = (h * 31 + c.charCodeAt(0)) >>> 0; return PALETTE[h % PALETTE.length]; }
const photo = key => `data-ph="${key}" style="--fb:${fbColor(key)}"`;

async function wikiBatch(titles) {
  const out = {};
  for (let i = 0; i < titles.length; i += 40) {
    const chunk = titles.slice(i, i + 40);
    const url = 'https://en.wikipedia.org/w/api.php?action=query&format=json&formatversion=2&origin=*&redirects=1&prop=pageimages&piprop=thumbnail&pithumbsize=1000&titles=' + encodeURIComponent(chunk.join('|'));
    try {
      const j = await getJSON(url);
      const back = {};
      (j.query.normalized || []).forEach(n => back[n.to] = n.from);
      (j.query.redirects || []).forEach(r => back[r.to] = back[r.from] || r.from);
      (j.query.pages || []).forEach(p => { if (p.thumbnail && !/\.svg/i.test(p.thumbnail.source)) out[back[p.title] || p.title] = p.thumbnail.source; });
    } catch (e) {}
  }
  return out;
}
async function commonsSearch(q) {
  const url = 'https://commons.wikimedia.org/w/api.php?action=query&format=json&formatversion=2&origin=*&generator=search&gsrnamespace=6&gsrlimit=4&gsrsearch=' + encodeURIComponent(q + ' filetype:bitmap') + '&prop=imageinfo&iiprop=url&iiurlwidth=1000';
  try {
    const j = await getJSON(url);
    const pages = (j.query && j.query.pages || []).sort((a, b) => (a.index || 0) - (b.index || 0));
    for (const p of pages) { const ii = p.imageinfo && p.imageinfo[0]; if (ii && (ii.thumburl || ii.url)) return ii.thumburl || ii.url; }
  } catch (e) {}
  return null;
}
let photosLoading = null;
async function loadPhotos() {
  if (photosLoading) return photosLoading;
  photosLoading = (async () => {
    const need = Object.keys(PH).filter(k => !PHOTO_CACHE[k]);
    const titles = need.map(k => PH[k][0]).filter(Boolean);
    if (titles.length) {
      const got = await wikiBatch(titles);
      need.forEach(k => { if (PH[k][0] && got[PH[k][0]]) PHOTO_CACHE[k] = got[PH[k][0]]; });
      paintPhotos();
    }
    const rest = Object.keys(PH).filter(k => !PHOTO_CACHE[k]);
    const firsts = rest.filter(k => PH[k].length <= 2), multi = rest.filter(k => PH[k].length > 2);
    await Promise.all(firsts.map(async k => { const u = await commonsSearch(PH[k][1]); if (u) PHOTO_CACHE[k] = u; }));
    paintPhotos();
    for (const k of multi) {
      for (const q of PH[k].slice(1)) {
        const u = await commonsSearch(q);
        if (u && !Object.values(PHOTO_CACHE).includes(u)) { PHOTO_CACHE[k] = u; break; }
      }
    }
    store.set('photos1', PHOTO_CACHE); Object.assign(PHOTO_CACHE, FIXED_PH);
  })();
  return photosLoading;
}
function paintPhotos(root = document) {
  $$('[data-ph]', root).forEach(el => {
    const u = PHOTO_CACHE[el.dataset.ph];
    if (u && !el._painted) {
      const img = new Image();
      img.onload = () => { el.style.backgroundImage = `url("${u}")`; el._painted = true; };
      img.src = u;
    }
  });
  heroSetup();
}

/* ---------- Plazos con cuenta regresiva (verificados el 29 nov 2026) ---------- */
// MFA de China: el ingreso sin visa de 30 días para 48 países (incluye Brasil, Argentina, Chile, Perú y Uruguay) rige hasta las 24:00 del 31 dic 2026, hora de Beijing.
const DEADLINES = [
  { end: new Date('2026-12-31T23:59:59+08:00'), k: { es: 'Sin visa', en: 'Visa-free' },
    t: { es: 'Brasil, Argentina, Chile, Perú y Uruguay: 30 días sin visa hasta el 31 de diciembre', en: 'Brazil, Argentina, Chile, Peru and Uruguay: 30 days visa-free until 31 December' },
    s: { es: 'A 29 de noviembre China todavía no ha anunciado si lo extiende a 2027. Si viajas en enero, revisa antes de comprar. Toca para ver tu caso.', en: 'As of 29 November China has not yet announced an extension into 2027. If you travel in January, check before you buy. Tap to see your case.' },
    tk: { es: 'del ingreso sin visa (hora de Beijing)', en: 'of visa-free entry (Beijing time)' } }
];
const activeDeadline = () => DEADLINES.find(d => d.end - Date.now() > 0) || null;

/* ---------- Datos de Shenzhen ---------- */
const PLACES = [
  { id: 'pingan', cat: 'city', lat: 22.5333, lon: 114.0553, free: false, q: 'Ping An Finance Centre, Futian, Shenzhen', zh: '平安金融中心',
    n: { es: 'Ping An Finance Centre', en: 'Ping An Finance Centre' },
    d: { es: 'El rascacielos más alto de Shenzhen, en pleno distrito financiero de Futian. Arriba está el mirador Free Sky: confirma horario y precio antes de ir.', en: 'Shenzhen\'s tallest skyscraper, in the heart of Futian\'s financial district. The Free Sky observation deck is at the top: check hours and price before going.' } },
  { id: 'civic', cat: 'city', lat: 22.5431, lon: 114.0579, free: true, q: 'Shenzhen Civic Center, Futian', zh: '深圳市民中心',
    n: { es: 'Centro Cívico y show de luces', en: 'Civic Center & light show' },
    d: { es: 'El techo ondulado del Centro Cívico y los rascacielos de Futian se encienden con un show de luces, normalmente los viernes y sábados en la noche y en festivos. Gratis.', en: 'The Civic Center\'s wavy roof and Futian\'s skyscrapers light up in a show, usually on Friday and Saturday nights and holidays. Free.' } },
  { id: 'lianhua', cat: 'city', lat: 22.5528, lon: 114.0558, free: true, q: 'Lianhuashan Park, Shenzhen', zh: '莲花山公园',
    n: { es: 'Parque Lianhuashan', en: 'Lianhuashan Park' },
    d: { es: 'Sube a la cima para ver todo Futian y la estatua de Deng Xiaoping, el líder que convirtió a Shenzhen en la primera zona económica especial de China en 1980.', en: 'Climb to the top for a view over Futian and the statue of Deng Xiaoping, who made Shenzhen China\'s first special economic zone in 1980.' } },
  { id: 'huaqiang', cat: 'city', lat: 22.5450, lon: 114.0870, free: true, q: 'Huaqiangbei, Futian, Shenzhen', zh: '华强北',
    n: { es: 'Huaqiangbei', en: 'Huaqiangbei' },
    d: { es: 'El mercado de electrónica más grande del mundo: celulares, drones, cables, piezas y gadgets en edificios enteros. Tiene su sección en "Tecnología y futuro".', en: 'The world\'s biggest electronics market: phones, drones, cables, parts and gadgets filling whole buildings. See "Tech & the future".' } },
  { id: 'bay', cat: 'city', lat: 22.5130, lon: 113.9600, free: true, q: 'Shenzhen Bay Park', zh: '深圳湾公园',
    n: { es: 'Parque de la Bahía de Shenzhen', en: 'Shenzhen Bay Park' },
    d: { es: 'Más de 10 km de malecón frente a Hong Kong, para caminar, trotar o montar bici al atardecer. Gratis.', en: 'Over 10 km of seafront facing Hong Kong, for walking, jogging or cycling at sunset. Free.' } },
  { id: 'talent', cat: 'city', lat: 22.5125, lon: 113.9450, free: true, q: 'Shenzhen Talent Park, Nanshan', zh: '人才公园',
    n: { es: 'Parque del Talento', en: 'Talent Park' },
    d: { es: 'Junto a las torres de Tencent y la bahía. Aquí se hacen muchos shows de drones y luces, y a veces hay entregas de comida con dron.', en: 'Next to the Tencent towers and the bay. Many drone and light shows take place here, and sometimes food is delivered by drone.' } },
  { id: 'window', cat: 'city', lat: 22.5370, lon: 113.9730, free: false, q: 'Window of the World, Shenzhen', zh: '世界之窗',
    n: { es: 'Ventana del Mundo', en: 'Window of the World' },
    d: { es: 'Parque temático con réplicas de monumentos de todo el planeta, incluida una Torre Eiffel. Con costo.', en: 'Theme park with replicas of landmarks from around the planet, including an Eiffel Tower. Paid.' } },
  { id: 'oct', cat: 'city', lat: 22.5250, lon: 113.9900, free: true, q: 'OCT Harbour, Nanshan, Shenzhen', zh: '欢乐港湾',
    n: { es: 'OCT Harbour', en: 'OCT Harbour' },
    d: { es: 'Zona de restaurantes, tiendas y paseo junto al agua. Muy animada en las noches y en Navidad.', en: 'Waterside area of restaurants, shops and promenades. Very lively at night and at Christmas.' } },
  { id: 'shekou', cat: 'city', lat: 22.4840, lon: 113.9140, free: true, q: 'Sea World, Shekou, Shenzhen', zh: '蛇口海上世界',
    n: { es: 'Shekou y Sea World', en: 'Shekou & Sea World' },
    d: { es: 'El barrio más internacional: muchos extranjeros, restaurantes de todo el mundo, la plaza del barco y el terminal de ferris a Hong Kong y Macao.', en: 'The most international neighbourhood: lots of expats, restaurants from everywhere, the ship plaza and the ferry terminal to Hong Kong and Macao.' } },
  { id: 'nantou', cat: 'city', lat: 22.5420, lon: 113.9190, free: true, q: 'Nantou Ancient City, Nanshan, Shenzhen', zh: '南头古城',
    n: { es: 'Ciudad antigua de Nantou', en: 'Nantou Ancient City' },
    d: { es: 'Callecitas de piedra, cafés y arte entre los rascacielos: la Shenzhen de antes de los rascacielos.', en: 'Stone alleys, cafés and art among the towers: the Shenzhen from before the skyscrapers.' } },
  { id: 'dafen', cat: 'city', lat: 22.6110, lon: 114.1340, free: true, q: 'Dafen Oil Painting Village, Longgang, Shenzhen', zh: '大芬油画村',
    n: { es: 'Aldea de pintura de Dafen', en: 'Dafen Oil Painting Village' },
    d: { es: 'Cientos de talleres que pintan cuadros al óleo a mano. Puedes encargar un retrato o una copia.', en: 'Hundreds of workshops hand-painting oil paintings. You can order a portrait or a copy.' } },
  { id: 'dameisha', cat: 'nature', lat: 22.5940, lon: 114.3070, free: true, q: 'Dameisha Beach, Yantian, Shenzhen', zh: '大梅沙',
    n: { es: 'Playa Dameisha', en: 'Dameisha Beach' },
    d: { es: 'La playa urbana más famosa, en Yantian. Se llena los fines de semana de verano; a veces piden reserva gratuita en temporada alta.', en: 'The best-known city beach, in Yantian. Packed on summer weekends; in high season a free booking is sometimes required.' } },
  { id: 'xichong', cat: 'nature', lat: 22.4800, lon: 114.5450, free: true, q: 'Xichong Beach, Dapeng, Shenzhen', zh: '西涌海滩',
    n: { es: 'Playa Xichong (Dapeng)', en: 'Xichong Beach (Dapeng)' },
    d: { es: 'De las playas más limpias y bonitas, en la península de Dapeng. Queda lejos: sal temprano. Confirma si cobran entrada.', en: 'One of the cleanest, prettiest beaches, on the Dapeng peninsula. It\'s far: leave early. Check whether there\'s an entry fee.' } },
  { id: 'wutong', cat: 'nature', lat: 22.5810, lon: 114.2190, free: true, q: 'Wutong Mountain, Shenzhen', zh: '梧桐山',
    n: { es: 'Montaña Wutong', en: 'Wutong Mountain' },
    d: { es: 'El pico más alto de Shenzhen. Caminata de medio día con vista a la ciudad y a Hong Kong.', en: 'Shenzhen\'s highest peak. A half-day hike with views over the city and Hong Kong.' } },
  { id: 'mangrove', cat: 'nature', lat: 22.5230, lon: 114.0130, free: true, q: 'Futian Mangrove Ecological Park, Shenzhen', zh: '福田红树林生态公园',
    n: { es: 'Manglares de Futian', en: 'Futian Mangroves' },
    d: { es: 'Manglar en plena ciudad, con aves migratorias en invierno frente a los rascacielos.', en: 'A mangrove forest right in the city, with migrating birds in winter in front of the skyscrapers.' } },
  { id: 'dapeng', cat: 'nature', lat: 22.5990, lon: 114.4930, free: true, q: 'Dapeng Fortress, Shenzhen', zh: '大鹏所城',
    n: { es: 'Fortaleza de Dapeng', en: 'Dapeng Fortress' },
    d: { es: 'Pueblo amurallado de hace más de 600 años, con casas antiguas y comida de mar.', en: 'A walled town more than 600 years old, with old houses and seafood.' } },
  { id: 'hk', cat: 'nature', lat: 22.2950, lon: 114.1700, free: false, q: 'Victoria Harbour, Hong Kong', zh: '香港',
    n: { es: 'Escapada a Hong Kong', en: 'Day trip to Hong Kong' },
    d: { es: 'Desde Futian el tren rápido llega a West Kowloon en unos 15 minutos. Hong Kong tiene su propia frontera y reglas de visa: revísalas antes.', en: 'From Futian the high-speed train reaches West Kowloon in about 15 minutes. Hong Kong has its own border and visa rules: check them first.' } }
];

const MAP_EXTRA = [
  { id: 'hospital', cat: 'help', lat: 22.5248, lon: 113.9935, q: 'The University of Hong Kong-Shenzhen Hospital', zh: '香港大学深圳医院', n: { es: 'Hospital HKU-Shenzhen', en: 'HKU-Shenzhen Hospital' }, d: { es: 'Hospital público con Centro Médico Internacional y personal que habla inglés. Cerca de la estación Shenzhen Bay Park (línea 9).', en: 'Public hospital with an International Medical Center and English-speaking staff. Near Shenzhen Bay Park station (line 9).' } },
  { id: 'pku', cat: 'help', lat: 22.5603, lon: 114.0480, q: 'Peking University Shenzhen Hospital, 1120 Lianhua Road', zh: '北京大学深圳医院', n: { es: 'Hospital de la Universidad de Pekín en Shenzhen', en: 'Peking University Shenzhen Hospital' }, d: { es: '1120 Lianhua Road, Futian. Tiene centro internacional y VIP con servicio en inglés en el 6.º piso.', en: '1120 Lianhua Road, Futian. Its international & VIP centre on the 6th floor serves patients in English.' } },
  { id: 'airport', cat: 'help', lat: 22.6393, lon: 113.8107, q: "Shenzhen Bao'an International Airport", zh: '深圳宝安国际机场', n: { es: 'Aeropuerto de Bao\'an', en: 'Bao\'an Airport' }, d: { es: 'Aeropuerto internacional de Shenzhen. Tiene vuelo directo a Ciudad de México con China Southern.', en: 'Shenzhen\'s international airport. Direct flight to Mexico City with China Southern.' } },
  { id: 'futianst', cat: 'help', lat: 22.5390, lon: 114.0540, q: 'Futian Railway Station, Shenzhen', zh: '福田站', n: { es: 'Estación de tren de Futian', en: 'Futian Railway Station' }, d: { es: 'Estación subterránea del tren de alta velocidad a Hong Kong (West Kowloon) y a Cantón.', en: 'Underground station for the high-speed train to Hong Kong (West Kowloon) and Guangzhou.' } },
  { id: 'szbay', cat: 'help', lat: 22.5030, lon: 113.9470, q: 'Shenzhen Bay Port', zh: '深圳湾口岸', n: { es: 'Paso fronterizo Shenzhen Bay', en: 'Shenzhen Bay Port' }, d: { es: 'Frontera con Hong Kong por el puente, con buses hacia los Nuevos Territorios.', en: 'Border crossing to Hong Kong over the bridge, with buses into the New Territories.' } },
  { id: 'luohu', cat: 'help', lat: 22.5330, lon: 114.1130, q: 'Luohu Port, Shenzhen', zh: '罗湖口岸', n: { es: 'Paso fronterizo Luohu', en: 'Luohu Port' }, d: { es: 'La frontera clásica a Hong Kong, conectada con el tren East Rail de Hong Kong.', en: 'The classic border crossing to Hong Kong, linked to Hong Kong\'s East Rail line.' } },
  { id: 'exit', cat: 'help', lat: 22.5480, lon: 114.1170, q: '深圳市公安局出入境管理局', zh: '深圳市公安局出入境管理局', n: { es: 'Oficina de Entrada y Salida de Shenzhen', en: 'Shenzhen Exit-Entry Administration' }, d: { es: 'Permisos de residencia y prórrogas. Ubicación aproximada: confirma la oficina que te toca en la línea 12367 o en tu empresa.', en: 'Residence permits and extensions. Approximate location: confirm your office via the 12367 hotline or your employer.' } }
];

const OFFICES = [
  { n: { es: 'Línea de Inmigración de China 12367 (24 horas, varios idiomas)', en: 'China Immigration hotline 12367 (24 hours, several languages)' }, a: 'National Immigration Administration', tel: '12367', telS: '12367', h: { es: 'Preguntas sobre visas, ingreso sin visa, tránsito de 240 horas, permisos de residencia y prórrogas.', en: 'Questions on visas, visa-free entry, 240-hour transit, residence permits and extensions.' } },
  { n: { es: 'Línea de servicio de Shenzhen 12345', en: 'Shenzhen service hotline 12345' }, a: 'Shenzhen', tel: '12345', telS: '12345', h: { es: 'Línea de la ciudad para quejas y preguntas de la vida diaria (servicios, vivienda, comercio). Pregunta por atención en inglés.', en: 'City line for complaints and everyday questions (utilities, housing, shops). Ask for English service.' } },
  { n: { es: 'Oficina de Entrada y Salida de Shenzhen (permiso de residencia)', en: 'Shenzhen Exit-Entry Administration (residence permit)' }, a: '深圳市公安局出入境管理局', tel: '', telS: '', h: { es: 'Aquí se tramita el permiso de residencia después de entrar con visa de trabajo (Z), estudio (X) o familia. Normalmente tu empresa o universidad te acompaña.', en: 'Where you get your residence permit after entering on a work (Z), study (X) or family visa. Usually your employer or university helps you.' } },
  { n: { es: 'Consulado de Colombia en Cantón (Guangzhou)', en: 'Colombian Consulate in Guangzhou' }, a: 'Guangzhou International Finance Center, 5 Zhujiang Xi Lu, piso 36, oficina 3612, Guangzhou', tel: '+862088834826', telS: '+86 20 8883 4826', h: { es: 'Atiende Guangdong (incluida Shenzhen), Guizhou, Hainan, Yunnan y Guangxi. Registro consular en guangzhou.consulado.gov.co.', en: 'Covers Guangdong (including Shenzhen), Guizhou, Hainan, Yunnan and Guangxi. Consular registration at guangzhou.consulado.gov.co.' } },
  { n: { es: 'Consulado General de México en Cantón (Guangzhou)', en: 'Consulate General of Mexico in Guangzhou' }, a: 'Consulado General de México, Guangzhou', tel: '+862022081540', telS: '+86 20 2208 1540', h: { es: 'Citas en citas.sre.gob.mx.', en: 'Appointments at citas.sre.gob.mx.' } }
];

const EMERG = [
  { n: '110', cls: '', t: { es: 'Policía', en: 'Police' }, s: { es: 'Robos, peleas, personas perdidas', en: 'Theft, fights, missing people' } },
  { n: '120', cls: 'ink', t: { es: 'Ambulancia', en: 'Ambulance' }, s: { es: 'Urgencia médica', en: 'Medical emergency' } },
  { n: '119', cls: 'sea', t: { es: 'Bomberos', en: 'Fire brigade' }, s: { es: 'Incendios y rescates', en: 'Fires and rescues' } },
  { n: '122', cls: 'sky', t: { es: 'Accidentes de tránsito', en: 'Traffic accidents' }, s: { es: 'Choques en la vía', en: 'Road crashes' } },
  { n: '12367', cls: 'ink', t: { es: 'Inmigración', en: 'Immigration' }, s: { es: 'Visas y permisos, 24 h', en: 'Visas and permits, 24 h' } },
  { n: '12345', cls: 'sea', t: { es: 'Línea de la ciudad', en: 'City hotline' }, s: { es: 'Quejas y preguntas', en: 'Complaints and questions' } }
];

// Festivos oficiales de China 2027 (Consejo de Estado, aviso del 5 nov 2026, Guo Ban Fa Ming Dian [2026] n.º 10).
// [inicio, nombre, días]
const HOLIDAYS = [
  ['2027-01-01', { es: 'Año Nuevo', en: 'New Year\'s Day' }, { es: '1 al 3 de enero (3 días)', en: '1–3 January (3 days)' }],
  ['2027-02-05', { es: 'Fiesta de la Primavera (Año Nuevo Chino)', en: 'Spring Festival (Chinese New Year)' }, { es: '5 al 13 de febrero (9 días)', en: '5–13 February (9 days)' }],
  ['2027-04-03', { es: 'Qingming (día de los difuntos)', en: 'Qingming (Tomb-Sweeping Day)' }, { es: '3 al 5 de abril (3 días)', en: '3–5 April (3 days)' }],
  ['2027-05-01', { es: 'Día del Trabajo', en: 'Labour Day' }, { es: '1 al 5 de mayo (5 días)', en: '1–5 May (5 days)' }],
  ['2027-06-09', { es: 'Festival del Bote del Dragón', en: 'Dragon Boat Festival' }, { es: 'Miércoles 9 de junio (1 día)', en: 'Wednesday 9 June (1 day)' }],
  ['2027-09-15', { es: 'Festival del Medio Otoño', en: 'Mid-Autumn Festival' }, { es: 'Miércoles 15 de septiembre (1 día)', en: 'Wednesday 15 September (1 day)' }],
  ['2027-10-01', { es: 'Día Nacional (Semana Dorada)', en: 'National Day (Golden Week)' }, { es: '1 al 7 de octubre (7 días)', en: '1–7 October (7 days)' }]
];
const MAKEUP = { es: 'Días que se trabajan para compensar en 2027: domingo 31 de enero, domingo 14 de febrero, sábado 8 de mayo, domingo 26 de septiembre y sábado 9 de octubre.', en: 'Make-up working days in 2027: Sunday 31 January, Sunday 14 February, Saturday 8 May, Sunday 26 September and Saturday 9 October.' };

// Salario mínimo de Shenzhen desde el 1 sep 2026 (Gobierno de Guangdong, Yue Fu Han [2026] n.º 188): ¥2.700/mes; ¥25,4/hora para medio tiempo.
// Ley laboral: hora = salario mensual ÷ 21,75 días ÷ 8 h. Extras: 150% entre semana, 200% en descanso, 300% en festivo oficial.
const WAGE = { month: 2700, pt: 25.4, prev: 2520, day: 2700 / 21.75, hour: 2700 / 21.75 / 8, weekH: 40, ot: 1.5, rest: 2, hol: 3 };

// Agenda de Shenzhen (revisada el 29 nov 2026). Cuarto valor: texto de fecha cuando no está confirmada.
const FIESTAS = [
  ['2026-12-06', { es: 'Maratón de Shenzhen 2026', en: '2026 Shenzhen Marathon' }, { es: 'Del Centro Cívico (Futian) a la Plaza Binhai de Bao\'an', en: 'From the Civic Center (Futian) to Bao\'an Binhai Square' }, { es: 'Domingo 6 de diciembre (fecha provisional; algunas fuentes dicen 20 de diciembre)', en: 'Sunday 6 December (provisional; some sources say 20 December)' }],
  ['2026-12-11', { es: 'Show de luces del Centro Cívico', en: 'Civic Center light show' }, { es: 'Futian · viernes y sábados en la noche', en: 'Futian · Friday and Saturday nights' }, { es: 'Todos los viernes y sábados (confirma que esté activo)', en: 'Every Friday and Saturday (check it\'s running)' }],
  ['2026-12-24', { es: 'Nochebuena y Navidad', en: 'Christmas Eve & Christmas' }, { es: 'Centros comerciales, OCT Harbour y Shekou. En China no es día libre.', en: 'Malls, OCT Harbour and Shekou. Not a day off in China.' }],
  ['2026-12-31', { es: 'Fin de año y cuenta regresiva', en: 'New Year\'s Eve countdown' }, { es: 'Futian, Shenzhen Bay y centros comerciales', en: 'Futian, Shenzhen Bay and malls' }],
  ['2027-02-01', { es: 'Mercados de flores de Año Nuevo', en: 'New Year flower markets' }, { es: 'En todos los distritos, días antes del Año Nuevo Chino', en: 'In every district, in the days before Chinese New Year' }, { es: 'Primeros días de febrero de 2027 · fechas por confirmar', en: 'Early February 2027 · dates TBC' }],
  ['2027-02-06', { es: 'Año Nuevo Chino (Año de la Cabra)', en: 'Chinese New Year (Year of the Goat)' }, { es: 'Toda la ciudad · festivo del 5 al 13 de febrero', en: 'Citywide · holiday 5–13 February' }],
  ['2027-02-20', { es: 'Festival de los Faroles', en: 'Lantern Festival' }, { es: 'Parques y templos de la ciudad', en: 'Parks and temples across the city' }],
  ['2027-06-09', { es: 'Carreras de botes del dragón', en: 'Dragon boat races' }, { es: 'Ríos y bahías de Shenzhen', en: 'Shenzhen\'s rivers and bays' }]
];

const FIRST = [
  { es: ['Revisa si necesitas visa', 'Brasil, Argentina, Chile, Perú y Uruguay: 30 días sin visa hasta el 31 de diciembre de 2026. Colombia, Venezuela, Ecuador y la mayoría de Centroamérica: visa antes de viajar. México: visa o tránsito de 240 horas.'], en: ['Check whether you need a visa', 'Brazil, Argentina, Chile, Peru and Uruguay: 30 days visa-free until 31 December 2026. Colombia, Venezuela, Ecuador and most of Central America: visa before travelling. Mexico: visa or 240-hour transit.'] },
  { es: ['Instala Alipay y WeChat y vincula tu tarjeta', 'Hazlo antes de salir de tu país, con tu pasaporte. Aquí casi todo se paga escaneando un código QR. Lleva también algo de efectivo en yuanes.'], en: ['Install Alipay and WeChat and link your card', 'Do it before leaving home, with your passport. Almost everything here is paid by scanning a QR code. Bring some cash in yuan too.'] },
  { es: ['Llega con datos que funcionen', 'Google, WhatsApp e Instagram no funcionan con internet chino. Lleva roaming o una eSIM internacional, y avísale a tu familia que usarás WeChat.'], en: ['Arrive with working data', 'Google, WhatsApp and Instagram don\'t work on Chinese internet. Bring roaming or an international eSIM, and tell your family you\'ll be on WeChat.'] },
  { es: ['Registra tu alojamiento en 24 horas', 'El hotel lo hace por ti. Si te quedas en un apartamento o donde un amigo, regístrate en la estación de policía del barrio en las primeras 24 horas.'], en: ['Register your stay within 24 hours', 'Hotels do it for you. If you stay in a flat or with a friend, register at the local police station within 24 hours.'] },
  { es: ['Descarga un mapa que sirva', 'Usa Amap (Gaode) o Apple Maps. Google Maps sirve para orientarte, pero sin las rutas de bus y metro al día.'], en: ['Download a map that works', 'Use Amap (Gaode) or Apple Maps. Google Maps helps you orient yourself, but without up-to-date bus and metro routes.'] },
  { es: ['Guarda tu dirección en chino en esta app', 'Los taxistas y repartidores leen caracteres chinos. Pídele a tu casero o a tu empresa que te la escriba.'], en: ['Save your address in Chinese in this app', 'Drivers and couriers read Chinese characters. Ask your landlord or employer to write it for you.'] },
  { es: ['Paga el metro con tu tarjeta o con Shenzhen Tong', 'Desde 2026 los torniquetes del metro aceptan tarjetas Visa y Mastercard extranjeras sin contacto. Para el día a día, la tarjeta Shenzhen Tong sale más barata.'], en: ['Pay the metro with your card or Shenzhen Tong', 'Since 2026 metro gates accept contactless foreign Visa and Mastercard cards. For everyday use, the Shenzhen Tong card is cheaper.'] },
  { es: ['Instala DiDi', 'La app de taxis tiene versión en inglés y te deja pagar con tarjeta extranjera.'], en: ['Install DiDi', 'The ride-hailing app has an English version and accepts foreign cards.'] },
  { es: ['Guarda los números de emergencia', '110 policía, 120 ambulancia, 119 bomberos y 12367 inmigración.'], en: ['Save the emergency numbers', '110 police, 120 ambulance, 119 fire and 12367 immigration.'] },
  { es: ['Haz tu registro consular', 'Los consulados de varios países latinoamericanos para Shenzhen quedan en Cantón (Guangzhou). Regístrate para que te puedan ayudar si pasa algo.'], en: ['Register with your consulate', 'Several Latin American consulates covering Shenzhen are in Guangzhou. Register so they can help if something happens.'] }
];

// Mandarín básico: [chino, pinyin, español, inglés]
const MANDARIN = [
  ['你好', 'nǐ hǎo', 'Hola', 'Hello'],
  ['谢谢', 'xièxie', 'Gracias', 'Thank you'],
  ['不客气', 'bú kèqi', 'De nada', 'You\'re welcome'],
  ['对不起', 'duìbuqǐ', 'Perdón', 'Sorry'],
  ['多少钱？', 'duōshao qián?', '¿Cuánto cuesta?', 'How much is it?'],
  ['太贵了', 'tài guì le', '¡Muy caro! (los latinos en Huaqiangbei dicen "taiguile")', 'Too expensive!'],
  ['便宜一点', 'piányi yìdiǎn', 'Un poquito más barato', 'A little cheaper'],
  ['我要这个', 'wǒ yào zhège', 'Quiero este', 'I want this one'],
  ['不要辣', 'bú yào là', 'Sin picante', 'Not spicy'],
  ['买单', 'mǎidān', 'La cuenta, por favor', 'The bill, please'],
  ['可以刷卡吗？', 'kěyǐ shuākǎ ma?', '¿Puedo pagar con tarjeta?', 'Can I pay by card?'],
  ['地铁站在哪里？', 'dìtiě zhàn zài nǎlǐ?', '¿Dónde está el metro?', 'Where is the metro?'],
  ['厕所在哪里？', 'cèsuǒ zài nǎlǐ?', '¿Dónde está el baño?', 'Where is the toilet?'],
  ['我听不懂', 'wǒ tīng bu dǒng', 'No entiendo', 'I don\'t understand'],
  ['请说慢一点', 'qǐng shuō màn yìdiǎn', 'Hable más despacio, por favor', 'Please speak more slowly'],
  ['我是哥伦比亚人', 'wǒ shì Gēlúnbǐyà rén', 'Soy colombiano(a)', 'I\'m Colombian'],
  ['我是墨西哥人', 'wǒ shì Mòxīgē rén', 'Soy mexicano(a)', 'I\'m Mexican'],
  ['请帮我', 'qǐng bāng wǒ', 'Ayúdeme, por favor', 'Please help me'],
  ['医院', 'yīyuàn', 'Hospital', 'Hospital'],
  ['救命！', 'jiùmìng!', '¡Auxilio!', 'Help!']
];
// Cantonés (se oye en Hong Kong y entre la gente mayor de Shenzhen): [caracteres, pronunciación aproximada, español, inglés]
const CANTONESE = [
  ['你好', 'néih hóu', 'Hola', 'Hello'],
  ['唔該', 'm̀h gōi', 'Gracias (por un servicio) / Disculpe', 'Thanks (for a service) / Excuse me'],
  ['多謝', 'dō jeh', 'Gracias (por un regalo)', 'Thank you (for a gift)'],
  ['幾多錢？', 'géi dō chín?', '¿Cuánto cuesta?', 'How much is it?'],
  ['早晨', 'jóu sàhn', 'Buenos días', 'Good morning'],
  ['飲茶', 'yám chàh', 'Ir a tomar té con dim sum', 'Go for tea and dim sum'],
  ['埋單', 'màaih dāan', 'La cuenta', 'The bill'],
  ['唔明', 'm̀h mìhng', 'No entiendo', 'I don\'t understand']
];
// Inglés para trabajar (comercio, tecnología y turismo): [inglés, español, pronunciación aproximada]
const ENG = [
  ['What is the minimum order quantity?', '¿Cuál es el pedido mínimo?', 'uát is de MÍ-ni-mom Ór-der KUÓN-ti-ti'],
  ['Can you send me a sample?', '¿Me puede enviar una muestra?', 'can yu send mi a SÁM-pol'],
  ['What is the lead time?', '¿Cuánto tarda la producción?', 'uát is de LID taim'],
  ['Is this the factory price?', '¿Este es precio de fábrica?', 'is dis de FÁK-to-ri prais'],
  ['Please put it in writing.', 'Por favor, póngalo por escrito.', 'plis put it in RÁI-ting'],
  ['I need an invoice.', 'Necesito una factura.', 'ái nid an ÍN-vois'],
  ['Where is the metro station?', '¿Dónde está el metro?', 'uér is de MÉ-tro STÉI-shon'],
  ['I would like to open a bank account.', 'Quisiera abrir una cuenta bancaria.', 'ái wud láik tu Ó-pen a bank a-KÁUNT'],
  ['Do you speak Spanish?', '¿Habla español?', 'du yu spik SPÁ-nish'],
  ['Sorry, can you repeat that?', 'Perdón, ¿puede repetir?', 'SÓ-ri, can yu ri-PÍT dat']
];
// Conversaciones: [quién, chino, pinyin, español, inglés]
const DIALOGS = [
  { t: { es: 'En el taxi o DiDi', en: 'In a taxi or DiDi' }, l: [
    ['a', '你好，我去这个地址。', 'nǐ hǎo, wǒ qù zhège dìzhǐ.', 'Hola, voy a esta dirección. (muestras la dirección en chino)', 'Hi, I\'m going to this address. (show the address in Chinese)'],
    ['b', '好的。走高速吗？', 'hǎo de. zǒu gāosù ma?', 'Listo. ¿Nos vamos por la autopista?', 'OK. Shall we take the expressway?'],
    ['a', '可以。到了请告诉我。', 'kěyǐ. dào le qǐng gàosu wǒ.', 'Sí. Avíseme cuando lleguemos, por favor.', 'Yes. Please tell me when we arrive.'],
    ['b', '到了，扫码付款。', 'dào le, sǎo mǎ fùkuǎn.', 'Llegamos, escanee el código para pagar.', 'We\'re here, scan the code to pay.']] },
  { t: { es: 'Negociando en Huaqiangbei', en: 'Bargaining in Huaqiangbei' }, l: [
    ['a', '这个多少钱？', 'zhège duōshao qián?', '¿Cuánto vale este?', 'How much is this one?'],
    ['b', '一百五。', 'yìbǎi wǔ.', 'Ciento cincuenta yuanes.', 'A hundred and fifty yuan.'],
    ['a', '太贵了！我买十个，便宜一点？', 'tài guì le! wǒ mǎi shí ge, piányi yìdiǎn?', '¡Muy caro! Si compro diez, ¿me lo deja más barato?', 'Too expensive! If I buy ten, can you do it cheaper?'],
    ['b', '好吧，一百二一个。', 'hǎo ba, yìbǎi èr yí ge.', 'Bueno, ciento veinte cada uno.', 'Fine, a hundred and twenty each.']] },
  { t: { es: 'En el restaurante', en: 'At the restaurant' }, l: [
    ['b', '几位？', 'jǐ wèi?', '¿Cuántas personas?', 'How many people?'],
    ['a', '两位。有英文菜单吗？', 'liǎng wèi. yǒu Yīngwén càidān ma?', 'Dos. ¿Tiene menú en inglés?', 'Two. Do you have an English menu?'],
    ['b', '扫桌上的码点菜。', 'sǎo zhuō shang de mǎ diǎn cài.', 'Escanee el código de la mesa para pedir.', 'Scan the code on the table to order.'],
    ['a', '好的，不要辣，谢谢。', 'hǎo de, bú yào là, xièxie.', 'Listo, sin picante, gracias.', 'OK, not spicy, thanks.']] },
  { t: { es: 'En urgencias', en: 'At the ER' }, l: [
    ['a', '我发烧了，肚子很疼。', 'wǒ fāshāo le, dùzi hěn téng.', 'Tengo fiebre y me duele mucho el estómago.', 'I have a fever and a bad stomach ache.'],
    ['b', '先挂号。带护照了吗？', 'xiān guàhào. dài hùzhào le ma?', 'Primero regístrese. ¿Trajo el pasaporte?', 'Register first. Did you bring your passport?'],
    ['a', '带了。有人会说英语吗？', 'dài le. yǒu rén huì shuō Yīngyǔ ma?', 'Sí. ¿Alguien habla inglés?', 'Yes. Does anyone speak English?'],
    ['b', '请等一下，医生马上来。', 'qǐng děng yíxià, yīshēng mǎshàng lái.', 'Espere un momento, el médico ya viene.', 'Please wait a moment, the doctor is coming.']] }
];

const LIFE = {
  housing: { t: { es: 'Vivienda', en: 'Housing' }, ph: 'house', items: [
    { es: 'Nanshan y Futian son los distritos más caros y con más extranjeros. Bao\'an, Longhua y Longgang tienen arriendos más baratos y metro hasta el centro.', en: 'Nanshan and Futian are the priciest districts with the most foreigners. Bao\'an, Longhua and Longgang have cheaper rents and metro to the centre.' },
    { es: 'Las "aldeas urbanas" (城中村) son barrios de edificios bajos y apretados con arriendos mucho más baratos, muy usados por quienes recién llegan.', en: '"Urban villages" (城中村) are dense low-rise neighbourhoods with much cheaper rents, popular with newcomers.' },
    { es: 'Es común pagar un mes de depósito y tres de arriendo por adelantado ("押一付三"). Pide contrato por escrito y recibo de cada pago.', en: 'It\'s common to pay one month\'s deposit and three months\' rent up front ("押一付三"). Get a written contract and a receipt for every payment.' },
    { es: 'Al mudarte regístrate en la estación de policía del barrio en las primeras 24 horas; el casero tiene que ayudarte. Sin ese registro se complican la visa y el permiso de residencia.', en: 'When you move, register at the local police station within 24 hours; the landlord must help you. Without it, visas and residence permits get complicated.' },
    { es: 'Nunca pagues depósito sin ver el apartamento y sin conocer al dueño o la agencia. Desconfía de precios demasiado bajos en grupos de WeChat.', en: 'Never pay a deposit without seeing the flat and meeting the owner or agency. Distrust prices that are too low in WeChat groups.' }] },
  food: { t: { es: 'Comida', en: 'Food' }, ph: 'dimsum', items: [
    { es: 'El desayuno cantonés es ir a "yum cha": té con dim sum (har gow, siu mai, bollos de cerdo) los fines de semana en familia.', en: 'The Cantonese breakfast ritual is "yum cha": tea with dim sum (har gow, siu mai, pork buns) on family weekends.' },
    { es: 'Prueba el ganso asado, el arroz con pato, el hot pot de res al estilo Chaoshan y los mariscos de Shekou y Dapeng.', en: 'Try roast goose, duck rice, Chaoshan beef hot pot and the seafood in Shekou and Dapeng.' },
    { es: 'Casi todo se pide escaneando el código QR de la mesa y se paga con Alipay o WeChat. Las apps Meituan y Ele.me traen comida a la casa.', en: 'Almost everything is ordered by scanning the table QR code and paid with Alipay or WeChat. Meituan and Ele.me deliver food home.' },
    { es: 'Para cocina internacional y productos importados, busca en Nanshan y Shekou y en tiendas de importados. El café colombiano se consigue en cafeterías de especialidad.', en: 'For international food and imported products, look in Nanshan and Shekou and in import shops. Colombian coffee is found in specialty cafés.' },
    { es: 'Toma agua embotellada o hervida: el agua de la llave no se toma directa.', en: 'Drink bottled or boiled water: tap water isn\'t drunk straight.' }] },
  culture: { t: { es: 'Costumbres', en: 'Customs' }, ph: 'cny', items: [
    { es: 'Shenzhen es una ciudad joven: en 1980 era un pueblo de pescadores y hoy es una metrópolis de más de 17 millones de habitantes que vino de todo el país. Por eso aquí se habla sobre todo mandarín.', en: 'Shenzhen is a young city: in 1980 it was a fishing town and today it\'s a metropolis of over 17 million people from all over China. That\'s why mostly Mandarin is spoken here.' },
    { es: 'Las tarjetas de presentación y los regalos se entregan y se reciben con las dos manos.', en: 'Business cards and gifts are given and received with both hands.' },
    { es: 'No claves los palillos de pie en el arroz y no se deja propina: no es costumbre.', en: 'Don\'t stand your chopsticks upright in rice, and don\'t tip: it isn\'t customary.' },
    { es: 'El Año Nuevo Chino es la fiesta más grande: muchos vuelven a sus pueblos y la ciudad se vacía. Se regalan sobres rojos con dinero (hongbao).', en: 'Chinese New Year is the biggest holiday: many go back to their hometowns and the city empties. People give red envelopes with money (hongbao).' },
    { es: 'Los números importan: el 8 es de buena suerte y el 4 se evita porque suena parecido a "muerte".', en: 'Numbers matter: 8 is lucky and 4 is avoided because it sounds like "death".' }] },
  safety: { t: { es: 'Seguridad', en: 'Safety' }, ph: 'rain', items: [
    { es: 'Shenzhen es muy segura, con cámaras en casi todas partes. Igual cuida el celular en el metro y en los mercados.', en: 'Shenzhen is very safe, with cameras almost everywhere. Still, watch your phone on the metro and in markets.' },
    { es: '<b>Tifones:</b> de junio a octubre puede haber tifones y aguaceros muy fuertes. Si dan alerta roja, quédate en casa y sigue los avisos oficiales.', en: '<b>Typhoons:</b> from June to October there can be typhoons and very heavy rain. On a red alert, stay home and follow official notices.' },
    { es: 'Las motos eléctricas de los repartidores son silenciosas y van por andenes: mira a los dos lados antes de cruzar.', en: 'Delivery e-bikes are silent and ride on pavements: look both ways before crossing.' },
    { es: 'Trabajar con visa de turista o sin permiso es ilegal: puede terminar en multa, detención y deportación. Las drogas tienen castigos muy severos.', en: 'Working on a tourist visa or without a permit is illegal: it can end in a fine, detention and deportation. Drug penalties are very severe.' },
    { es: 'Desconfía de desconocidos que te invitan a "practicar inglés" en una casa de té: es una estafa conocida que termina en una cuenta carísima.', en: 'Be wary of strangers inviting you to "practise English" at a tea house: it\'s a known scam that ends with a huge bill.' }] }
};

// Sección "La ciudad: Futian y Nanshan"
const GS = {
  what: [
    { es: 'Futian es el centro de gobierno y finanzas, con el Ping An Finance Centre, el Centro Cívico y el parque Lianhuashan. Nanshan es el distrito tecnológico, sede de Tencent, con la bahía y Shekou.', en: 'Futian is the government and finance centre, with Ping An Finance Centre, the Civic Center and Lianhuashan Park. Nanshan is the tech district, home to Tencent, with the bay and Shekou.' },
    { es: 'En noviembre de 2026 Shenzhen fue sede de la Cumbre de Líderes de APEC (18 y 19 de noviembre): la ciudad mejoró pagos, señales bilingües y servicios para extranjeros.', en: 'In November 2026 Shenzhen hosted the APEC Economic Leaders\' Meeting (18–19 November): the city improved payments, bilingual signs and services for foreigners.' },
    { es: 'Los buses y taxis de la ciudad son eléctricos, y el metro llega a casi todos los distritos.', en: 'The city\'s buses and taxis are electric, and the metro reaches almost every district.' },
    { es: 'Entre rascacielos sobreviven barrios antiguos como Nantou y aldeas urbanas llenas de comida callejera.', en: 'Between the skyscrapers, old quarters like Nantou and urban villages full of street food survive.' }
  ],
  doit: [
    [{ es: 'Mirador del Ping An', en: 'Ping An observation deck' }, { es: 'Toda la ciudad desde las nubes.', en: 'The whole city from the clouds.' }, 'pingan'],
    [{ es: 'Show de luces', en: 'Light show' }, { es: 'Viernes y sábados frente al Centro Cívico.', en: 'Fridays and Saturdays at the Civic Center.' }, 'lights'],
    [{ es: 'Atardecer en la bahía', en: 'Sunset on the bay' }, { es: 'Malecón del Parque de la Bahía, con Hong Kong al frente.', en: 'Shenzhen Bay Park promenade, facing Hong Kong.' }, 'bay'],
    [{ es: 'Nantou y Shekou', en: 'Nantou & Shekou' }, { es: 'Callecitas antiguas y el barrio más internacional.', en: 'Old lanes and the most international neighbourhood.' }, 'shekou']
  ],
  tips: [
    { es: 'El show de luces dura pocos minutos y empieza temprano en la noche: llega antes y párate en el parque frente al Centro Cívico.', en: 'The light show is short and starts early in the evening: arrive early and stand in the park facing the Civic Center.' },
    { es: 'Para entrar al metro pasas tu maleta por rayos X, como en un aeropuerto. Es normal.', en: 'To enter the metro you put your bag through an X-ray, like at an airport. It\'s normal.' },
    { es: 'Lleva batería externa: aquí todo depende del celular. También puedes alquilar una en las máquinas de las tiendas con Alipay.', en: 'Carry a power bank: everything here depends on your phone. You can also rent one from shop machines with Alipay.' },
    { es: 'Los fines de semana de festivo los lugares turísticos se llenan muchísimo: ve entre semana si puedes.', en: 'Holiday weekends get extremely crowded at tourist spots: go on weekdays if you can.' },
    { es: 'Nunca digas tu dirección en español a un taxista: muéstrasela escrita en chino.', en: 'Never say your address in Spanish to a driver: show it written in Chinese.' },
    { es: 'Saluda y sonríe: aunque no haya idioma en común, la gente suele ayudar con traductores en el celular.', en: 'Greet and smile: even with no common language, people often help using translation apps.' }
  ]
};

// Sección "Playas y montañas"
const IS = {
  what: [
    { es: 'Shenzhen no es solo rascacielos: al oriente están las playas de Yantian y la península de Dapeng, y en medio la montaña Wutong.', en: 'Shenzhen isn\'t just skyscrapers: to the east lie the beaches of Yantian and the Dapeng peninsula, with Wutong Mountain in between.' },
    { es: 'Dameisha y Xiaomeisha son las playas urbanas; Xichong y Dongchong, en Dapeng, son más limpias y salvajes.', en: 'Dameisha and Xiaomeisha are the city beaches; Xichong and Dongchong, in Dapeng, are cleaner and wilder.' },
    { es: 'Hong Kong queda al otro lado de la frontera: se cruza por tierra en Futian, Luohu o Shenzhen Bay, o en tren rápido desde Futian.', en: 'Hong Kong is just across the border: cross on foot at Futian, Luohu or Shenzhen Bay, or by high-speed train from Futian.' }
  ],
  doit: [
    [{ es: 'Playa Dameisha', en: 'Dameisha Beach' }, { es: 'Arena y mar a una hora del centro.', en: 'Sand and sea an hour from downtown.' }, 'dameisha'],
    [{ es: 'Península de Dapeng', en: 'Dapeng peninsula' }, { es: 'Playas limpias y la fortaleza antigua.', en: 'Clean beaches and the old fortress.' }, 'dapeng'],
    [{ es: 'Montaña Wutong', en: 'Wutong Mountain' }, { es: 'La caminata más alta de la ciudad.', en: 'The city\'s highest hike.' }, 'wutong'],
    [{ es: 'Hong Kong en un día', en: 'Hong Kong in a day' }, { es: 'Tren rápido desde Futian a West Kowloon.', en: 'High-speed train from Futian to West Kowloon.' }, 'hk']
  ],
  tips: [
    { es: 'En verano el sol y la humedad son fuertes: agua, bloqueador y gorra. Evita el mediodía.', en: 'Summer sun and humidity are intense: water, sunscreen and a cap. Avoid midday.' },
    { es: 'Respeta las banderas y los avisos de las playas: con tifón o mar picado cierran el acceso.', en: 'Follow beach flags and notices: during typhoons or rough seas access is closed.' },
    { es: 'En festivos algunas playas piden reserva previa gratuita por mini programa de WeChat: revisa antes de ir.', en: 'On holidays some beaches require a free advance booking via a WeChat mini-program: check before going.' },
    { es: 'Para ir a Hong Kong necesitas pasaporte y, como sales de China continental, una visa china que permita volver a entrar si piensas regresar.', en: 'To visit Hong Kong you need your passport and, since you leave mainland China, a Chinese visa that allows re-entry if you plan to come back.' },
    { es: 'Revisa si tu pasaporte entra sin visa a Hong Kong en immd.gov.hk: las reglas son distintas a las de China continental.', en: 'Check at immd.gov.hk whether your passport enters Hong Kong visa-free: the rules differ from mainland China\'s.' },
    { es: 'Sal temprano a Dapeng: queda a más de una hora y los buses de regreso se llenan al final de la tarde.', en: 'Leave early for Dapeng: it\'s over an hour away and return buses fill up in the late afternoon.' }
  ]
};

// Sección "Tecnología y futuro"
const ML = {
  what: [
    { es: 'Shenzhen es la capital mundial del hardware: aquí nacieron o tienen su sede Huawei, Tencent, BYD y DJI, y en Huaqiangbei se consiguen piezas para fabricar casi cualquier aparato.', en: 'Shenzhen is the world\'s hardware capital: Huawei, Tencent, BYD and DJI were born or are based here, and in Huaqiangbei you can find parts to build almost any device.' },
    { es: 'Huaqiangbei reúne más de 20 mercados especializados en electrónica en un área pequeña; ahora tiene señales bilingües e intérpretes para extranjeros.', en: 'Huaqiangbei packs more than 20 specialised electronics markets into a small area; it now has bilingual signs and interpreters for foreigners.' },
    { es: 'La "economía de baja altura" está en la calle: entregas de comida con dron, shows con miles de drones y taxis sin conductor en algunas zonas.', en: 'The "low-altitude economy" is on the street: food delivery by drone, shows with thousands of drones and driverless taxis in some areas.' },
    { es: 'Muchos latinos vienen a comprar mercancía para vender en sus países. Compara, pide muestra y pon todo por escrito antes de pagar.', en: 'Many Latinos come to buy goods to sell back home. Compare, ask for a sample and get everything in writing before paying.' }
  ],
  doit: [
    [{ es: 'Recorrer Huaqiangbei', en: 'Walk Huaqiangbei' }, { es: 'Edificios enteros de celulares, piezas y gadgets.', en: 'Whole buildings of phones, parts and gadgets.' }, 'huaqiang'],
    [{ es: 'Ver un show de drones', en: 'See a drone show' }, { es: 'Miles de drones dibujando en el cielo.', en: 'Thousands of drones drawing in the sky.' }, 'drone'],
    [{ es: 'Torres de Tencent', en: 'Tencent towers' }, { es: 'La sede de WeChat, junto al Parque del Talento.', en: 'WeChat\'s headquarters, next to Talent Park.' }, 'tencent'],
    [{ es: 'Ciudad eléctrica', en: 'Electric city' }, { es: 'Buses y taxis eléctricos en toda la ciudad.', en: 'Electric buses and taxis all over the city.' }, 'byd']
  ],
  tips: [
    { es: 'En Huaqiangbei regatea con calma y compara entre varios locales: el primer precio casi nunca es el final.', en: 'In Huaqiangbei bargain calmly and compare stalls: the first price is almost never the final one.' },
    { es: 'Ojo con copias y réplicas: revisa marca, garantía y que el producto funcione antes de pagar. Muchas no pasan la aduana de tu país.', en: 'Watch out for copies and replicas: check brand, warranty and that it works before paying. Many won\'t clear customs back home.' },
    { es: 'Revisa que los celulares tengan las bandas de tu país y que el software traiga Google si lo necesitas.', en: 'Check that phones support your country\'s bands and come with Google if you need it.' },
    { es: 'Las baterías de litio y los drones tienen reglas para viajar en avión: pregunta a tu aerolínea.', en: 'Lithium batteries and drones have flight rules: ask your airline.' },
    { es: 'Para importar en grande usa un agente de carga y paga contra documentos, no por adelantado a desconocidos.', en: 'For large imports use a freight agent and pay against documents, not up front to strangers.' },
    { es: 'Los mercados abren temprano y muchos locales cierran hacia las 6 de la tarde.', en: 'Markets open early and many stalls close around 6 pm.' }
  ]
};

// Videos reales de YouTube (revisados el 29 nov 2026). El robot agrega más en data/videos.json
const VIDEO_LIB = [
  { id: 'juktW8T6B1Q', k: 'centro', t: { es: 'Shenzhen: donde el futuro toma forma (video oficial APEC 2026)', en: 'Shenzhen: Where the Future Takes Shape (official APEC 2026 film)' } },
  { id: 'P7W20hdgWXY', k: 'centro', t: { es: 'Cuatro días en la ciudad más futurista de China', en: 'Four days in China\'s most futuristic city' } },
  { id: 'mtCCg8Tp9RQ', k: 'vida', t: { es: 'Shenzhen, la ciudad que da forma al futuro (en español)', en: 'Shenzhen, the city shaping the future (Spanish)' } },
  { id: '1mZLZ9Z2DyY', k: 'vida', t: { es: 'Por qué Shenzhen es el corazón de la innovación (en español)', en: 'Why Shenzhen is the heart of innovation (Spanish)' } },
  { id: 'VItBlmlWE4U', k: 'ronda', t: { es: 'La ciudad del futuro de China: ¿utopía o distopía?', en: 'China\'s city of the future: utopia or dystopia?' } },
  { id: 'taZJblMAuko', k: 'ronda', t: { es: 'La república popular del futuro (Bloomberg)', en: 'The People\'s Republic of the Future (Bloomberg)' } },
  { id: 'leFuF-zoVzA', k: 'ronda', t: { es: 'Armar un iPhone con piezas de Huaqiangbei', en: 'Building an iPhone from Huaqiangbei parts' } }
];

/* ---------- Secciones (vistas) ---------- */
const SECTIONS = [
  { id: 'papers', ph: 'border', badge: { es: 'Plazo', en: 'Deadline' }, t: { es: 'Visa y permisos', en: 'Visas & permits' }, s: { es: '30 días sin visa, tránsito 240 h, visa de trabajo', en: '30-day visa-free, 240 h transit, work visa' } },
  { id: 'work', ph: 'futian', t: { es: 'Trabajo y salario', en: 'Work & wages' }, s: { es: 'Mínimo 2026: ¥2.700 y calculadora', en: '2026 minimum: ¥2,700 & calculator' } },
  { id: 'ronda', ph: 'huaqiang', badge: { es: 'Futuro', en: 'Future' }, t: { es: 'Tecnología y futuro', en: 'Tech & the future' }, s: { es: 'Huaqiangbei, drones, robotaxis', en: 'Huaqiangbei, drones, robotaxis' } },
  { id: 'feria', ph: 'lights', badge: { es: 'Agenda', en: 'Events' }, t: { es: 'Fiestas y eventos', en: 'Festivals & events' }, s: { es: 'Maratón, luces, Año Nuevo Chino', en: 'Marathon, lights, Chinese New Year' } },
  { id: 'centro', ph: 'pingan', badge: { es: 'Ciudad', en: 'City' }, t: { es: 'Futian y Nanshan', en: 'Futian & Nanshan' }, s: { es: 'Rascacielos, bahía y show de luces', en: 'Skyscrapers, bay and light show' } },
  { id: 'costa', ph: 'dameisha', badge: { es: 'Paseo', en: 'Day trip' }, t: { es: 'Playas, montañas y Hong Kong', en: 'Beaches, mountains & Hong Kong' }, s: { es: 'Dameisha, Dapeng, Wutong', en: 'Dameisha, Dapeng, Wutong' } },
  { id: 'places', ph: 'window', t: { es: 'Lugares', en: 'Places' }, s: { es: 'Qué conocer, gratis y de pago', en: 'What to see, free and paid' } },
  { id: 'move', ph: 'metro', t: { es: 'Transporte', en: 'Getting around' }, s: { es: 'Metro, DiDi, tren a Hong Kong', en: 'Metro, DiDi, train to Hong Kong' } },
  { id: 'money', ph: 'phone', t: { es: 'Pagos y yuan', en: 'Payments & yuan' }, s: { es: 'Alipay, WeChat y cambio en vivo', en: 'Alipay, WeChat & live rates' } },
  { id: 'health', ph: 'hospital', t: { es: 'Salud', en: 'Health' }, s: { es: 'Hospitales con inglés, 120', en: 'English-speaking hospitals, 120' } },
  { id: 'talk', ph: 'signs', t: { es: 'Hablar mandarín', en: 'Speak Mandarin' }, s: { es: 'Frases con voz, cantonés e inglés', en: 'Phrases with audio, Cantonese, English' } },
  { id: 'life', ph: 'village', t: { es: 'Vivir aquí', en: 'Living here' }, s: { es: 'Vivienda, comida, costumbres', en: 'Housing, food, customs' } },
  { id: 'weather', ph: 'rain', t: { es: 'Clima y festivos', en: 'Weather & holidays' }, s: { es: 'Pronóstico y festivos 2027', en: 'Forecast & 2027 holidays' } },
  { id: 'first', ph: 'airport', t: { es: 'Primeros días', en: 'First days' }, s: { es: 'Lista paso a paso', en: 'Step-by-step list' } },
  { id: 'map', ph: 'shenzhen', t: { es: 'Mapa', en: 'Map' }, s: { es: 'Lugares, hospitales, fronteras', en: 'Places, hospitals, borders' } },
  { id: 'media', ph: 'bay', t: { es: 'Fotos y videos', en: 'Photos & videos' }, s: { es: 'Conoce la ciudad antes de ir', en: 'See the city before you go' } }
];
const WIDE = ['papers', 'ronda', 'centro', 'costa', 'media'];

function head(id, title, sub) {
  return `<button class="back" onclick="go('home')">${L(T.back)}</button>
  <div class="sec-head" style="margin-top:0"><div><h2>${title}</h2>${sub ? `<p>${sub}</p>` : ''}</div></div>`;
}
const linkBtn = (href, txt, cls = '') => `<a class="btn ${cls}" href="${href}" target="_blank" rel="noopener">${txt}</a>`;

const V = {};

V.home = () => `
  <div class="hero" id="hero">
    <div class="hud"></div>
    <div class="dots" id="hero-dots"></div>
    <span class="cap" id="hero-cap"></span>
    <div class="in">
      <span class="kicker">${L({ es: 'Recién llegado a Shenzhen · 深圳', en: 'Just arrived in Shenzhen · 深圳' })}</span>
      <h1>${L({ es: 'Bienvenido a la <em>ciudad del futuro</em>', en: 'Welcome to the <em>city of the future</em>' })}</h1>
      <p>${L({ es: 'Visa, trabajo, metro, pagos con el celular, salud, mandarín con voz, Huaqiangbei, drones, playas y Hong Kong, en un solo lugar y en tu idioma.', en: 'Visas, work, metro, mobile payments, health, Mandarin with audio, Huaqiangbei, drones, beaches and Hong Kong, all in one place and in your language.' })}</p>
    </div>
  </div>
  <div id="alert"></div>
  <div class="live">
    <div class="lc dark"><div class="lab">${L({ es: 'Clima ahora', en: 'Weather now' })}</div><div class="big" id="wx-now"><span class="spin"></span></div><div class="sub" id="wx-sub"></div></div>
    <div class="lc sea"><div class="lab">${L({ es: 'Hora en Shenzhen', en: 'Time in Shenzhen' })}</div><div class="big" id="clk-sz">--:--</div><div class="sub" id="clk-co"></div></div>
    <div class="lc c3"><div class="lab">${L({ es: '1 dólar hoy', en: '1 US dollar today' })}</div><div class="big" id="fx-usd"><span class="spin"></span></div><div class="sub muted" id="fx-sub"></div></div>
  </div>
  <div id="fiesta-strip"></div>
  <div class="card mt2" id="news-card">
    <div class="row" style="justify-content:space-between"><h3>${L({ es: 'Hoy en Shenzhen', en: 'Today in Shenzhen' })}</h3><button class="btn sm red" onclick="loadNews(true)">${L({ es: 'Actualizar', en: 'Refresh' })}</button></div>
    <p class="small muted" id="news-meta"></p>
    <div class="status-list mt" id="news-list"><div class="sl"><span class="spin"></span></div></div>
  </div>
  <div class="sec-head"><div><h2>${L({ es: 'Video del día', en: 'Video of the day' })}</h2></div></div>
  <div class="vids">${vidCard(videoOfDay())}</div>
  <div class="ptiles">
    ${SECTIONS.map(s => `<button class="pt ${s.badge ? 'hot' : ''} ${WIDE.includes(s.id) ? 'wide' : ''}" ${s.badge ? `data-badge="${esc(L(s.badge))}"` : ''} ${photo(s.ph)} onclick="go('${s.id}')"><b>${L(s.t)}</b><small>${L(s.s)}</small></button>`).join('')}
  </div>
  <div class="card mt2 reveal">
    <h3>${L({ es: 'Mi dirección en Shenzhen', en: 'My address in Shenzhen' })}</h3>
    <p class="small muted">${L({ es: 'Guárdala en chino (pídesela a tu casero o empresa). Si te pierdes, se la muestras al taxista o a cualquier persona. Solo queda en tu celular.', en: 'Save it in Chinese (ask your landlord or employer). If you get lost, show it to a driver or anyone. It stays on your phone only.' })}</p>
    <label class="f">${L({ es: 'Dirección en chino', en: 'Address in Chinese' })}</label>
    <input id="my-addr-zh" placeholder="${L({ es: 'Ej: 南山区科技园…', en: 'E.g. 南山区科技园…' })}" value="${esc(store.get('addrzh', ''))}">
    <label class="f">${L({ es: 'Dirección en letras latinas (opcional)', en: 'Address in Latin letters (optional)' })}</label>
    <div class="row"><input id="my-addr" placeholder="${L({ es: 'Ej: Keji Yuan, Nanshan', en: 'E.g. Keji Yuan, Nanshan' })}" value="${esc(store.get('addr', ''))}"><button class="btn red" onclick="saveAddr()">${L({ es: 'Guardar', en: 'Save' })}</button></div>
    <div class="btns"><button class="btn sm" onclick="routeHome()">${L({ es: 'Llévame a casa', en: 'Take me home' })}</button><button class="btn sm ghost" onclick="openShow()">${L({ es: 'Mostrar al taxista', en: 'Show the driver' })}</button></div>
  </div>`;

V.feria = () => `
  ${head('feria', L({ es: 'Fiestas y eventos', en: 'Festivals & events' }), L({ es: 'Lo que viene en Shenzhen: el maratón, los shows de luces y drones, la Navidad en los centros comerciales y el Año Nuevo Chino 2027.', en: 'What\'s coming up in Shenzhen: the marathon, light and drone shows, Christmas in the malls and Chinese New Year 2027.' }))}
  <div class="hero" style="min-height:250px" ${photo('lights')}><div class="hud"></div><div class="in"><span class="kicker">${L({ es: 'Agenda de la ciudad', en: 'City calendar' })}</span><h1>${L({ es: 'Luces, drones y <em>Año Nuevo</em>', en: 'Lights, drones and <em>New Year</em>' })}</h1><p id="fiesta-next"></p></div></div>
  <div class="status-list" id="fiesta-list"></div>
  <div class="card mt2 reveal">
    <h3>${L({ es: 'El Año Nuevo Chino 2027', en: 'Chinese New Year 2027' })}</h3>
    <ul class="small">
      <li>${L({ es: 'El año nuevo lunar cae el sábado 6 de febrero de 2027 (Año de la Cabra). El festivo oficial va del 5 al 13 de febrero: 9 días.', en: 'Lunar New Year falls on Saturday 6 February 2027 (Year of the Goat). The official holiday runs 5–13 February: 9 days.' })}</li>
      <li>${L({ es: 'Muchos trabajadores vuelven a sus provincias: hay tiquetes de tren agotados, tiendas cerradas y una ciudad más tranquila. Compra tus tiquetes con tiempo.', en: 'Many workers go back to their home provinces: train tickets sell out, shops close and the city goes quiet. Buy tickets early.' })}</li>
      <li>${L({ es: 'Antes del año nuevo hay mercados de flores en todos los distritos, y el día 15 se celebra el Festival de los Faroles (20 de febrero).', en: 'Before New Year there are flower markets in every district, and on day 15 comes the Lantern Festival (20 February).' })}</li>
      <li>${L({ es: 'En China se trabajan algunos fines de semana para compensar los festivos: el domingo 31 de enero y el domingo 14 de febrero de 2027 son laborales.', en: 'China works some weekends to make up for holidays: Sunday 31 January and Sunday 14 February 2027 are working days.' })}</li>
    </ul>
  </div>
  <div class="sec-head"><div><h2>${L({ es: 'Lo que vas a ver', en: 'What you\'ll see' })}</h2><p>${L({ es: 'Desliza para ver más.', en: 'Swipe for more.' })}</p></div></div>
  <div class="rail">
    <article class="place"><div class="ph" ${photo('drone')}></div><div class="bd"><h3>${L({ es: 'Shows de drones', en: 'Drone shows' })}</h3><p>${L({ es: 'Shenzhen ha hecho shows con más de 10.000 drones a la vez, sobre todo en el Parque del Talento y el Centro Cívico.', en: 'Shenzhen has staged shows with over 10,000 drones at once, mostly at Talent Park and the Civic Center.' })}</p></div></article>
    <article class="place"><div class="ph" ${photo('civic')}></div><div class="bd"><h3>${L({ es: 'Show de luces de Futian', en: 'Futian light show' })}</h3><p>${L({ es: 'Los rascacielos bailan con luces frente al Centro Cívico, normalmente viernes y sábados.', en: 'Skyscrapers dance with lights facing the Civic Center, usually Fridays and Saturdays.' })}</p></div></article>
    <article class="place"><div class="ph" ${photo('flower')}></div><div class="bd"><h3>${L({ es: 'Mercados de flores', en: 'Flower markets' })}</h3><p>${L({ es: 'Mandarinos, orquídeas y flores de durazno para la buena suerte del año nuevo.', en: 'Kumquat trees, orchids and peach blossoms for New Year luck.' })}</p></div></article>
    <article class="place"><div class="ph" ${photo('lantern')}></div><div class="bd"><h3>${L({ es: 'Festival de los Faroles', en: 'Lantern Festival' })}</h3><p>${L({ es: 'Faroles rojos, adivinanzas y bolitas dulces de arroz (tangyuan) para cerrar el año nuevo.', en: 'Red lanterns, riddles and sweet rice balls (tangyuan) to close New Year.' })}</p></div></article>
    <article class="place"><div class="ph" ${photo('marathon')}></div><div class="bd"><h3>${L({ es: 'Maratón de Shenzhen', en: 'Shenzhen Marathon' })}</h3><p>${L({ es: 'Unos 30.000 corredores de la montaña al mar. Hay cierres de vías ese día.', en: 'Around 30,000 runners from the mountains to the sea. Roads close that day.' })}</p></div></article>
  </div>
  <div class="card mt2 reveal"><h3>${L({ es: 'Consejos para gozarlo', en: 'Tips to enjoy it' })}</h3><ul class="small">
    <li>${L({ es: 'Para los shows de luces y drones llega con anticipación: se llenan y el metro cercano se congestiona al final.', en: 'For light and drone shows arrive early: they fill up and nearby metro stations get crowded afterwards.' })}</li>
    <li>${L({ es: 'Los drones no están todas las semanas: sigue las cuentas oficiales de la ciudad para saber cuándo hay show.', en: 'Drone shows aren\'t weekly: follow the city\'s official accounts to know when there\'s one.' })}</li>
    <li>${L({ es: 'En Año Nuevo Chino muchos restaurantes cierran varios días: haz mercado antes.', en: 'At Chinese New Year many restaurants close for several days: stock up beforehand.' })}</li>
    <li>${L({ es: 'Si te invitan a una casa en Año Nuevo, lleva fruta o un regalo y entrégalo con las dos manos.', en: 'If invited to a home at New Year, bring fruit or a gift and hand it over with both hands.' })}</li>
  </ul></div>
  <p class="small muted mt">${L({ es: 'Revisado el 29 de noviembre de 2026 (hora Colombia). Festivos: aviso del Consejo de Estado del 5 de noviembre de 2026. La fecha del maratón es provisional: confírmala antes.', en: 'Checked on 29 November 2026 (Colombia time). Holidays: State Council notice of 5 November 2026. The marathon date is provisional: confirm it first.' })}</p>
  <div class="btns">${linkBtn('https://www.eyeshenzhen.com/', 'EyeShenzhen', 'sm red')}${linkBtn('https://www.sz.gov.cn/en_szgov/', L({ es: 'Gobierno de Shenzhen', en: 'Shenzhen Government' }), 'sm')}<a class="btn sm ghost" href="https://www.youtube.com/results?search_query=${encodeURIComponent('Shenzhen drone show')}" target="_blank" rel="noopener">${L({ es: 'Videos', en: 'Videos' })}</a></div>`;

function fiestaWhen(f) { return f[3] ? L(f[3]) : `<span style="text-transform:capitalize">${dateLabel(f[0])}</span>`; }
function fiestaRows() {
  const today = todayISO();
  return FIESTAS.map(f => {
    const dt = daysTo(f[0]);
    const pill = f[3] && dt > 0 ? `<span class="pill">${L({ es: 'Por confirmar', en: 'TBC' })}</span>` : f[0] === today ? `<span class="pill free">${L({ es: 'Hoy', en: 'Today' })}</span>` : dt > 0 ? `<span class="pill">${L({ es: 'En ' + dt + ' d', en: 'In ' + dt + ' d' })}</span>` : `<span class="pill paid">${L({ es: 'Ya pasó', en: 'Done' })}</span>`;
    return `<div class="sl" style="${dt < 0 ? 'opacity:.55' : ''}"><div><b>${L(f[1])}</b><small>${fiestaWhen(f)} · ${L(f[2])}</small></div>${pill}</div>`;
  }).join('');
}
function nextFiesta() { const today = todayISO(); return FIESTAS.find(f => f[0] >= today) || null; }
function fiestaIn(f) { const d = daysTo(f[0]); return f[3] ? L(f[3]) : d === 0 ? L({ es: 'hoy', en: 'today' }) : L({ es: 'en ' + d + ' días', en: 'in ' + d + ' days' }); }
function renderFiestas() {
  const box = $('#fiesta-list'); if (box) box.innerHTML = fiestaRows();
  const nf = nextFiesta();
  const p = $('#fiesta-next'); if (p) p.textContent = nf ? L({ es: 'Lo que sigue: ', en: 'Up next: ' }) + L(nf[1]) + ' (' + fiestaIn(nf) + ')' : '';
  const s = $('#fiesta-strip');
  if (s) s.innerHTML = nf ? `<div class="card dark mt2" style="cursor:pointer" onclick="go('feria')"><div class="small" style="opacity:.8;font-family:var(--fh);font-size:.66rem;letter-spacing:1.5px;text-transform:uppercase">${L({ es: 'Agenda de Shenzhen', en: 'Shenzhen calendar' })}</div><b style="font-family:var(--fh);font-size:1.05rem;text-transform:uppercase;display:block;margin-top:4px">${L(nf[1])}</b><div class="small" style="opacity:.85">${fiestaWhen(nf)}${nf[3] ? '' : ' · ' + fiestaIn(nf)}</div></div>` : '';
}

V.places = () => {
  const cats = [['city', { es: 'En la ciudad', en: 'In the city' }], ['nature', { es: 'Playas, montañas y Hong Kong', en: 'Beaches, mountains & Hong Kong' }]];
  const extra = { huaqiang: ['ronda', { es: 'Ver tecnología', en: 'See tech' }], talent: ['ronda', { es: 'Ver tecnología', en: 'See tech' }], pingan: ['centro', { es: 'Ver ciudad', en: 'See city' }], civic: ['centro', { es: 'Ver ciudad', en: 'See city' }], bay: ['centro', { es: 'Ver ciudad', en: 'See city' }], dameisha: ['costa', { es: 'Ver sección', en: 'See section' }], xichong: ['costa', { es: 'Ver sección', en: 'See section' }], wutong: ['costa', { es: 'Ver sección', en: 'See section' }], hk: ['costa', { es: 'Ver sección', en: 'See section' }] };
  return `${head('places', L({ es: 'Lugares para conocer', en: 'Places to see' }), L({ es: 'Desliza para ver más. "Cómo llegar" abre Google Maps; "Amap" abre el mapa que más se usa en China.', en: 'Swipe for more. "Directions" opens Google Maps; "Amap" opens the map most used in China.' }))}
  ${cats.map(c => `<h3 class="mt2">${L(c[1])}</h3><div class="rail mt">${PLACES.filter(p => p.cat === c[0]).map(p => `
    <article class="place"><div class="ph" ${photo(p.id)}><span class="pill ${p.free ? 'free' : 'paid'}">${p.free ? L({ es: 'Gratis', en: 'Free' }) : L({ es: 'Con costo', en: 'Paid' })}</span></div>
      <div class="bd"><h3>${L(p.n)} <span style="color:var(--mag);font-family:sans-serif">${p.zh}</span></h3><p>${L(p.d)}</p>
      <div class="btns"><a class="btn sm red" href="https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(p.q || p.lat + ',' + p.lon)}" target="_blank" rel="noopener">${L({ es: 'Cómo llegar', en: 'Directions' })}</a><a class="btn sm" href="${amap(p.zh)}" target="_blank" rel="noopener">Amap</a><button class="btn sm ghost" onclick="showOnMap('${p.id}')">${L({ es: 'En el mapa', en: 'On map' })}</button>${extra[p.id] ? `<button class="btn sm ghost" onclick="go('${extra[p.id][0]}')">${L(extra[p.id][1])}</button>` : ''}</div></div></article>`).join('')}</div>`).join('')}`;
};

V.papers = () => `
  ${head('papers', L({ es: 'Visa y permisos', en: 'Visas & permits' }), L({ es: 'Entrar, quedarte y trabajar de forma legal en China. Las reglas cambian según tu pasaporte.', en: 'Entering, staying and working legally in China. The rules depend on your passport.' }))}
  <div id="alert2"></div>
  <div class="card mt2 reveal">
    <h3>${L({ es: '¿Necesitas visa? Según tu pasaporte', en: 'Do you need a visa? By passport' })}</h3>
    <div class="status-list mt">
      <div class="sl"><div><b>${L({ es: 'Brasil, Argentina, Chile, Perú y Uruguay', en: 'Brazil, Argentina, Chile, Peru and Uruguay' })}</b><small>${L({ es: '<b>30 días sin visa</b> por entrada para turismo, negocios, visitas familiares, intercambio o tránsito. Rige hasta las 24:00 del <b>31 de diciembre de 2026</b> (hora de Beijing). A 29 de noviembre no se ha anunciado si sigue en 2027.', en: '<b>30 days visa-free</b> per entry for tourism, business, family visits, exchanges or transit. In force until 24:00 on <b>31 December 2026</b> (Beijing time). As of 29 November no 2027 extension has been announced.' })}</small></div><span class="pill free">${L({ es: 'Sin visa', en: 'Visa-free' })}</span></div>
      <div class="sl"><div><b>${L({ es: 'México', en: 'Mexico' })}</b><small>${L({ es: 'Necesita visa para visitar, pero puede usar el <b>tránsito sin visa de 240 horas</b> (10 días) si va de paso a un tercer país o región con tiquete confirmado. Hong Kong y Macao cuentan como tercera región.', en: 'Needs a visa to visit, but can use the <b>240-hour (10-day) visa-free transit</b> when passing through to a third country or region with a confirmed ticket. Hong Kong and Macao count as a third region.' })}</small></div><span class="pill">240 h</span></div>
      <div class="sl"><div><b>${L({ es: 'Colombia, Venezuela, Ecuador, Bolivia, Centroamérica y el Caribe', en: 'Colombia, Venezuela, Ecuador, Bolivia, Central America & the Caribbean' })}</b><small>${L({ es: 'Necesitan <b>visa antes de viajar</b>. Para turismo es la visa L; se pide en la embajada o el centro de visas de China en tu país, con tiempo.', en: 'Need a <b>visa before travelling</b>. For tourism it\'s the L visa; apply at China\'s embassy or visa centre in your country, well in advance.' })}</small></div><span class="pill paid">${L({ es: 'Con visa', en: 'Visa' })}</span></div>
    </div>
    <div class="note mt">${L({ es: 'Sin visa o en tránsito <b>no puedes trabajar ni estudiar</b>. Para eso necesitas la visa correspondiente antes de entrar.', en: 'Visa-free or in transit you <b>cannot work or study</b>. For that you need the right visa before entering.' })}</div>
    <div class="btns">${linkBtn('https://en.nia.gov.cn/', L({ es: 'Inmigración de China (NIA)', en: 'China Immigration (NIA)' }), 'red')}${linkBtn('https://www.visaforchina.cn/', L({ es: 'Centros de visa de China', en: 'China visa centres' }))}</div>
  </div>
  <div class="card mt2 reveal">
    <h3>${L({ es: 'El tránsito sin visa de 240 horas', en: 'The 240-hour visa-free transit' })}</h3>
    <ul class="small">
      <li>${L({ es: 'Aplica a ciudadanos de 57 países, entre ellos México, Brasil, Argentina, Chile, Estados Unidos y Canadá.', en: 'It covers citizens of 57 countries, including Mexico, Brazil, Argentina, Chile, the United States and Canada.' })}</li>
      <li>${L({ es: 'Entras por uno de los 65 puertos autorizados y te quedas hasta 10 días dentro de las zonas permitidas, en 24 provincias.', en: 'You enter through one of the 65 authorised ports and stay up to 10 days within the permitted areas, in 24 provinces.' })}</li>
      <li>${L({ es: 'Necesitas pasaporte vigente y tiquete confirmado hacia un <b>tercer</b> país o región: por ejemplo Ciudad de México → Shenzhen → Hong Kong. Ida y vuelta al mismo país no vale.', en: 'You need a valid passport and a confirmed ticket to a <b>third</b> country or region: e.g. Mexico City → Shenzhen → Hong Kong. A round trip to the same country doesn\'t count.' })}</li>
      <li>${L({ es: 'Avísale a la aerolínea al hacer el check-in y al oficial de inmigración al llegar.', en: 'Tell the airline at check-in and the immigration officer on arrival.' })}</li>
    </ul>
  </div>
  <div class="card mt2 reveal">
    <h3>${L({ es: 'Si vas a trabajar o vivir aquí', en: 'If you\'ll work or live here' })}</h3>
    <ol class="small mt">
      <li>${L({ es: 'Tu empresa en China tramita el <b>permiso de trabajo para extranjeros</b>. Normalmente piden título universitario apostillado, experiencia y antecedentes penales apostillados.', en: 'Your employer in China applies for the <b>foreigner work permit</b>. They usually ask for an apostilled degree, work experience and an apostilled police record.' })}</li>
      <li>${L({ es: 'Con la notificación del permiso pides la <b>visa Z</b> (trabajo) en la embajada o el centro de visas de China en tu país.', en: 'With the permit notice you apply for the <b>Z visa</b> (work) at China\'s embassy or visa centre in your country.' })}</li>
      <li>${L({ es: 'Al llegar te registras en la policía en 24 horas, haces el chequeo médico y, dentro de los 30 días, pides el <b>permiso de residencia</b> en la Oficina de Entrada y Salida.', en: 'On arrival you register with the police within 24 hours, do the medical check and, within 30 days, apply for the <b>residence permit</b> at the Exit-Entry office.' })}</li>
      <li>${L({ es: 'Para estudiar es la <b>visa X</b>, y para reunirte con familia la <b>visa Q</b> o <b>S</b>. La universidad o tu familiar te ayudan con los papeles.', en: 'To study it\'s the <b>X visa</b>, and to join family the <b>Q</b> or <b>S visa</b>. The university or your relative helps with the paperwork.' })}</li>
    </ol>
    <div class="note red mt">${L({ es: 'Trabajar sin permiso o pasarte de los días permitidos tiene multas fuertes, detención y deportación, y te pueden negar visas después. No uses tramitadores que prometen "arreglar" papeles.', en: 'Working without a permit or overstaying brings heavy fines, detention and deportation, and future visas may be denied. Don\'t use fixers who promise to "sort out" papers.' })}</div>
  </div>
  <div class="grid g2 stack mt2">
    <div class="card reveal">
      <h3>${L({ es: 'Hong Kong y Macao', en: 'Hong Kong & Macao' })}</h3>
      <ul class="small">
        <li>${L({ es: 'Tienen su propia frontera y sus propias reglas de visa. Salir a Hong Kong cuenta como salir de China continental.', en: 'They have their own border and visa rules. Going to Hong Kong counts as leaving mainland China.' })}</li>
        <li>${L({ es: 'Si quieres volver a Shenzhen, revisa que tu visa china permita otra entrada o que tu pasaporte entre sin visa.', en: 'If you want to come back to Shenzhen, check that your Chinese visa allows another entry or that your passport is visa-free.' })}</li>
      </ul>
      <div class="btns">${linkBtn('https://www.immd.gov.hk/eng/services/visas/visit-transit/visit-visa-entry-permit.html', L({ es: 'Visas de Hong Kong', en: 'Hong Kong visas' }), 'sm')}</div>
    </div>
    <div class="card reveal">
      <h3>${L({ es: 'Licencia de conducción', en: 'Driving licence' })}</h3>
      <ul class="small">
        <li>${L({ es: 'China no acepta la licencia de tu país ni el permiso internacional para manejar. Como turista, usa metro, DiDi y taxi.', en: 'China doesn\'t accept your home licence or the international driving permit. As a tourist, use the metro, DiDi and taxis.' })}</li>
        <li>${L({ es: 'Si vives aquí con permiso de residencia, puedes sacar licencia china presentando el examen teórico (hay versión en otros idiomas). Pregunta en la oficina de tránsito.', en: 'If you live here with a residence permit, you can get a Chinese licence by taking the theory test (available in other languages). Ask at the traffic office.' })}</li>
      </ul>
    </div>
  </div>
  <div class="sec-head"><div><h2>${L({ es: 'Oficinas y consulados', en: 'Offices & consulates' })}</h2></div></div>
  <div class="status-list">${OFFICES.map(o => `<div class="sl reveal"><div><b>${L(o.n)}</b><small>${esc(o.a)} · ${L(o.h)}</small><small><a href="${gmaps(o.a)}" target="_blank" rel="noopener">${L({ es: 'Ver en el mapa', en: 'See on map' })}</a></small></div>${o.telS ? `<a class="call ink" href="tel:${o.tel}">${L({ es: 'Llamar', en: 'Call' })}</a>` : ''}</div>`).join('')}</div>
  <p class="small muted mt">${L({ es: 'Revisado el 29 de noviembre de 2026 (hora Colombia). Fuentes: Ministerio de Relaciones Exteriores de China, Administración Nacional de Inmigración (NIA), Cancillería de Colombia y SRE de México. Si tu país tiene consulado en Cantón, búscalo en la web de tu cancillería.', en: 'Checked on 29 November 2026 (Colombia time). Sources: China\'s Foreign Ministry, National Immigration Administration (NIA), Colombia\'s Foreign Ministry and Mexico\'s SRE. If your country has a consulate in Guangzhou, find it on your foreign ministry\'s site.' })}</p>`;

V.work = () => `
  ${head('work', L({ es: 'Trabajo y salario', en: 'Work & wages' }), L({ es: 'Salario mínimo de Shenzhen desde el 1 de septiembre de 2026: ¥2.700 al mes (antes ¥2.520). Medio tiempo: ¥25,4 por hora. Jornada legal: 8 horas al día y 40 a la semana.', en: 'Shenzhen minimum wage since 1 September 2026: ¥2,700 a month (was ¥2,520). Part-time: ¥25.4 an hour. Legal hours: 8 a day and 40 a week.' }))}
  <div class="live" style="margin-top:0">
    <div class="lc dark"><div class="lab">${L({ es: 'Salario mínimo', en: 'Minimum wage' })}</div><div class="big">${cny(WAGE.month)}</div><div class="sub" id="wage-conv">${L({ es: 'Mensual, tiempo completo', en: 'Monthly, full-time' })}</div></div>
    <div class="lc sea"><div class="lab">${L({ es: 'Medio tiempo', en: 'Part-time' })}</div><div class="big">${cny(WAGE.pt, 1)}</div><div class="sub">${L({ es: 'Mínimo por hora', en: 'Minimum per hour' })}</div></div>
    <div class="lc c3"><div class="lab">${L({ es: 'Hora ordinaria', en: 'Ordinary hour' })}</div><div class="big">${cny(WAGE.hour, 2)}</div><div class="sub muted">${L({ es: 'Salario ÷ 21,75 días ÷ 8 h', en: 'Wage ÷ 21.75 days ÷ 8 h' })}</div></div>
  </div>
  <div class="card mt2 reveal">
    <h3>${L({ es: 'Horas extra según la ley china', en: 'Overtime under Chinese law' })}</h3>
    <table class="t mt"><tr><th>${L({ es: 'Concepto', en: 'Item' })}</th><th>%</th><th>${L({ es: 'Valor hora (mínimo)', en: 'Hourly (minimum)' })}</th></tr>
      ${[[{ es: 'Hora extra entre semana', en: 'Weekday overtime' }, 150], [{ es: 'Trabajo en día de descanso (si no te dan otro día libre)', en: 'Rest-day work (if no time off in lieu)' }, 200], [{ es: 'Trabajo en festivo oficial', en: 'Statutory holiday work' }, 300]].map(r => `<tr><td>${L(r[0])}</td><td class="n">${r[1]}%</td><td class="n">${cny(WAGE.hour * r[1] / 100, 2)}</td></tr>`).join('')}
    </table>
    <p class="small muted mt">${L({ es: 'Las horas extra no deberían pasar de 3 al día ni de 36 al mes. El salario mínimo no incluye horas extra, auxilios ni seguridad social.', en: 'Overtime shouldn\'t exceed 3 hours a day or 36 a month. The minimum wage excludes overtime, allowances and social insurance.' })}</p>
  </div>
  <div class="card mt2 reveal">
    <h3>${L({ es: 'Calculadora de sueldo', en: 'Pay calculator' })}</h3>
    <div class="grid g3">
      <div><label class="f">${L({ es: 'Salario base al mes (¥)', en: 'Monthly base pay (¥)' })}</label><input id="w-b" type="number" min="0" value="${WAGE.month}" oninput="calcWage()"></div>
      <div><label class="f">${L({ es: 'Horas extra entre semana al mes', en: 'Weekday overtime hours / month' })}</label><input id="w-n" type="number" min="0" max="36" value="0" oninput="calcWage()"></div>
      <div><label class="f">${L({ es: 'Horas en descanso o festivo al mes', en: 'Rest-day / holiday hours / month' })}</label><input id="w-d" type="number" min="0" max="80" value="0" oninput="calcWage()"></div>
    </div>
    <div id="w-out" class="mt"></div>
  </div>
  <div class="card mt2 reveal">
    <h3>${L({ es: 'Tus derechos y dónde hay trabajo', en: 'Your rights & where the jobs are' })}</h3>
    <ul class="small">
      <li>${L({ es: 'Con permiso de trabajo y residencia tienes contrato escrito, salario al menos mínimo, vacaciones y seguridad social (pensión, salud, accidentes).', en: 'With a work and residence permit you get a written contract, at least minimum pay, paid leave and social insurance (pension, health, accidents).' })}</li>
      <li>${L({ es: 'Muchos contratos usan un "salario de 13 meses" o bonos de Año Nuevo: pregunta antes de firmar.', en: 'Many contracts include a "13th-month salary" or New Year bonus: ask before signing.' })}</li>
      <li>${L({ es: 'Sectores donde buscan latinos: comercio y exportación hacia Latinoamérica, ventas y soporte en español de empresas tecnológicas y de autos eléctricos, enseñanza de idiomas (con visa Z y requisitos), traducción, turismo y logística.', en: 'Sectors hiring Latinos: trade and exports to Latin America, Spanish-language sales and support for tech and EV companies, language teaching (with a Z visa and requirements), translation, tourism and logistics.' })}</li>
      <li>${L({ es: 'Hablar algo de mandarín y buen inglés multiplica tus opciones. Muchas vacantes se publican en LinkedIn y en grupos de WeChat de extranjeros.', en: 'Some Mandarin and good English multiply your options. Many jobs are posted on LinkedIn and in expat WeChat groups.' })}</li>
      <li>${L({ es: 'Nunca entregues tu pasaporte a un empleador ni pagues por un puesto.', en: 'Never hand your passport to an employer or pay for a job.' })}</li>
    </ul>
  </div>`;

function featureView(id, data, o) {
  return `${head(id, L(o.title), L(o.sub))}
  <div class="hero" style="min-height:270px" ${photo(o.ph)}><div class="hud"></div><div class="in"><span class="kicker">${L(o.kicker)}</span><h1>${L(o.h1)}</h1><p>${L(o.p)}</p></div></div>
  <div class="card reveal"><h3>${L({ es: 'Qué es', en: 'What it is' })}</h3><ul class="small">${data.what.map(x => `<li>${L(x)}</li>`).join('')}</ul></div>
  ${o.extra || ''}
  <div class="sec-head"><div><h2>${L({ es: 'Qué hacer', en: 'What to do' })}</h2><p>${L({ es: 'Desliza para ver más.', en: 'Swipe for more.' })}</p></div></div>
  <div class="rail">${data.doit.map(d => `<article class="place"><div class="ph" ${photo(d[2])}></div><div class="bd"><h3>${L(d[0])}</h3><p>${L(d[1])}</p></div></article>`).join('')}</div>
  <div class="sec-head"><div><h2>${L(o.tipsT)}</h2></div></div>
  <div class="status-list">${data.tips.map((t, i) => `<div class="sl reveal"><div>${num(L(t), i)}</div></div>`).join('')}</div>
  ${vidRail(id)}
  <div class="btns mt2"><button class="btn red" onclick="showOnMap('${o.mapId}')">${L({ es: 'Ver en el mapa', en: 'See on map' })}</button><a class="btn" href="https://www.youtube.com/results?search_query=${encodeURIComponent(o.yt)}" target="_blank" rel="noopener">${L({ es: 'Más en YouTube', en: 'More on YouTube' })}</a></div>`;
}
V.centro = () => featureView('centro', GS, {
  title: { es: 'Futian y Nanshan', en: 'Futian & Nanshan' }, sub: { es: 'El corazón financiero y tecnológico de la ciudad.', en: 'The city\'s financial and tech heart.' },
  ph: 'futian', kicker: { es: 'Ciudad', en: 'City' }, h1: { es: 'Rascacielos y <em>bahía</em>', en: 'Skyscrapers and <em>bay</em>' },
  p: { es: 'De pueblo de pescadores a una de las ciudades más modernas del planeta en 45 años.', en: 'From fishing town to one of the planet\'s most modern cities in 45 years.' },
  tipsT: { es: 'Consejos de latino a latino', en: 'Tips from Latinos to Latinos' }, mapId: 'civic', yt: 'Shenzhen Futian Nanshan walk'
});
V.ronda = () => featureView('ronda', ML, {
  title: { es: 'Tecnología y futuro', en: 'Tech & the future' }, sub: { es: 'Huaqiangbei, drones, autos eléctricos y robotaxis.', en: 'Huaqiangbei, drones, electric cars and robotaxis.' },
  ph: 'huaqiang', kicker: { es: 'Silicon Valley del hardware', en: 'Silicon Valley of hardware' }, h1: { es: 'Donde se fabrica <em>el futuro</em>', en: 'Where <em>the future</em> is made' },
  p: { es: 'Aquí se diseñan y fabrican buena parte de los aparatos que usas todos los días.', en: 'Much of the gear you use every day is designed and made here.' },
  tipsT: { es: 'Consejos para comprar', en: 'Buying tips' }, mapId: 'huaqiang', yt: 'Huaqiangbei Shenzhen'
});
V.costa = () => featureView('costa', IS, {
  title: { es: 'Playas, montañas y Hong Kong', en: 'Beaches, mountains & Hong Kong' }, sub: { es: 'Los paseos de un día fuera del concreto.', en: 'Day trips away from the concrete.' },
  ph: 'xichong', kicker: { es: 'Paseo de un día', en: 'Day trip' }, h1: { es: 'Mar, selva y <em>frontera</em>', en: 'Sea, forest and <em>border</em>' },
  p: { es: 'Playas limpias, una montaña de 900 metros y Hong Kong a 15 minutos en tren.', en: 'Clean beaches, a mountain and Hong Kong 15 minutes away by train.' },
  tipsT: { es: 'Antes de ir', en: 'Before you go' }, mapId: 'dameisha', yt: 'Shenzhen beach Dapeng'
});

V.move = () => `
  ${head('move', L({ es: 'Transporte', en: 'Getting around' }), L({ es: 'Metro, buses eléctricos, DiDi, bicis compartidas, tren rápido a Hong Kong y el aeropuerto de Bao\'an.', en: 'Metro, electric buses, DiDi, shared bikes, high-speed train to Hong Kong and Bao\'an airport.' }))}
  <div class="live" style="margin-top:0">
    <div class="lc dark"><div class="lab">Metro</div><div class="big">Visa / Mastercard</div><div class="sub">${L({ es: 'Pasas tu tarjeta en el torniquete', en: 'Tap your card at the gate' })}</div></div>
    <div class="lc sea"><div class="lab">${L({ es: 'A Hong Kong', en: 'To Hong Kong' })}</div><div class="big">~15 min</div><div class="sub">${L({ es: 'Tren rápido Futian → West Kowloon', en: 'High-speed Futian → West Kowloon' })}</div></div>
    <div class="lc c3"><div class="lab">${L({ es: 'Vuelo directo', en: 'Direct flight' })}</div><div class="big">SZX ↔ MEX</div><div class="sub muted">${L({ es: 'China Southern · unas 16 horas', en: 'China Southern · about 16 hours' })}</div></div>
  </div>
  <div class="card mt2 reveal">
    <h3>${L({ es: 'El metro', en: 'The metro' })}</h3>
    <ul class="small">
      <li>${L({ es: 'Desde mediados de 2026 todos los torniquetes del metro aceptan tarjetas Visa y Mastercard extranjeras sin contacto. Tu banco puede cobrar comisión por compra internacional.', en: 'Since mid-2026 all metro gates accept contactless foreign Visa and Mastercard cards. Your bank may charge a foreign transaction fee.' })}</li>
      <li>${L({ es: 'La tarjeta <b>Shenzhen Tong</b> (深圳通) se compra en las estaciones y sirve para metro, buses y tranvía. También puedes pagar con el código QR de Alipay (botón "出行") o WeChat.', en: 'The <b>Shenzhen Tong</b> card (深圳通) is sold at stations and works on metro, buses and tram. You can also pay with the Alipay ("出行") or WeChat QR code.' })}</li>
      <li>${L({ es: 'Los avisos y las estaciones están en chino e inglés. En hora pico (8 a 9 a. m. y 6 a 7 p. m.) va muy lleno.', en: 'Signs and stations are in Chinese and English. At rush hour (8–9 am and 6–7 pm) it\'s packed.' })}</li>
    </ul>
  </div>
  <div class="grid g2 stack mt2">
    <div class="card reveal"><h3>DiDi ${L({ es: 'y taxis', en: '& taxis' })}</h3><p class="small">${L({ es: 'DiDi tiene versión en inglés y acepta tarjetas extranjeras. Los taxis son eléctricos y cobran por taxímetro. Muestra tu destino escrito en chino.', en: 'DiDi has an English version and takes foreign cards. Taxis are electric and metered. Show your destination written in Chinese.' })}</p></div>
    <div class="card reveal"><h3>${L({ es: 'Bicis compartidas', en: 'Shared bikes' })}</h3><p class="small">${L({ es: 'Meituan, Hellobike y otras se desbloquean escaneando el QR con Alipay o WeChat. Usa el carril de bici y parquéalas en las zonas marcadas.', en: 'Meituan, Hellobike and others unlock by scanning the QR with Alipay or WeChat. Use bike lanes and park in marked areas.' })}</p></div>
    <div class="card reveal"><h3>${L({ es: 'Tren de alta velocidad', en: 'High-speed rail' })}</h3><p class="small">${L({ es: 'Desde Futian y Shenzhen Norte salen trenes a Hong Kong, Cantón y todo el país. El tiquete se compra con el pasaporte en la app 12306 o en la estación.', en: 'Trains leave Futian and Shenzhen North for Hong Kong, Guangzhou and the whole country. Buy tickets with your passport on the 12306 app or at the station.' })}</p></div>
    <div class="card reveal"><h3>${L({ es: 'Pasos a Hong Kong', en: 'Border crossings to Hong Kong' })}</h3><p class="small">${L({ es: 'A pie por Futian, Luohu o Shenzhen Bay; en tren rápido desde Futian; o en ferry desde Shekou al aeropuerto de Hong Kong y a Macao. Lleva siempre el pasaporte.', en: 'On foot via Futian, Luohu or Shenzhen Bay; by high-speed train from Futian; or by ferry from Shekou to Hong Kong airport and Macao. Always carry your passport.' })}</p></div>
  </div>
  <div class="card mt2 reveal"><h3>${L({ es: '¿Cómo llego?', en: 'How do I get there?' })}</h3>
    <label class="f">${L({ es: 'Destino', en: 'Destination' })}</label>
    <div class="row"><input id="j-to" placeholder="${L({ es: 'Ej: Huaqiangbei, Shenzhen Bay Park', en: 'E.g. Huaqiangbei, Shenzhen Bay Park' })}"><button class="btn red" onclick="planTrip()">${L({ es: 'Buscar', en: 'Go' })}</button></div>
    <p class="small muted mt">${L({ es: 'Abre Google Maps con la ruta desde donde estás. En China, Amap y Apple Maps tienen las rutas de transporte más completas.', en: 'Opens Google Maps with a route from where you are. In China, Amap and Apple Maps have the most complete transit routes.' })}</p>
  </div>`;

V.health = () => `
  ${head('health', L({ es: 'Salud', en: 'Health' }), L({ es: 'Dónde ir según lo que te pase.', en: 'Where to go depending on what happens.' }))}
  <div class="sosgrid">
    <a class="sosbtn" href="tel:120"><strong>120</strong><span>${L({ es: 'Ambulancia', en: 'Ambulance' })}</span><small>${L({ es: 'Si es grave, llama ya', en: 'If serious, call now' })}</small></a>
    <a class="sosbtn ink" href="tel:110"><strong>110</strong><span>${L({ es: 'Policía', en: 'Police' })}</span><small>${L({ es: 'Atención básica en inglés', en: 'Basic English service' })}</small></a>
  </div>
  <div class="note red mt2">${L({ es: '<b>En China se paga primero:</b> en el hospital te registras con el pasaporte y pagas la consulta, los exámenes y las medicinas antes de recibirlos. Ten un seguro médico internacional y un medio de pago listo.', en: '<b>In China you pay first:</b> at the hospital you register with your passport and pay for the consultation, tests and medicines before receiving them. Have international health insurance and a way to pay ready.' })}</div>
  <div class="status-list mt2">
    <div class="sl reveal"><div><b>${L({ es: 'Hospital de la Universidad de Hong Kong-Shenzhen (HKU-SZH)', en: 'The University of Hong Kong–Shenzhen Hospital (HKU-SZH)' })}</b><small>${L({ es: 'Hospital público con Centro Médico Internacional, personal que habla inglés y convenios con aseguradoras internacionales. Cerca de la estación Shenzhen Bay Park (línea 9).', en: 'Public hospital with an International Medical Center, English-speaking staff and direct billing with international insurers. Near Shenzhen Bay Park station (line 9).' })}</small></div><a class="call" href="${gmaps('The University of Hong Kong-Shenzhen Hospital')}" target="_blank" rel="noopener">${L({ es: 'Mapa', en: 'Map' })}</a></div>
    <div class="sl reveal"><div><b>${L({ es: 'Hospital de la Universidad de Pekín en Shenzhen', en: 'Peking University Shenzhen Hospital' })}</b><small>${L({ es: '1120 Lianhua Road, Futian. Centro internacional y VIP con inglés en el 6.º piso; urgencias 24 horas.', en: '1120 Lianhua Road, Futian. International & VIP centre with English on the 6th floor; 24-hour ER.' })}</small></div><a class="call ink" href="${gmaps('Peking University Shenzhen Hospital, 1120 Lianhua Road')}" target="_blank" rel="noopener">${L({ es: 'Mapa', en: 'Map' })}</a></div>
    <div class="sl reveal"><div><b>${L({ es: 'Hospital del Pueblo de Shenzhen y Hospital Shenzhen de la Universidad Médica del Sur', en: 'Shenzhen People\'s Hospital & Shenzhen Hospital of Southern Medical University' })}</b><small>${L({ es: 'En Luohu y Bao\'an. Junto con los dos anteriores son los hospitales piloto de servicios médicos internacionales de Guangdong en Shenzhen.', en: 'In Luohu and Bao\'an. With the two above, they are Guangdong\'s pilot international-service hospitals in Shenzhen.' })}</small></div><a class="call ink" href="${gmaps('Shenzhen People\'s Hospital')}" target="_blank" rel="noopener">${L({ es: 'Mapa', en: 'Map' })}</a></div>
    <div class="sl reveal"><div><b>${L({ es: 'Hospitales Séptimo y Octavo de la Universidad Sun Yat-sen', en: 'Seventh & Eighth Affiliated Hospitals of Sun Yat-sen University' })}</b><small>${L({ es: 'Ambos tienen Centro Médico Internacional para extranjeros, el del Octavo abrió en enero de 2026.', en: 'Both have an International Medical Center for foreigners; the Eighth\'s opened in January 2026.' })}</small></div><a class="call ink" href="${gmaps('Seventh Affiliated Hospital Sun Yat-sen University Shenzhen')}" target="_blank" rel="noopener">${L({ es: 'Mapa', en: 'Map' })}</a></div>
  </div>
  <div class="card mt2 reveal">
    <h3>${L({ es: 'Cómo funciona', en: 'How it works' })}</h3>
    <ol class="small">
      <li>${L({ es: 'Para algo leve ve a una farmacia (药店, yàodiàn): hay en cada esquina y muchas abren 24 horas.', en: 'For minor things go to a pharmacy (药店, yàodiàn): there\'s one on every corner and many open 24 hours.' })}</li>
      <li>${L({ es: 'En el hospital primero sacas un turno (挂号, guàhào) en la máquina, la ventanilla o el mini programa del hospital.', en: 'At the hospital you first get a ticket (挂号, guàhào) at the machine, the counter or the hospital\'s mini-program.' })}</li>
      <li>${L({ es: 'Las áreas internacionales cuestan más que la parte pública, pero hablan inglés y facturan a seguros extranjeros.', en: 'International wings cost more than the public area, but speak English and bill foreign insurers.' })}</li>
      <li>${L({ es: 'Si trabajas con contrato, tu empresa te afilia a la seguridad social de Shenzhen, que incluye salud.', en: 'If you work under contract, your employer enrols you in Shenzhen social insurance, which includes health.' })}</li>
    </ol>
  </div>
  <div class="card mt2 reveal"><h3>${L({ es: 'Ojo con el calor y los mosquitos', en: 'Watch out for heat and mosquitoes' })}</h3><p class="small">${L({ es: 'El verano es caliente y húmedo: hidrátate y busca sombra. En temporada de lluvias hay mosquitos que pueden transmitir dengue o chikunguña: usa repelente y no dejes agua estancada.', en: 'Summer is hot and humid: drink water and find shade. In the rainy season mosquitoes can carry dengue or chikungunya: use repellent and don\'t leave standing water.' })}</p></div>`;

V.weather = () => `
  ${head('weather', L({ es: 'Clima y festivos', en: 'Weather & holidays' }), L({ es: 'Clima subtropical: inviernos suaves y secos, veranos calientes, húmedos y lluviosos. Temporada de tifones de junio a octubre.', en: 'Subtropical climate: mild dry winters, hot humid rainy summers. Typhoon season June to October.' }))}
  <div class="card dark"><div class="small" style="opacity:.8;font-family:var(--fh);font-size:.66rem;letter-spacing:1.5px;text-transform:uppercase">${L({ es: 'Pronóstico en Shenzhen', en: 'Shenzhen forecast' })}</div><div class="big" id="wx-now2" style="font-family:var(--fh);font-size:1.8rem;font-weight:800;margin-top:6px"><span class="spin"></span></div><div class="days" id="wx-days"></div></div>
  <div class="note mt2">${L({ es: 'Con alerta de tifón o lluvia en rojo se suspenden clases y muchos trabajos, y el metro puede cerrar estaciones. Sigue los avisos oficiales y no salgas.', en: 'On a red typhoon or rainstorm alert, classes and much work are suspended and the metro may close stations. Follow official notices and stay in.' })}</div>
  <div class="card mt2 reveal"><h3>${L({ es: 'Qué empacar', en: 'What to pack' })}</h3><ul class="small">
    <li>${L({ es: 'Ropa fresca la mayor parte del año y una chaqueta liviana para diciembre a febrero.', en: 'Light clothes most of the year and a light jacket for December to February.' })}</li>
    <li>${L({ es: 'Paraguas, bloqueador y repelente.', en: 'Umbrella, sunscreen and repellent.' })}</li>
    <li>${L({ es: 'Adaptador de enchufe: en China se usan tipos A, C e I a 220 voltios.', en: 'Plug adapter: China uses types A, C and I at 220 volts.' })}</li>
    <li>${L({ es: 'Documentos apostillados (títulos, antecedentes) si vas a trabajar o estudiar.', en: 'Apostilled documents (degrees, police record) if you\'ll work or study.' })}</li>
  </ul></div>
  <div class="sec-head"><div><h2>${L({ es: 'Festivos de China 2027', en: 'China public holidays 2027' })}</h2><p id="next-hol"></p></div></div>
  <div class="status-list" id="hol-list"></div>
  <p class="small muted mt">${L(MAKEUP)} ${L({ es: 'Fuente: aviso del Consejo de Estado del 5 de noviembre de 2026.', en: 'Source: State Council notice of 5 November 2026.' })}</p>`;

V.map = () => `
  ${head('map', L({ es: 'Mapa de Shenzhen', en: 'Map of Shenzhen' }), L({ es: 'Toca un punto para ver detalles y la ruta.', en: 'Tap a point for details and directions.' }))}
  <div class="chips" id="map-chips">
    ${[['all', { es: 'Todo', en: 'All' }], ['city', { es: 'Ciudad', en: 'City' }], ['nature', { es: 'Playas y paseos', en: 'Beaches & trips' }], ['help', { es: 'Salud y fronteras', en: 'Health & borders' }]].map((c, i) => `<button data-c="${c[0]}" class="${i ? '' : 'on'}" onclick="mapFilter('${c[0]}')">${L(c[1])}</button>`).join('')}
  </div>
  <div id="map"></div>
  <div class="btns"><button class="btn red sm" onclick="locateMe()">${L({ es: 'Dónde estoy', en: 'Where am I' })}</button><a class="btn sm ghost" href="${gmaps(CITY)}" target="_blank" rel="noopener">Google Maps</a><a class="btn sm ghost" href="${amap('深圳')}" target="_blank" rel="noopener">Amap</a></div>
  <p class="small muted mt">${L({ es: 'En China los mapas pueden verse corridos unos metros por el sistema de coordenadas local. Para caminar usa Amap o Apple Maps.', en: 'In China maps may look offset by a few metres due to the local coordinate system. For walking use Amap or Apple Maps.' })}</p>`;

V.media = () => `
  ${head('media', L({ es: 'Fotos y videos', en: 'Photos & videos' }), L({ es: 'Fotos reales de Wikipedia y Wikimedia Commons. Toca una para ver ese lugar en el mapa.', en: 'Real photos from Wikipedia and Wikimedia Commons. Tap one to see that place on the map.' }))}
  <div class="gal">${PLACES.map(p => `<figure ${photo(p.id)} onclick="showOnMap('${p.id}')"><figcaption>${L(p.n)}</figcaption></figure>`).join('')}
    <figure ${photo('metro')} onclick="go('move')"><figcaption>${L({ es: 'Metro de Shenzhen', en: 'Shenzhen Metro' })}</figcaption></figure>
    <figure ${photo('tencent')} onclick="go('ronda')"><figcaption>${L({ es: 'Torres de Tencent', en: 'Tencent towers' })}</figcaption></figure>
    <figure ${photo('dimsum')} onclick="go('life')"><figcaption>Dim sum</figcaption></figure>
    <figure ${photo('cantonese')} onclick="go('life')"><figcaption>${L({ es: 'Cocina cantonesa', en: 'Cantonese food' })}</figcaption></figure>
    <figure ${photo('deng')} onclick="showOnMap('lianhua')"><figcaption>${L({ es: 'Deng Xiaoping en Lianhuashan', en: 'Deng Xiaoping at Lianhuashan' })}</figcaption></figure></div>
  <div class="sec-head"><div><h2>${L({ es: 'Videos nuevos', en: 'New videos' })}</h2><p id="rv-note">${L({ es: 'El robot los busca en YouTube cada 30 minutos.', en: 'The robot looks for them on YouTube every 30 minutes.' })}</p></div></div>
  <div class="vids" id="robot-vids"></div>
  <div class="sec-head"><div><h2>${L({ es: 'Videos de Shenzhen', en: 'Shenzhen videos' })}</h2><p>${L({ es: 'Toca uno para verlo aquí mismo.', en: 'Tap one to watch it right here.' })}</p></div></div>
  <div class="vids">${VIDEO_LIB.map(vidCard).join('')}</div>
  <div class="btns mt2"><a class="btn" href="https://www.youtube.com/results?search_query=${encodeURIComponent('Shenzhen China')}" target="_blank" rel="noopener">${L({ es: 'Más en YouTube', en: 'More on YouTube' })}</a></div>`;

V.sos = () => `
  ${head('sos', 'SOS', L({ es: 'Toca un número para llamar. Los números de emergencia de Shenzhen tienen atención básica en inglés.', en: 'Tap a number to call. Shenzhen\'s emergency numbers have basic English service.' }))}
  <div class="sosgrid">${EMERG.map(e => `<a class="sosbtn ${e.cls}" href="tel:${e.n}"><strong>${e.n}</strong><span>${L(e.t)}</span><small>${L(e.s)}</small></a>`).join('')}</div>
  <div class="sec-head"><div><h2>${L({ es: 'Consulados y oficinas', en: 'Consulates & offices' })}</h2></div></div>
  <div class="status-list">${OFFICES.filter(o => o.telS).map(o => `<div class="sl"><div><b>${L(o.n)}</b><small>${esc(o.telS)}</small></div><a class="call ink" href="tel:${o.tel}">${L({ es: 'Llamar', en: 'Call' })}</a></div>`).join('')}</div>
  <div class="note mt2">${L({ es: 'Si eres de otro país, busca el consulado de tu país en Cantón (Guangzhou) o la embajada en Pekín en la web de tu cancillería y guárdalo en tus contactos.', en: 'If you\'re from another country, find your consulate in Guangzhou or embassy in Beijing on your foreign ministry\'s site and save it to your contacts.' })}</div>
  <div class="btns"><button class="btn red block" onclick="openShow()">${L({ es: 'Me perdí: mostrar mi dirección en chino', en: 'I\'m lost: show my address in Chinese' })}</button></div>`;

let talkTab = 'zh';
V.talk = () => `
  ${head('talk', L({ es: 'Hablar mandarín', en: 'Speak Mandarin' }), L({ es: 'En Shenzhen se habla mandarín (putonghua). Con estas frases, el pinyin y un traductor en el celular te defiendes. Toca "Oír" para escuchar la pronunciación.', en: 'Shenzhen speaks Mandarin (putonghua). With these phrases, pinyin and a translation app you\'ll get by. Tap "Hear" to listen.' }))}
  <div class="tabsx" id="talk-tabs">
    <button data-k="zh" onclick="setTalk('zh')">${L({ es: 'Mandarín', en: 'Mandarin' })}</button>
    <button data-k="dlg" onclick="setTalk('dlg')">${L({ es: 'Conversaciones', en: 'Dialogues' })}</button>
    <button data-k="yue" onclick="setTalk('yue')">${L({ es: 'Cantonés', en: 'Cantonese' })}</button>
    <button data-k="en" onclick="setTalk('en')">${L({ es: 'Inglés para trabajar', en: 'English for work' })}</button>
  </div>
  <div id="talk-body"></div>`;
function talkBody() {
  const q = s => JSON.stringify(s).replace(/"/g, '&quot;');
  const phr = (list, lang) => `<div class="phr">${list.map(p => `<div class="ph1"><div><div class="o"><span class="zh">${esc(p[0])}</span></div><div class="py">${esc(p[1])}</div><div class="tr">${esc(LANG === 'es' ? p[2] : p[3])}</div></div><button onclick="say(${q(p[0])},'${lang}')">${L({ es: 'Oír', en: 'Hear' })}</button></div>`).join('')}</div>`;
  if (talkTab === 'zh') return phr(MANDARIN, 'zh') + `<p class="small muted mt">${L({ es: 'Los acentos del pinyin marcan el tono: en mandarín el tono cambia el significado. Si tu celular no tiene voz en chino, instálala en los ajustes de idioma.', en: 'Pinyin accents mark the tone: in Mandarin the tone changes the meaning. If your phone lacks a Chinese voice, install it in language settings.' })}</p>`;
  if (talkTab === 'yue') return `<p class="small muted mt">${L({ es: 'El cantonés se habla en Hong Kong, Macao y entre la gente mayor de Shenzhen y Cantón. La pronunciación es aproximada.', en: 'Cantonese is spoken in Hong Kong, Macao and by older people in Shenzhen and Guangzhou. Pronunciation is approximate.' })}</p>` + phr(CANTONESE, 'yue');
  if (talkTab === 'en') return `<div class="phr">${ENG.map(p => `<div class="ph1"><div><div class="o">${esc(p[0])}</div><div class="tr">${esc(p[1])}</div><div class="say">${esc(p[2])}</div></div><button onclick="say(${q(p[0])},'en')">${L({ es: 'Oír', en: 'Hear' })}</button></div>`).join('')}</div><p class="small muted mt">${L({ es: 'En negocios en Shenzhen el inglés es el idioma puente. La pronunciación es aproximada; la sílaba en mayúscula es la fuerte.', en: 'In Shenzhen business, English is the bridge language. Pronunciation is approximate; the capitalised syllable is stressed.' })}</p>`;
  return DIALOGS.map(d => `<div class="card mt reveal in"><h3>${L(d.t)}</h3>${d.l.map(x => `<div class="dlg ${x[0]}"><span class="zh">${esc(x[1])}</span><span class="py">${esc(x[2])}</span><em>${esc(LANG === 'es' ? x[3] : x[4])}</em><button class="btn sm ghost" style="margin-top:6px;padding:4px 10px;font-size:.72rem" onclick="say(${q(x[1])},'zh')">${L({ es: 'Oír', en: 'Hear' })}</button></div>`).join('')}</div>`).join('');
}
function setTalk(k) { talkTab = k; const b = $('#talk-body'); if (b) b.innerHTML = talkBody(); $$('#talk-tabs button').forEach(x => x.classList.toggle('on', x.dataset.k === k)); }
function say(text, lang) {
  if (!('speechSynthesis' in window)) { toast(L({ es: 'Tu celular no tiene voz disponible', en: 'No voice available on this device' })); return; }
  const u = new SpeechSynthesisUtterance(text);
  u.lang = lang === 'en' ? 'en-US' : lang === 'yue' ? 'zh-HK' : 'zh-CN'; u.rate = .8;
  const vs = speechSynthesis.getVoices(); const v = vs.find(x => x.lang && x.lang.replace('_', '-').toLowerCase().startsWith(u.lang.toLowerCase())); if (v) u.voice = v;
  speechSynthesis.cancel(); speechSynthesis.speak(u);
}

const FX_LIST = [['CNY', { es: 'Yuan chino (CNY)', en: 'Chinese yuan (CNY)' }], ['USD', { es: 'Dólar (USD)', en: 'US dollar (USD)' }], ['EUR', { es: 'Euro (EUR)', en: 'Euro (EUR)' }], ['COP', { es: 'Peso colombiano (COP)', en: 'Colombian peso (COP)' }], ['MXN', { es: 'Peso mexicano (MXN)', en: 'Mexican peso (MXN)' }], ['BRL', { es: 'Real brasileño (BRL)', en: 'Brazilian real (BRL)' }], ['ARS', { es: 'Peso argentino (ARS)', en: 'Argentine peso (ARS)' }], ['PEN', { es: 'Sol peruano (PEN)', en: 'Peruvian sol (PEN)' }], ['CLP', { es: 'Peso chileno (CLP)', en: 'Chilean peso (CLP)' }], ['VES', { es: 'Bolívar (VES)', en: 'Bolívar (VES)' }], ['HKD', { es: 'Dólar de Hong Kong (HKD)', en: 'Hong Kong dollar (HKD)' }]];
V.money = () => `
  ${head('money', L({ es: 'Pagos y yuan', en: 'Payments & yuan' }), L({ es: 'En China se paga en yuanes (renminbi, CNY, ¥) y casi siempre con el celular, escaneando un código QR.', en: 'China pays in yuan (renminbi, CNY, ¥), almost always by phone, scanning a QR code.' }))}
  <div class="live" style="margin-top:0">
    <div class="lc dark"><div class="lab">${L({ es: '1 dólar (USD)', en: '1 US dollar' })}</div><div class="big" id="fx-usd2"><span class="spin"></span></div><div class="sub" id="fx-sub2"></div></div>
    <div class="lc sea"><div class="lab">${L({ es: '1 yuan en pesos colombianos', en: '1 yuan in Colombian pesos' })}</div><div class="big" id="fx-cop"><span class="spin"></span></div><div class="sub">${L({ es: 'Tasa del día', en: 'Today\'s rate' })}</div></div>
    <div class="lc c3"><div class="lab">${L({ es: '1 yuan en pesos mexicanos', en: '1 yuan in Mexican pesos' })}</div><div class="big" id="fx-mxn"><span class="spin"></span></div><div class="sub muted">${L({ es: 'Tasa de referencia', en: 'Reference rate' })}</div></div>
  </div>
  <div class="card mt2 reveal">
    <h3>${L({ es: 'Convertidor', en: 'Converter' })}</h3>
    <div class="grid g2"><div><label class="f">${L({ es: 'Cantidad', en: 'Amount' })}</label><input id="fx-amt" type="number" value="100" min="0" oninput="convert()"></div>
    <div><label class="f">${L({ es: 'Moneda', en: 'Currency' })}</label><select id="fx-from" onchange="convert()">${FX_LIST.map(c => `<option value="${c[0]}">${L(c[1])}</option>`).join('')}</select></div></div>
    <div id="fx-out" class="mt"></div>
  </div>
  <div class="card mt2 reveal"><h3>${L({ es: 'Cómo pagar', en: 'How to pay' })}</h3><ol class="small">
    <li>${L({ es: '<b>Alipay</b> (支付宝): descárgalo, regístrate con tu número extranjero, verifica el pasaporte y vincula tu Visa o Mastercard. Es el más fácil para extranjeros.', en: '<b>Alipay</b> (支付宝): download it, sign up with your foreign number, verify your passport and link your Visa or Mastercard. It\'s the easiest for foreigners.' })}</li>
    <li>${L({ es: '<b>WeChat Pay</b> (微信支付): dentro de WeChat. Hay locales que solo aceptan uno de los dos, así que ten ambos.', en: '<b>WeChat Pay</b> (微信支付): inside WeChat. Some shops take only one of the two, so have both.' })}</li>
    <li>${L({ es: 'Con tarjeta extranjera hay topes por compra y puede haber comisión. Revisa en la app antes de compras grandes.', en: 'Foreign cards have per-payment limits and fees may apply. Check in the app before big purchases.' })}</li>
    <li>${L({ es: 'Lleva algo de efectivo en yuanes por si falla la señal o la app. Saca en cajeros de bancos grandes (Bank of China, ICBC) con tu tarjeta.', en: 'Carry some cash in yuan in case signal or the app fails. Withdraw at big banks\' ATMs (Bank of China, ICBC) with your card.' })}</li>
    <li>${L({ es: 'Si vas a vivir aquí, abre cuenta en un banco chino con pasaporte y permiso de residencia: así cobras el sueldo y pagas sin comisiones.', en: 'If you\'ll live here, open a Chinese bank account with your passport and residence permit: that\'s how you get paid and pay fee-free.' })}</li>
    <li>${L({ es: 'Muchas tiendas grandes devuelven el IVA a turistas en el momento de la compra: pregunta por "tax refund".', en: 'Many big stores refund VAT to tourists at the time of purchase: ask for "tax refund".' })}</li>
  </ol></div>`;

let lifeTab = 'housing';
V.life = () => `
  ${head('life', L({ es: 'Vivir en Shenzhen', en: 'Living in Shenzhen' }), L({ es: 'Lo que nadie te cuenta al llegar.', en: 'What nobody tells you when you arrive.' }))}
  <div class="tabsx" id="life-tabs">${Object.keys(LIFE).map(k => `<button data-k="${k}" onclick="setLife('${k}')">${L(LIFE[k].t)}</button>`).join('')}</div>
  <div id="life-body" class="mt"></div>
  <div class="card mt2 reveal"><h3>${L({ es: 'Apps que vas a necesitar', en: 'Apps you\'ll need' })}</h3><p class="small">${L({ es: 'WeChat (mensajes y pagos), Alipay (pagos, metro, bicis), DiDi (taxis), Amap (mapas), Meituan (comida y bicis), Trip.com y 12306 (trenes), y un traductor con cámara para leer menús y avisos.', en: 'WeChat (messages and payments), Alipay (payments, metro, bikes), DiDi (rides), Amap (maps), Meituan (food and bikes), Trip.com and 12306 (trains), and a camera translator for menus and signs.' })}</p></div>
  ${vidRail('vida')}`;
function lifeBody() {
  const x = LIFE[lifeTab];
  return `<div class="hero" style="min-height:200px" ${photo(x.ph)}><div class="hud"></div><div class="in"><h1>${L(x.t)}</h1></div></div>
  <div class="status-list">${x.items.map((it, i) => `<div class="sl"><div>${num(L(it), i)}</div></div>`).join('')}</div>`;
}
function setLife(k) { lifeTab = k; const b = $('#life-body'); if (b) { b.innerHTML = lifeBody(); paintPhotos(b); } $$('#life-tabs button').forEach(x => x.classList.toggle('on', x.dataset.k === k)); }

V.first = () => `
  ${head('first', L({ es: 'Primeros días', en: 'First days' }), L({ es: 'Marca cada paso. Tu avance se guarda en el celular.', en: 'Tick each step. Your progress is saved on your phone.' }))}
  <div class="progress"><i id="chk-bar"></i></div><p class="small muted mt" id="chk-txt"></p>
  <div class="status-list mt">${FIRST.map((f, i) => { const x = L(f); return `<label class="chk" id="chk-${i}"><input type="checkbox" onchange="tick(${i},this.checked)"><div><b>${esc(x[0])}</b><div class="small muted">${esc(x[1])}</div></div></label>`; }).join('')}</div>`;

/* ---------- Videos (reproductor dentro de la app) ---------- */
const ytThumb = id => `https://i.ytimg.com/vi/${id}/hqdefault.jpg`;
function vidCard(v) {
  if (!v) return '';
  const title = typeof v.t === 'object' ? L(v.t) : (v.titulo || '');
  const sub = v.canal ? esc(v.canal) + (v.hace ? ' · ' + esc(v.hace) : '') : 'YouTube';
  return `<button class="vid" style="--fb:#111;background-image:url('${ytThumb(v.id)}')" onclick="playVideo('${v.id}')"><span class="playc"></span><div><b>${esc(title)}</b><small>${sub}</small></div></button>`;
}
function vidRail(k) {
  const vs = VIDEO_LIB.filter(v => v.k === k); if (!vs.length) return '';
  return `<div class="sec-head"><div><h2>${L({ es: 'Videos', en: 'Videos' })}</h2><p>${L({ es: 'Toca uno para verlo aquí mismo.', en: 'Tap one to watch it right here.' })}</p></div></div><div class="vids">${vs.map(vidCard).join('')}</div>`;
}
function videoOfDay() { const n = Math.floor(new Date(todayISO() + 'T00:00:00Z') / 864e5); return VIDEO_LIB[n % VIDEO_LIB.length]; }
function playVideo(id) {
  const m = $('#player'); if (!m) return;
  $('#player-frame').innerHTML = `<iframe src="https://www.youtube-nocookie.com/embed/${id}?autoplay=1&rel=0&playsinline=1" title="YouTube" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowfullscreen></iframe>`;
  $('#player-yt').href = 'https://www.youtube.com/watch?v=' + id;
  m.classList.add('on');
}
function closeVideo() { const m = $('#player'); if (!m) return; m.classList.remove('on'); $('#player-frame').innerHTML = ''; }

/* ---------- Noticias y videos del robot (GitHub Actions cada 30 min) ---------- */
let NEWS = store.get('news', null), RVIDS = store.get('rvids', null);
function ago(iso) {
  if (!iso) return '';
  const m = Math.max(0, Math.round((Date.now() - new Date(iso)) / 6e4));
  if (m < 60) return L({ es: 'hace ' + m + ' min', en: m + ' min ago' });
  const h = Math.round(m / 60); if (h < 48) return L({ es: 'hace ' + h + ' h', en: h + ' h ago' });
  return new Intl.DateTimeFormat(LANG === 'es' ? 'es-CO' : 'en-GB', { day: 'numeric', month: 'short', timeZone: ZONE_CO }).format(new Date(iso));
}
function paintNews() {
  const box = $('#news-list'); if (!box) return;
  const list = (NEWS && NEWS.noticias || []).slice(0, 6);
  box.innerHTML = list.length ? list.map(n => `<a class="sl" href="${esc(n.enlace)}" target="_blank" rel="noopener" style="color:inherit"><div><b>${esc(n.titulo)}</b><small>${esc(n.medio)} · ${ago(n.fecha)}</small></div></a>`).join('')
    : `<div class="sl"><div><small>${L({ es: 'El robot está buscando las primeras noticias. Toca Actualizar en unos minutos.', en: 'The robot is fetching the first news. Tap Refresh in a few minutes.' })}</small></div></div>`;
  const meta = $('#news-meta'); if (meta) meta.textContent = NEWS && NEWS.revisado ? L({ es: 'El robot revisó las noticias ', en: 'The robot checked the news ' }) + ago(NEWS.revisado) + L({ es: ' · hora Colombia', en: ' · Colombia time' }) : '';
}
function paintRobotVids() {
  const box = $('#robot-vids'); if (!box) return;
  const vs = (RVIDS && RVIDS.videos || []).slice(0, 8);
  box.innerHTML = vs.length ? vs.map(vidCard).join('') : `<p class="small muted">${L({ es: 'El robot todavía no ha traído videos nuevos. Mira los de abajo.', en: 'The robot hasn\'t brought new videos yet. See the ones below.' })}</p>`;
}
async function loadNews(manual) {
  if (manual) { const b = $('#news-list'); if (b) b.innerHTML = '<div class="sl"><span class="spin"></span></div>'; }
  try { NEWS = await getJSON('data/noticias.json?v=' + Date.now()); store.set('news', NEWS); } catch (e) {}
  paintNews(); buildTicker();
  if (manual) toast(L({ es: 'Noticias al día', en: 'News updated' }));
}
async function loadRobotVids() {
  try { RVIDS = await getJSON('data/videos.json?v=' + Date.now()); store.set('rvids', RVIDS); } catch (e) {}
  paintRobotVids();
}

/* ---------- Render y navegación ---------- */
const VIEWS = ['home', 'papers', 'work', 'feria', 'ronda', 'centro', 'costa', 'places', 'move', 'health', 'sos', 'talk', 'money', 'life', 'weather', 'first', 'map', 'media'];
let current = 'home';
function render() {
  document.documentElement.lang = LANG;
  $$('[data-t]').forEach(el => { const k = el.dataset.t; if (T[k]) el.textContent = L(T[k]); });
  $('#lang-es').classList.toggle('on', LANG === 'es'); $('#lang-en').classList.toggle('on', LANG === 'en');
  $('#main').innerHTML = VIEWS.map(v => `<section class="view ${v === current ? 'on' : ''}" id="v-${v}">${V[v]()}</section>`).join('');
  $('#upd').textContent = VERIFIED + ' · ' + L({ es: 'hora Colombia', en: 'Colombia time' });
  setTalk(talkTab); setLife(lifeTab); paintNews(); paintRobotVids(); renderAlert(); renderHolidays(); renderFiestas(); restoreChecks(); calcWage(); renderCities();
  if (WX) paintWeather(); paintFX();
  tickClock(); buildTicker(); observeReveal(); paintPhotos();
  map = null; if (current === 'map') setTimeout(initMap, 50);
}
function go(v) {
  if (!VIEWS.includes(v)) v = 'home';
  current = v;
  $$('section.view').forEach(s => s.classList.toggle('on', s.id === 'v-' + v));
  $$('#tabs button').forEach(b => b.classList.toggle('on', b.dataset.v === v));
  if (location.hash.slice(1) !== v) history.replaceState(null, '', v === 'home' ? location.pathname : '#' + v);
  window.scrollTo(0, 0);
  if (v === 'map') setTimeout(initMap, 60);
  observeReveal();
}
function setLang(l) { LANG = l; store.set('lang', l); render(); }
function observeReveal() {
  const els = $$('.view.on .reveal:not(.in)');
  if (!('IntersectionObserver' in window)) { els.forEach(e => e.classList.add('in')); return; }
  const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { threshold: .08 });
  els.forEach(e => io.observe(e));
}

/* ---------- Hero en movimiento ---------- */
const HERO = ['pingan', 'lights', 'futian', 'bay', 'huaqiang', 'civic', 'shenzhen', 'talent'];
let heroI = 0, heroTimer = null;
function heroSetup() {
  const h = $('#hero'); if (!h) return;
  const ready = HERO.filter(k => PHOTO_CACHE[k]);
  if (!ready.length || h.dataset.n == ready.length) return;
  h.dataset.n = ready.length;
  $$('.slide', h).forEach(s => s.remove());
  ready.forEach((k, i) => { const s = document.createElement('div'); s.className = 'slide' + (i === 0 ? ' on' : ''); s.style.backgroundImage = `url("${PHOTO_CACHE[k]}")`; s.dataset.k = k; h.prepend(s); });
  $('#hero-dots').innerHTML = ready.map((_, i) => `<i class="${i ? '' : 'on'}"></i>`).join('');
  heroI = 0; heroCaption(ready[0]);
  clearInterval(heroTimer);
  if (ready.length > 1) heroTimer = setInterval(() => {
    const ss = $$('#hero .slide'); if (!ss.length) return;
    const order = ss.slice().reverse();
    order[heroI].classList.remove('on'); heroI = (heroI + 1) % order.length; order[heroI].classList.add('on');
    $$('#hero-dots i').forEach((d, i) => d.classList.toggle('on', i === heroI));
    heroCaption(order[heroI].dataset.k);
  }, 6000);
}
function heroCaption(k) { const p = PLACES.find(x => x.id === k); const c = $('#hero-cap'); if (c) c.textContent = (p ? L(p.n) + ' · ' : '') + L({ es: 'Foto: Wikimedia Commons', en: 'Photo: Wikimedia Commons' }); }

/* ---------- Plazos: cuenta regresiva ---------- */
function renderAlert() {
  const d0 = activeDeadline();
  const html = d0 ? (() => {
    const left = d0.end - Date.now();
    const d = Math.floor(left / 864e5), h = Math.floor(left / 36e5) % 24, m = Math.floor(left / 6e4) % 60;
    return `<div class="alert" onclick="go('papers')"><div><span class="kicker">${L(d0.k)}</span><b>${L(d0.t)}</b><div class="small" style="opacity:.92;margin-top:6px">${L(d0.s)}</div></div>
      <div class="count"><div><strong>${d}</strong><small>${L({ es: 'días', en: 'days' })}</small></div><div><strong>${h}</strong><small>${L({ es: 'horas', en: 'hours' })}</small></div><div><strong>${m}</strong><small>min</small></div></div></div>`;
  })() : `<div class="alert closed" onclick="go('papers')"><div><span class="kicker">${L({ es: 'Visa', en: 'Visa' })}</span><b>${L({ es: 'Revisa las reglas de visa vigentes', en: 'Check the current visa rules' })}</b><div class="small" style="opacity:.9;margin-top:4px">${L({ es: 'El plazo del 31 de diciembre de 2026 ya pasó. Confirma en en.nia.gov.cn o en el consulado de China si sigue el ingreso sin visa.', en: 'The 31 December 2026 deadline has passed. Confirm at en.nia.gov.cn or the Chinese consulate whether visa-free entry continues.' })}</div></div></div>`;
  ['#alert', '#alert2'].forEach(s => { const e = $(s); if (e) e.innerHTML = html; });
}

/* ---------- Relojes y franja "Hoy" ---------- */
function tzf(zone, o) { return new Intl.DateTimeFormat(LANG === 'es' ? 'es-CO' : 'en-GB', { timeZone: zone, ...o }).format(new Date()); }
function tickClock() {
  const sz = $('#clk-sz'); if (sz) sz.textContent = tzf(ZONE, { hour: '2-digit', minute: '2-digit', hour12: false });
  const co = $('#clk-co'); if (co) co.textContent = L({ es: 'Colombia: ', en: 'Colombia: ' }) + tzf(ZONE_CO, { hour: '2-digit', minute: '2-digit', hour12: false }) + L({ es: ' · Shenzhen va 13 horas adelante', en: ' · Shenzhen is 13 hours ahead' });
}
const todayISO = () => new Intl.DateTimeFormat('en-CA', { timeZone: ZONE }).format(new Date());
function nextHoliday() { const iso = todayISO(); return HOLIDAYS.find(h => h[0] >= iso) || null; }
function dateLabel(iso) { const [y, m, d] = iso.split('-').map(Number); return new Intl.DateTimeFormat(LANG === 'es' ? 'es-CO' : 'en-GB', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' }).format(Date.UTC(y, m - 1, d)); }
function daysTo(iso) { const now = new Date(todayISO() + 'T00:00:00Z'); return Math.round((new Date(iso + 'T00:00:00Z') - now) / 864e5); }
function buildTicker() {
  const parts = [];
  parts.push(`<span><i class="dot"></i>${L({ es: 'Hoy en Shenzhen', en: 'Today in Shenzhen' })}: <b>${tzf(ZONE, { weekday: 'long', day: 'numeric', month: 'long' })}</b> · ${tzf(ZONE, { hour: '2-digit', minute: '2-digit', hour12: false })}</span>`);
  if (NEWS && NEWS.noticias && NEWS.noticias[0]) parts.push(`<span>${L({ es: 'Noticia', en: 'News' })}: <b>${esc(NEWS.noticias[0].titulo)}</b></span>`);
  const d0 = activeDeadline();
  if (d0) parts.push(`<span>${L(d0.k)}: <b>${L({ es: 'quedan ' + Math.ceil((d0.end - Date.now()) / 864e5) + ' días ', en: Math.ceil((d0.end - Date.now()) / 864e5) + ' days left ' })}${L(d0.tk)}</b></span>`);
  if (WX) parts.push(`<span>${L({ es: 'Clima', en: 'Weather' })}: <b>${Math.round(WX.current.temperature_2m)} °C</b>, ${L({ es: 'sensación', en: 'feels' })} ${Math.round(WX.current.apparent_temperature)} °C</span>`);
  if (FX && FX.CNY) parts.push(`<span>1 USD = <b>${cny(FX.CNY, 2)}</b></span>`);
  if (FX && FX.CNY && FX.COP) parts.push(`<span>¥1 = <b>${cop(FX.COP / FX.CNY)}</b> COP</span>`);
  const nf = nextFiesta(); if (nf) parts.push(`<span>${L({ es: 'Agenda', en: 'Coming up' })}: <b>${L(nf[1])}</b> (${fiestaIn(nf)})</span>`);
  const nh = nextHoliday(); if (nh) parts.push(`<span>${L({ es: 'Próximo festivo', en: 'Next holiday' })}: <b>${L(nh[1])}</b> (${L({ es: 'en ' + daysTo(nh[0]) + ' días', en: 'in ' + daysTo(nh[0]) + ' days' })})</span>`);
  parts.push(`<span>${L({ es: 'Plan gratis', en: 'Free plan' })}: <b>${L({ es: 'show de luces', en: 'light show' })}</b> ${L({ es: 'en el Centro Cívico, viernes y sábados', en: 'at the Civic Center, Fridays & Saturdays' })}</span>`);
  parts.push(`<span>${L({ es: 'Emergencias', en: 'Emergencies' })}: <b>110 · 120 · 119</b></span>`);
  parts.push(`<span>${L({ es: 'Salario mínimo', en: 'Minimum wage' })}: <b>${cny(WAGE.month)}</b> ${L({ es: 'al mes', en: 'a month' })}</span>`);
  const t = $('#ticker'); if (t) t.innerHTML = parts.join('');
}

/* ---------- Clima en vivo (Open-Meteo) ---------- */
let WX = store.get('wx', null);
const WCODE = c => c === 0 ? { es: 'Despejado', en: 'Clear' } : c <= 3 ? { es: 'Parcialmente nublado', en: 'Partly cloudy' } : c <= 48 ? { es: 'Neblina', en: 'Fog' } : c <= 67 ? { es: 'Lluvia', en: 'Rain' } : c <= 82 ? { es: 'Chubascos', en: 'Showers' } : { es: 'Tormenta', en: 'Thunderstorm' };
async function loadWeather() {
  try {
    WX = await getJSON('https://api.open-meteo.com/v1/forecast?latitude=22.5431&longitude=114.0579&current=temperature_2m,apparent_temperature,weather_code,wind_speed_10m&daily=weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max&timezone=Asia%2FShanghai&forecast_days=5');
    store.set('wx', WX); paintWeather(); buildTicker();
  } catch (e) { if (!WX) $$('#wx-now,#wx-now2').forEach(x => x.textContent = '--'); }
}
function paintWeather() {
  if (!WX || !WX.current) return;
  const c = WX.current, txt = Math.round(c.temperature_2m) + ' °C';
  const a = $('#wx-now'); if (a) a.textContent = txt;
  const s = $('#wx-sub'); if (s) s.textContent = L(WCODE(c.weather_code)) + ' · ' + L({ es: 'sensación ', en: 'feels ' }) + Math.round(c.apparent_temperature) + ' °C';
  const b = $('#wx-now2'); if (b) b.textContent = txt + ' · ' + L(WCODE(c.weather_code));
  const d = $('#wx-days'); if (d && WX.daily) d.innerHTML = WX.daily.time.map((t, i) => `<div>${new Intl.DateTimeFormat(LANG === 'es' ? 'es-CO' : 'en-GB', { weekday: 'short', timeZone: 'UTC' }).format(new Date(t + 'T12:00:00Z'))}<b>${Math.round(WX.daily.temperature_2m_max[i])}°</b>${Math.round(WX.daily.temperature_2m_min[i])}° · ${WX.daily.precipitation_probability_max[i] ?? 0}%</div>`).join('');
}

/* ---------- Cambio en vivo ---------- */
let FX = store.get('fx', null);
async function loadFX() {
  try {
    const j = await getJSON('https://open.er-api.com/v6/latest/USD');
    if (j && j.rates && j.rates.CNY) { FX = { USD: 1 }; FX_LIST.forEach(c => { if (j.rates[c[0]]) FX[c[0]] = j.rates[c[0]]; }); FX.t = j.time_last_update_utc; store.set('fx', FX); }
  } catch (e) {}
  paintFX(); buildTicker();
}
function paintFX() {
  const ok = FX && FX.CNY;
  ['#fx-usd', '#fx-usd2'].forEach(s => { const e = $(s); if (e) e.textContent = ok ? cny(FX.CNY, 2) : '--'; });
  const sub = ok ? L({ es: 'yuanes chinos · tasa del día', en: 'Chinese yuan · today\'s rate' }) : L({ es: 'Sin conexión: conecta para ver la tasa', en: 'Offline: connect to see the rate' });
  ['#fx-sub', '#fx-sub2'].forEach(s => { const e = $(s); if (e) e.textContent = sub; });
  const c1 = $('#fx-cop'); if (c1) c1.textContent = ok && FX.COP ? cop(FX.COP / FX.CNY) : '--';
  const m1 = $('#fx-mxn'); if (m1) m1.textContent = ok && FX.MXN ? '$' + fmt(FX.MXN / FX.CNY, 2) : '--';
  const wc = $('#wage-conv'); if (wc && ok) wc.textContent = '≈ US$' + fmt(WAGE.month / FX.CNY, 0) + (FX.COP ? ' · ≈ ' + cop(WAGE.month / FX.CNY * FX.COP) + ' COP' : '');
  convert(); calcWage();
}
function convert() {
  const o = $('#fx-out'); if (!o) return;
  const amt = parseFloat($('#fx-amt').value) || 0, from = $('#fx-from').value;
  if (!(FX && FX.CNY && FX[from])) { o.innerHTML = `<div class="note">${L({ es: 'Necesitas conexión una vez para traer la tasa del día. Después funciona sin internet.', en: 'You need a connection once to get today\'s rate. Then it works offline.' })}</div>`; return; }
  const usd = amt / FX[from];
  const rows = FX_LIST.map(c => c[0]).filter(c => c !== from && FX[c]).map(c => `<div class="sl"><div><b>${c}</b></div><div style="font-family:var(--fh);font-size:1.15rem;font-weight:800;color:var(--neo)">${fmt(usd * FX[c], ['COP', 'CLP', 'ARS', 'VES'].includes(c) ? 0 : 2)}</div></div>`).join('');
  o.innerHTML = `<div class="status-list">${rows}</div>`;
}

/* ---------- Salario ---------- */
function calcWage() {
  const o = $('#w-out'); if (!o) return;
  const base = Math.max(0, parseFloat($('#w-b').value) || 0);
  const n = Math.max(0, Math.min(36, parseFloat($('#w-n').value) || 0));
  const d = Math.max(0, Math.min(80, parseFloat($('#w-d').value) || 0));
  const hour = base / 21.75 / 8;
  const ot = n * hour * WAGE.ot, rest = d * hour * WAGE.rest;
  const gross = base + ot + rest;
  const row = (t, v, s = '') => `<div class="sl"><div><b>${t}</b>${s ? `<small>${s}</small>` : ''}</div><div style="font-family:var(--fh);font-size:1.15rem;font-weight:800;color:var(--neo)">${cny(v, 0)}</div></div>`;
  const conv = FX && FX.CNY ? ' · ≈ US$' + fmt(gross / FX.CNY, 0) + (FX.COP ? ' · ≈ ' + cop(gross / FX.CNY * FX.COP) + ' COP' : '') : '';
  const low = base > 0 && base < WAGE.month ? `<div class="note red mt">${L({ es: 'Ese salario base está por debajo del mínimo de Shenzhen (¥2.700) para tiempo completo.', en: 'That base pay is below Shenzhen\'s full-time minimum (¥2,700).' })}</div>` : '';
  o.innerHTML = `<div class="status-list">${row(L({ es: 'Salario base', en: 'Base pay' }), base, L({ es: 'Hora ordinaria: ', en: 'Ordinary hour: ' }) + cny(hour, 2))}
    ${ot ? row(L({ es: 'Horas extra entre semana (150%)', en: 'Weekday overtime (150%)' }), ot) : ''}${rest ? row(L({ es: 'Descanso o festivo (200%, mínimo)', en: 'Rest day / holiday (200%, minimum)' }), rest) : ''}
    ${row(L({ es: 'Total bruto al mes (aprox.)', en: 'Gross per month (approx.)' }), gross, L({ es: 'Antes de seguridad social e impuestos', en: 'Before social insurance and tax' }) + conv)}</div>${low}`;
}

/* ---------- Festivos ---------- */
function renderHolidays() {
  const box = $('#hol-list'); if (!box) return;
  box.innerHTML = HOLIDAYS.map(h => `<div class="sl"><div><b>${L(h[1])}</b><small>${L(h[2])}</small></div><span class="pill">${daysTo(h[0]) <= 0 ? L({ es: 'Hoy', en: 'Today' }) : L({ es: 'En ' + daysTo(h[0]) + ' d', en: 'In ' + daysTo(h[0]) + ' d' })}</span></div>`).join('');
  const nh = nextHoliday(), n = $('#next-hol');
  if (n && nh) n.textContent = L({ es: 'Próximo: ', en: 'Next: ' }) + L(nh[1]);
}

/* ---------- Checklist ---------- */
function tick(i, v) { const s = store.get('chk', {}); s[i] = v; store.set('chk', s); restoreChecks(); }
function restoreChecks() {
  const s = store.get('chk', {}); let n = 0;
  FIRST.forEach((_, i) => { const el = $('#chk-' + i); if (!el) return; const on = !!s[i]; el.classList.toggle('done', on); $('input', el).checked = on; if (on) n++; });
  const bar = $('#chk-bar'); if (bar) bar.style.width = (n / FIRST.length * 100) + '%';
  const t = $('#chk-txt'); if (t) t.textContent = L({ es: `${n} de ${FIRST.length} listos`, en: `${n} of ${FIRST.length} done` });
}

/* ---------- Dirección ---------- */
function saveAddr() {
  const zh = $('#my-addr-zh').value.trim(), v = $('#my-addr').value.trim();
  store.set('addrzh', zh); store.set('addr', v);
  toast(zh || v ? L({ es: 'Dirección guardada', en: 'Address saved' }) : L({ es: 'Dirección borrada', en: 'Address cleared' }));
}
function routeHome() {
  const a = store.get('addrzh', '') || store.get('addr', '');
  if (!a) { toast(L({ es: 'Primero guarda tu dirección', en: 'Save your address first' })); go('home'); return; }
  open(amap(a), '_blank', 'noopener');
}
function openShow() {
  const zh = store.get('addrzh', ''), a = store.get('addr', '');
  if (!zh && !a) { toast(L({ es: 'Primero guarda tu dirección en Inicio', en: 'Save your address on Home first' })); go('home'); return; }
  $('#show-zh').innerHTML = '你好，我迷路了。<br>请帮我去这个地址，谢谢！';
  $('#show-big').innerHTML = '<span class="small muted" style="font-family:Barlow">Hola, me perdí. ¿Me ayuda a llegar a esta dirección? · Hi, I\'m lost. Could you help me get to this address?</span>';
  $('#show-addr').textContent = zh || a; $('#showcard').classList.add('on');
}
function planTrip() { const d = $('#j-to').value.trim(); if (!d) return; open('https://www.google.com/maps/dir/?api=1&travelmode=transit&destination=' + encodeURIComponent(d + ', ' + CITY), '_blank', 'noopener'); }

/* ---------- Mapa (Leaflet, tema oscuro) ---------- */
let map = null, layers = {};
const CAT_COLOR = { city: '#00E5FF', nature: '#B6FF3B', help: '#FF2BD6' };
function initMap() {
  const el = $('#map'); if (!el || map || typeof window.L === 'undefined') return;
  const LF = window.L;
  map = LF.map(el, { zoomControl: true }).setView([22.56, 114.08], 11);
  LF.tileLayer('https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png', { attribution: '© OpenStreetMap, © CARTO', subdomains: 'abcd', maxZoom: 19 }).addTo(map);
  layers = {};
  [...PLACES, ...MAP_EXTRA].forEach(p => {
    const col = CAT_COLOR[p.cat];
    const icon = LF.divIcon({ className: '', html: `<div class="mk" style="background:${col};color:${col}"></div>`, iconSize: [16, 16], iconAnchor: [8, 8] });
    const img = PHOTO_CACHE[p.id] ? `<div style="width:220px;height:110px;border-radius:8px;background:url('${PHOTO_CACHE[p.id]}') center/cover;margin-bottom:6px"></div>` : '';
    const m = LF.marker([p.lat, p.lon], { icon }).bindPopup(`${img}<b>${esc(L(p.n))}</b> <span style="color:#FF2BD6">${esc(p.zh || '')}</span><br><span>${esc(L(p.d))}</span><br><a href="https://www.google.com/maps/dir/?api=1&destination=${p.q ? encodeURIComponent(p.q) : p.lat + ',' + p.lon}" target="_blank" rel="noopener">${L({ es: 'Cómo llegar', en: 'Directions' })}</a> · <a href="${amap(p.zh || p.q)}" target="_blank" rel="noopener">Amap</a>`, { maxWidth: 240 });
    m._cat = p.cat; m.addTo(map); layers[p.id] = m;
  });
  setTimeout(() => map.invalidateSize(), 200);
  if (pendingPlace) { const id = pendingPlace; pendingPlace = null; setTimeout(() => focusPlace(id), 250); }
}
function mapFilter(c) {
  $$('#map-chips button').forEach(b => b.classList.toggle('on', b.dataset.c === c));
  if (!map) return;
  Object.values(layers).forEach(m => { const show = c === 'all' || m._cat === c; if (show && !map.hasLayer(m)) m.addTo(map); if (!show && map.hasLayer(m)) map.removeLayer(m); });
}
let pendingPlace = null;
function showOnMap(id) { pendingPlace = id; go('map'); if (map) { pendingPlace = null; setTimeout(() => focusPlace(id), 120); } }
function focusPlace(id) { const m = layers[id]; if (!m) return; mapFilter('all'); map.setView(m.getLatLng(), ['hk', 'xichong', 'dapeng', 'dameisha', 'airport', 'wutong'].includes(id) ? 12 : 15); m.openPopup(); }
function locateMe() {
  if (!navigator.geolocation) { toast(L({ es: 'Tu celular no permite ubicación', en: 'Location not available' })); return; }
  navigator.geolocation.getCurrentPosition(p => {
    if (!map) return; const ll = [p.coords.latitude, p.coords.longitude];
    window.L.circleMarker(ll, { radius: 9, color: '#fff', weight: 3, fillColor: '#00E5FF', fillOpacity: 1 }).addTo(map).bindPopup(L({ es: 'Estás aquí', en: 'You are here' })).openPopup();
    map.setView(ll, 14);
  }, () => toast(L({ es: 'No pude obtener tu ubicación', en: 'Could not get your location' })), { enableHighAccuracy: true, timeout: 10000 });
}

/* ---------- Otras ciudades de la serie ---------- */
const HUB = 'https://haroldco45.github.io/latinos-por-el-mundo/ciudades.json';
const CITY_FALLBACK = [
  { id: 'carmen-de-viboral', es: 'El Carmen de Viboral', en: 'El Carmen de Viboral', pais: { es: 'Colombia', en: 'Colombia' }, url: 'https://carmen-de-viboral-para-latinos.netlify.app/' },
  { id: 'monteria', es: 'Montería', en: 'Montería', pais: { es: 'Colombia', en: 'Colombia' }, url: 'https://monteria-para-latinos.netlify.app/' },
  { id: 'barranquilla', es: 'Barranquilla', en: 'Barranquilla', pais: { es: 'Colombia', en: 'Colombia' }, url: 'https://haroldco45.github.io/barranquilla-para-latinos/' },
  { id: 'cartagena', es: 'Cartagena', en: 'Cartagena', pais: { es: 'Colombia', en: 'Colombia' }, url: 'https://haroldco45.github.io/cartagena-para-latinos/' },
  { id: 'medellin', es: 'Medellín', en: 'Medellín', pais: { es: 'Colombia', en: 'Colombia' }, url: 'https://haroldco45.github.io/medellin-para-latinos/' },
  { id: 'hamamatsu', es: 'Hamamatsu', en: 'Hamamatsu', pais: { es: 'Japón', en: 'Japan' }, url: 'https://haroldco45.github.io/hamamatsu-para-latinos/' },
  { id: 'oizumi', es: 'Oizumi', en: 'Oizumi', pais: { es: 'Japón', en: 'Japan' }, url: 'https://haroldco45.github.io/oizumi-para-latinos/' },
  { id: 'londres', es: 'Londres', en: 'London', pais: { es: 'Reino Unido', en: 'United Kingdom' }, url: 'https://haroldco45.github.io/londres-para-latinos/' },
  { id: 'madrid', es: 'Madrid', en: 'Madrid', pais: { es: 'España', en: 'Spain' }, url: 'https://haroldco45.github.io/madrid-para-latinos/' },
  { id: 'bilbao', es: 'Bilbao', en: 'Bilbao', pais: { es: 'España', en: 'Spain' }, url: 'https://haroldco45.github.io/bilbao-para-latinos/' },
  { id: 'miami', es: 'Miami', en: 'Miami', pais: { es: 'Estados Unidos', en: 'United States' }, url: 'https://haroldco45.github.io/miami-para-latinos/' },
  { id: 'nueva-york', es: 'Nueva York', en: 'New York', pais: { es: 'Estados Unidos', en: 'United States' }, url: 'https://haroldco45.github.io/nueva-york-para-latinos/' },
  { id: 'toledo', es: 'Toledo', en: 'Toledo', pais: { es: 'España', en: 'Spain' }, url: 'https://haroldco45.github.io/toledo-para-latinos/' },
  { id: 'leamington', es: 'Leamington', en: 'Leamington', pais: { es: 'Canadá', en: 'Canada' }, url: 'https://haroldco45.github.io/leamington-para-latinos/' },
  { id: 'getxo', es: 'Getxo', en: 'Getxo', pais: { es: 'España', en: 'Spain' }, url: 'https://haroldco45.github.io/getxo-para-latinos/' },
  { id: 'willemstad', es: 'Willemstad', en: 'Willemstad', pais: { es: 'Curazao', en: 'Curaçao' }, url: 'https://haroldco45.github.io/willemstad-para-latinos/' },
  { id: 'svalbard', es: 'Svalbard', en: 'Svalbard', pais: { es: 'Noruega', en: 'Norway' }, url: 'https://haroldco45.github.io/svalbard-para-latinos/' },
  { id: 'norcasia', es: 'Norcasia', en: 'Norcasia', pais: { es: 'Colombia', en: 'Colombia' }, url: 'https://haroldco45.github.io/norcasia-para-latinos/' }
];
const CITY_WIKI = { londres: 'London', madrid: 'Madrid', bilbao: 'Bilbao', medellin: 'Medellín', miami: 'Miami', 'nueva-york': 'New York City', toledo: 'Toledo, Spain', leamington: 'Leamington, Ontario', hamamatsu: 'Hamamatsu', oizumi: 'Ōizumi, Gunma', getxo: 'Getxo', willemstad: 'Willemstad', cartagena: 'Cartagena, Colombia', norcasia: 'Norcasia', svalbard: 'Svalbard', barranquilla: 'Barranquilla', 'cano-canoas': 'Caño Canoas', aldeas: 'Spain', monteria: 'Montería', 'carmen-de-viboral': 'El Carmen de Viboral', shenzhen: 'Shenzhen' };
let CITIES = store.get('cities', CITY_FALLBACK);
const CITY_PH = store.get('cityph', {});
function renderCities() {
  const box = $('#cx'); if (!box) return;
  box.innerHTML = CITIES.filter(c => c.id !== 'shenzhen').map(c => {
    const name = c[LANG] || c.es, pais = (c.pais && (c.pais[LANG] || c.pais.es)) || '';
    const bg = CITY_PH[c.id] ? `background-image:url('${CITY_PH[c.id]}');` : '';
    if (c.pronto) return `<div class="cxc soon" style="--fb:${fbColor(c.id)};${bg}"><b>${esc(name)}</b><small>${esc(pais)} · ${L({ es: 'Muy pronto', en: 'Coming soon' })}</small></div>`;
    return `<a class="cxc" style="--fb:${fbColor(c.id)};${bg}" href="${esc(c.url)}"><b>${esc(name)}</b><small>${esc(pais)}</small></a>`;
  }).join('');
}
async function loadCities() {
  try {
    const j = await getJSON(HUB + '?v=' + Date.now());
    if (j && j.ciudades && j.ciudades.length) {
      const ids = new Set(j.ciudades.map(c => c.id));
      CITIES = j.ciudades.concat(CITY_FALLBACK.filter(c => !ids.has(c.id))); store.set('cities', CITIES);
    }
  } catch (e) {}
  renderCities();
  const need = CITIES.filter(c => !CITY_PH[c.id]);
  if (need.length) {
    const titles = need.map(c => CITY_WIKI[c.id] || c.en || c.es);
    const got = await wikiBatch(titles);
    need.forEach((c, i) => { if (got[titles[i]]) CITY_PH[c.id] = got[titles[i]]; });
    store.set('cityph', CITY_PH); renderCities();
  }
}

/* ---------- Fondo animado: red de luces de la ciudad ---------- */
(function netFx() {
  const cv = $('#net'); if (!cv || !cv.getContext || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const ctx = cv.getContext('2d'); let W, H, pts = [], raf = null;
  const DPR = Math.min(2, window.devicePixelRatio || 1);
  function size() {
    W = cv.clientWidth; H = cv.clientHeight; cv.width = W * DPR; cv.height = H * DPR; ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
    const n = Math.round(Math.min(70, W * H / 16000));
    pts = Array.from({ length: n }, () => ({ x: Math.random() * W, y: Math.random() * H * .7, vx: (Math.random() - .5) * .35, vy: (Math.random() - .5) * .35, m: Math.random() < .3 }));
  }
  function frame() {
    ctx.clearRect(0, 0, W, H);
    for (let i = 0; i < pts.length; i++) {
      const p = pts[i]; p.x += p.vx; p.y += p.vy;
      if (p.x < 0 || p.x > W) p.vx *= -1; if (p.y < 0 || p.y > H * .72) p.vy *= -1;
      for (let j = i + 1; j < pts.length; j++) {
        const q = pts[j], dx = p.x - q.x, dy = p.y - q.y, d = dx * dx + dy * dy;
        if (d < 15000) { ctx.strokeStyle = `rgba(${p.m ? '255,43,214' : '0,229,255'},${(1 - d / 15000) * .35})`; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(q.x, q.y); ctx.stroke(); }
      }
      ctx.fillStyle = p.m ? '#FF2BD6' : '#00E5FF'; ctx.shadowColor = ctx.fillStyle; ctx.shadowBlur = 8;
      ctx.beginPath(); ctx.arc(p.x, p.y, 1.6, 0, 6.3); ctx.fill(); ctx.shadowBlur = 0;
    }
    raf = requestAnimationFrame(frame);
  }
  size(); frame();
  addEventListener('resize', () => { cancelAnimationFrame(raf); size(); frame(); });
  document.addEventListener('visibilitychange', () => { if (document.hidden) cancelAnimationFrame(raf); else { cancelAnimationFrame(raf); frame(); } });
})();

/* ---------- PWA ---------- */
let deferredPrompt = null;
window.addEventListener('beforeinstallprompt', e => { e.preventDefault(); deferredPrompt = e; setTimeout(() => $('#install').classList.add('on'), 4000); });
$('#install-btn').addEventListener('click', async () => { if (!deferredPrompt) return; deferredPrompt.prompt(); await deferredPrompt.userChoice; deferredPrompt = null; $('#install').classList.remove('on'); });
if ('serviceWorker' in navigator) window.addEventListener('load', () => navigator.serviceWorker.register('sw.js').catch(() => {}));

/* ---------- Arranque ---------- */
(function boot() {
  const lines = ['> iniciando ciudad del futuro_', '> conectando metro, drones y luces_', '> cargando guía para latinos_'];
  let i = 0; const b = $('#boot'); const t = setInterval(() => { i++; if (b && lines[i]) b.textContent = lines[i]; else clearInterval(t); }, 380);
})();
document.addEventListener('keydown', e => { if (e.key === 'Escape') closeVideo(); });
window.addEventListener('hashchange', () => go(location.hash.slice(1) || 'home'));
if ('speechSynthesis' in window) speechSynthesis.getVoices();
current = VIEWS.includes(location.hash.slice(1)) ? location.hash.slice(1) : 'home';
render();
$$('#tabs button').forEach(b => b.classList.toggle('on', b.dataset.v === current));
setTimeout(() => $('#splash').classList.add('off'), 1300);
loadWeather(); loadFX(); loadCities(); loadNews(); loadRobotVids();
loadPhotos().then(() => { paintPhotos(); if (map) { map.remove(); map = null; if (current === 'map') initMap(); } });
setInterval(() => { tickClock(); renderAlert(); }, 30000);
setInterval(() => { buildTicker(); renderFiestas(); }, 300000);
document.addEventListener('visibilitychange', () => { if (!document.hidden) { tickClock(); renderAlert(); buildTicker(); renderFiestas(); loadWeather(); loadFX(); loadNews(); loadRobotVids(); } });
