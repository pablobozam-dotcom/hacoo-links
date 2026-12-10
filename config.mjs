const EU_CHANNEL = 'https://t.me/linkshacooeu'; // canal "Hacoo Links Europe"
// Ajustes de la web. Lo único que hay que tocar a mano.
export const SITE = {
  name: 'Hacoo Links España',
  short: 'Hacoo Links',
  url: process.env.SITE_URL || 'https://hacoolinksesp.com',
  lang: 'es-ES',
  channel: 'hacoolinkssesp',
  channelUrl: 'https://t.me/hacoolinkssesp',
  bot: 'https://t.me/hacooesp15_bot', // se añade ?start=web_<idioma> para saber de dónde llegan
  contactUrl: 'https://t.me/hacoolinkssesp', // Telegram de la página de Contacto (canal principal)
  whatsappUrl: 'https://whatsapp.com/channel/0029Vb9L0qqKgsNjx3YT2y0R',
  tiktokUrl: 'https://www.tiktok.com/@hc00linksesp',
  code: 'HACOOESP15',
  codePct: 15,
  members: '116.000', // suscriptores del canal (se muestra tal cual)
  // Datos legales (LSSI). Rellenar antes de publicar.
  owner: {
    name: 'Pablo [APELLIDOS]',
    nif: '[NIF]',
    email: '[EMAIL DE CONTACTO]',
    city: 'Sevilla, España',
  },
  perPage: 36,
  // Desde qué fecha se cargan los posts del canal (AAAA-MM-DD). null = todo el historial
  since: '2026-06-01',
  // Cloudflare Pages gratis admite 20.000 archivos por web. Cada producto ocupa 1 página por idioma + 1 foto,
  // así que solo se publican los N más recientes. Con 5 idiomas, 2.800 deja margen (~18.500 archivos).
  maxProducts: 2800,
  // Páginas marca + prenda (p. ej. "Zapatillas Nike"): solo si hay al menos este número de productos
  comboMin: 8,
  // Duplicados: mismo título y (misma foto o mismo enlace) → solo se publica el más reciente
  dedupe: true,
  dedupeMaxDiff: 14, // diferencia máxima de forma entre fotos (0 = idénticas, 256 = nada que ver)
  // Idiomas de la web. Todos salen del canal español y los títulos se traducen solos.
  // enabled: si se publica · channelUrl: canal de Telegram de ese idioma (null = sin canal, se promociona el bot)
  // members: suscriptores a mostrar (null = no se muestra)
  langs: {
    es: { enabled: true, channelUrl: 'https://t.me/hacoolinkssesp', members: '116.000', whatsappUrl: 'https://whatsapp.com/channel/0029Vb9L0qqKgsNjx3YT2y0R' },
    // Canal europeo en inglés (Italia, Francia, Alemania y Reino Unido). Al renombrar el canal, cambiar solo EU_CHANNEL.
    fr: { enabled: true, channelUrl: EU_CHANNEL, members: null },
    en: { enabled: true, channelUrl: EU_CHANNEL, members: null },
    de: { enabled: true, channelUrl: EU_CHANNEL, members: null },
    it: { enabled: true, channelUrl: EU_CHANNEL, members: null },
    pt: { enabled: false, channelUrl: null, members: null },
  },
};

// Marcas con página propia (deportivas, calle y high street).
// clave = nombre visible, valor = variantes que aparecen en los posts (minúsculas, sin tildes)
export const BRANDS = {
  'Nike': ['nike'],
  'Adidas': ['adidas', 'adidas originals'],
  'Jordan': ['jordan', 'air jordan'],
  'New Balance': ['new balance', 'nb'],
  'Asics': ['asics'],
  'Onitsuka Tiger': ['onitsuka tiger', 'onitsuka'],
  'Puma': ['puma'],
  'Vans': ['vans'],
  'Converse': ['converse'],
  'Salomon': ['salomon'],
  'Hoka': ['hoka'],
  'Reebok': ['reebok'],
  'Veja': ['veja'],
  'Timberland': ['timberland'],
  'UGG': ['ugg'],
  'Birkenstock': ['birkenstock'],
  'Dr. Martens': ['dr martens', 'dr. martens'],
  'Crocs': ['crocs'],
  'The North Face': ['the north face', 'north face', 'tnf'],
  'Carhartt': ['carhartt'],
  'Stüssy': ['stussy', 'stüssy'],
  'Corteiz': ['corteiz', 'crtz'],
  'Trapstar': ['trapstar'],
  'Scuffers': ['scuffers'],
  'Nude Project': ['nude project'],
  'Essentials': ['essentials', 'fear of god'],
  'Syna World': ['syna world', 'syna'],
  'Supreme': ['supreme'],
  'Bape': ['bape', 'a bathing ape'],
  'Ralph Lauren': ['polo ralph lauren', 'ralph lauren'],
  'Tommy Hilfiger': ['tommy hilfiger', 'tommy'],
  'Lacoste': ['lacoste'],
  'Calvin Klein': ['calvin klein'],
  'Fred Perry': ['fred perry'],
  'Napapijri': ['napapijri'],
  'Stone Island': ['stone island'],
  'CP Company': ['cp company', 'c.p company', 'c.p. company'],
  'Zara': ['zara'],
  'Massimo Dutti': ['massimo dutti'],
  "Levi's": ['levis', "levi's"],
  'Gymshark': ['gymshark', 'gym shark'],
  "Arc'teryx": ['arcteryx', "arc'teryx"],
  'Patagonia': ['patagonia'],
  'Columbia': ['columbia'],
  'Champion': ['champion'],
  'Aimé Leon Dore': ['aime leon dore', 'aime leon dore'],
  'Denim Tears': ['denim tears'],
  'Kith': ['kith'],
  'Umbro': ['umbro'],
  'Hoodrich': ['hoodrich'],
  'Fake Gods': ['fake gods'],
  'Eme Studios': ['emestudios', 'eme studios'],
  'Mango': ['mango'],
  'Pull&Bear': ['pull&bear', 'pull and bear'],
  'Bershka': ['bershka'],
  'Saucony': ['saucony'],
  'Mizuno': ['mizuno'],
  'Under Armour': ['under armour'],
  'New Era': ['new era'],
  'Diesel': ['diesel', 'diésel'],
  'Gallery Dept': ['gallery dept'],
  'Rhude': ['rhude'],
  'Cold Culture': ['cold culture'],
  'Sp5der': ['sp5der', 'spider'],
  'Havaianas': ['havaianas'],
};

// Lujo, bolsos de diseñador y electrónica de marca: sin página de marca y
// el nombre se quita del título público (riesgo legal y de Google).
export const HIDDEN = [
  'louis vuitton', 'lv', 'gucci', 'prada', 'dior', 'chanel', 'balenciaga', 'acne studios', 'acne studio', 'acne',
  'golden goose', 'moncler', 'burberry', 'hermes', 'saint laurent', 'ysl', 'versace', 'fendi', 'loewe',
  'bottega veneta', 'bottega', 'miu miu', 'miumiu', 'celine', 'givenchy', 'valentino', 'alexander mcqueen', 'mcqueen',
  'off-white', 'off white', 'amiri', 'rick owens', 'chrome hearts', 'canada goose', 'rolex', 'cartier', 'casablanca',
  'jacquemus', 'ami paris', 'maison margiela', 'margiela', 'goyard', 'tiffany & co', 'tiffany', 'palm angels',
  'carolina herrera', 'zadig & voltaire', 'zadig', 'coach', 'guess', 'michael kors', 'rayban', 'ray-ban', 'ray ban',
  'tissot', 'audemars piguet', 'ap', 'swatch', 'apple', 'airpods', 'earpods', 'iphone', 'ipad', 'dyson', 'samsung', 'sony', 'playstation', 'nintendo', 'jbl', 'beats',
];

// Categorías: palabras clave (gana la que aparece antes en el título).
export const CATS = [
  { slug: 'zapatillas', name: 'Zapatillas', noun: 'Zapatillas', kw: ['zapatillas', 'zapatilla', 'sneakers', 'deportivas'] },
  { slug: 'zapatos-y-botas', name: 'Zapatos y botas', noun: 'Zapatos', kw: ['zapatos', 'zapato', 'botas', 'bota', 'botines', 'zuecos', 'zueco', 'chanclas', 'sandalias', 'mocasines', 'clog', 'adilette', 'slide', 'bailarinas'] },
  { slug: 'sudaderas', name: 'Sudaderas', noun: 'Sudadera', kw: ['sudadera', 'sudaderas', 'hoodie', 'half zip', 'half-zip'] },
  { slug: 'chaquetas-y-abrigos', name: 'Chaquetas y abrigos', noun: 'Chaqueta', kw: ['chaqueta', 'chaquetas', 'chaqueton', 'abrigo', 'cazadora', 'cortavientos', 'plumas', 'plumifero', 'parka', 'forro polar', 'blazer', 'chaleco', 'anorak', 'bomber', 'chaquetilla', 'polar', 'ma-1'] },
  { slug: 'jerseys-y-punto', name: 'Jerséis y punto', noun: 'Jersey', kw: ['jersey', 'jerseys', 'cardigan', 'punto', 'pullover'] },
  { slug: 'camisetas-y-polos', name: 'Camisetas y polos', noun: 'Camiseta', kw: ['camiseta', 'camisetas', 'polo', 'polos', 'camisa', 'camisas', 'blusa', 'top', 'manga larga', 'manga corta', 'equipacion', 'equipaciones', 'vestido'] },
  { slug: 'pantalones', name: 'Pantalones', noun: 'Pantalón', kw: ['pantalon', 'pantalones', 'vaquero', 'vaqueros', 'jogger', 'shorts', 'short', 'banador', 'banadores', 'leggings', 'falda', 'bermuda', 'calzonas', 'jeans'] },
  { slug: 'chandals-y-conjuntos', name: 'Chándals y conjuntos', noun: 'Conjunto', kw: ['conjunto', 'conjuntos', 'chandal', 'tracksuit'] },
  { slug: 'bolsos-y-mochilas', name: 'Bolsos y mochilas', noun: 'Bolso', kw: ['bolso', 'bolsos', 'mochila', 'cartera', 'rinonera', 'bandolera', 'maleta', 'neceser', 'tote', 'bolsa'] },
  { slug: 'accesorios', name: 'Accesorios', noun: 'Accesorio', kw: ['gorro', 'gorra', 'bufanda', 'cinturon', 'gafas', 'reloj', 'guantes', 'calcetines', 'pasamontanas', 'collar', 'pulsera', 'anillo', 'calzoncillo', 'calzoncillos', 'boxer', 'pendientes', 'llavero', 'gorras', 'relojes', 'correas', 'pulseras', 'colgantes', 'anillos', 'termo'] },
  { slug: 'electronica-y-belleza', name: 'Electrónica y belleza', noun: 'Producto', kw: ['auriculares', 'airpods', 'altavoz', 'secador', 'cascos', 'smartwatch', 'consola', 'cargador', 'plancha', 'perfume', 'colonia', 'jbl', 'dyson', 'mando', 'mandos', 'ps5', 'altavoces', 'camara', 'earpods'] },
];

// Modelos de zapatilla sin la palabra "zapatillas" en el post
export const SHOE_MODELS = ['sl72', 'sl 72', 'tokyo', 'stadt', 'knu skool', 'cloud', 'stan smith', 'purechill', 'amsterdam', 'badbo', 'taekwondo', 'teakwondo', 'grand court', 'wales bonner', 'hylane', 'bali', 'forum', 'vl court', 'jabbar', 'f50', 'predator', 'response', 'zx ', 'mind 001', 'initiator', 'react vision', 'climacool', 'runvista', 'hand 2', 'filmore', 'ballerina', 'challenger', 'progrid', 'pro grid', 'wave ', 'racer', 'jordan 1', 'samba', 'spezial', 'gazelle', 'yeezy', 'p6000', 'serrano', 'sclaw', 'country og', 'gel ', 'gel-', 'adizero', 'adi racer', 'vs jog', 'xt-6', 'xt6', 'superstar', 'ballstar', 'mid star', 'soul star', 'all star', 'clifton', 'campus', 'dunk', 'air max', 'air force', 'cortez', 'metallic series', 'altamesa', 'anfu', '9060', '2002r', ' 550', ' 530', 'mexico 66', 'speedcross', 'tn ', 'old skool', 'chuck', 'handball', 'samba'];

// Marca sin palabra de categoría → categoría por defecto
export const BRAND_DEFAULT_CAT = { 'crocs': 'zapatos-y-botas', 'birkenstock': 'zapatos-y-botas', 'havaianas': 'zapatos-y-botas', 'ugg': 'zapatos-y-botas', 'vans': 'zapatillas', 'converse': 'zapatillas', 'saucony': 'zapatillas', 'mizuno': 'zapatillas', 'new balance': 'zapatillas', 'tissot': 'accesorios', 'swatch': 'accesorios', 'ap': 'accesorios', 'audemars piguet': 'accesorios', 'golden goose': 'zapatillas', 'hoka': 'zapatillas', 'salomon': 'zapatillas', 'onitsuka tiger': 'zapatillas', 'asics': 'zapatillas', 'veja': 'zapatillas', 'jbl': 'electronica-y-belleza', 'apple': 'electronica-y-belleza', 'dyson': 'electronica-y-belleza' };
