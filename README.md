# Shenzhen para Latinos

Guía de supervivencia bilingüe (español / English) para latinos recién llegados a **Shenzhen, Guangdong, China**, la ciudad del futuro. Hace parte de la serie *para Latinos* de **Vibras Positivas HM** (portada: [latinos-por-el-mundo](https://haroldco45.github.io/latinos-por-el-mundo/)).

App: https://shenzhen-para-latinos.netlify.app/

## Qué trae

- **Fondos futuristas**: cuadrícula de neón en movimiento, ciudad iluminada, red de luces animada, auroras cian y magenta, líneas de escaneo, tarjetas de vidrio y marcos tipo HUD.
- **Visa y permisos**: 30 días sin visa para Brasil, Argentina, Chile, Perú y Uruguay hasta el 31 dic 2026 con cuenta regresiva; tránsito sin visa de 240 horas (57 países, incluido México); visa para Colombia, Venezuela y el resto; visa Z, permiso de trabajo y residencia; Hong Kong y Macao; consulados de Colombia y México en Cantón; línea 12367.
- **Trabajo y salario**: mínimo de Shenzhen ¥2.700 desde el 1 sep 2026 (¥25,4/hora medio tiempo), horas extra 150/200/300 % y calculadora con conversión a dólares y pesos.
- **Tecnología y futuro** (Huaqiangbei, drones, robotaxis), **Futian y Nanshan** (Ping An, show de luces, bahía) y **Playas, montañas y Hong Kong**: secciones propias.
- **Fiestas y eventos**: maratón, shows de luces y drones, Navidad, Año Nuevo Chino 2027 y festivos oficiales de China 2027.
- **Transporte** (metro con Visa/Mastercard, Shenzhen Tong, DiDi, tren a Hong Kong), **Pagos y yuan** (Alipay, WeChat Pay y cambio en vivo a 10 monedas), **Salud** (hospitales con centro internacional), **SOS**, **Hablar mandarín** con voz (pinyin, conversaciones, cantonés e inglés para negocios), **Vivir aquí**, **Clima**, **Primeros días**, **Mapa oscuro** y **Fotos y videos**.
- **Hoy en Shenzhen**: noticias reales en español e inglés con botón Actualizar, franja que se actualiza sola, hora de Shenzhen y de Colombia, y enlaces a las demás ciudades de la serie.

## Robot (GitHub Actions)

`.github/workflows/actualizar.yml` corre cada 30 minutos, al subir cambios y a mano con *Run workflow*:

- `scripts/actualizar.mjs` busca noticias de Shenzhen en Google Noticias (`data/noticias.json`) y videos recientes en YouTube (`data/videos.json`).
- `scripts/og.py` arma la imagen de vista previa del enlace (`og-image.png`) con una foto real de Shenzhen de Wikimedia Commons, la primera vez que corre.

Los commits del robot llevan `[skip netlify]` y `netlify.toml` evita que Netlify publique con cada commit del robot; la app lee los datos del robot directo de raw.githubusercontent.com, con respaldo a la copia local.

Sin emojis ni íconos: fotos reales de Wikipedia / Wikimedia Commons y videos reales de YouTube. Datos revisados el 29 de noviembre de 2026 (hora Colombia).
