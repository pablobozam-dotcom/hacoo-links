// Traduce los títulos del canal (español) a fr / en / it / de / pt.
// 1) Diccionario propio de prendas (gratis, instantáneo).
// 2) Si queda alguna palabra sin traducir y existe DEEPL_API_KEY, se usa DeepL (con caché en data/translations.json).
import fs from 'node:fs/promises';
import path from 'node:path';
import { norm } from './classify.mjs';
import { BRANDS } from '../config.mjs';

const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const CACHE_FILE = path.join(ROOT, 'data', 'translations.json');

// clave = frase en español normalizada (minúsculas, sin tildes). Más larga primero al aplicar.
const D = {
  fr: {
    'camisas manga corta': 'Chemises manches courtes', 'manga corta': 'manches courtes', 'manga larga': 'T-shirt manches longues', 'sin mangas': 'sans manches', 'sin manga': 'sans manches', 'camisas': 'Chemises', 'camisetas': 'T-shirts', 'polos': 'Polos', 'gorras': 'Casquettes', 'zueco': 'Sabot', 'calzoncillos': 'Caleçons', 'sudaderas sin capucha': 'Sweats sans capuche', 'sin capucha': 'sans capuche', 'de cuero': 'en cuir', 'cuero': 'cuir', 'ante': 'daim', 'invierno': 'hiver', 'bomber': 'bomber', 'chaquetilla': 'Petite veste', 'varios modelos': 'plusieurs modèles', 'varios estilos': 'plusieurs styles', 'todos los colores': 'toutes les couleurs', 'varios equipos': 'plusieurs équipes', 'futbol': 'foot', 'de deporte': 'de sport', 'con y sin reflectante': 'avec ou sans réfléchissant', 'para entrada de tipo c': 'pour prise USB-C', 'punto': 'maille', 'de pana': 'en velours côtelé', 'lista': 'Liste', 'bermuda': 'Bermuda', 'calzonas': 'Short', 'banadores': 'Maillots de bain', 'relojes': 'Montres', 'bolsa de viaje': 'Sac de voyage', 'bolsa': 'Sac', 'mando': 'Manette', 'mandos': 'Manettes', 'altavoces': 'Enceintes', 'vestido': 'Robe', 'equipacion': 'Maillot', 'equipaciones': 'Maillots', 'entrenamiento': 'entraînement', 'cortas': 'courtes', 'baratos': 'pas chers', 
    'zapatillas': 'Baskets', 'zapatilla': 'Basket', 'zapatos': 'Chaussures', 'zapato': 'Chaussure', 'botas de invierno': "Bottes d'hiver", 'botas': 'Bottes', 'botines': 'Bottines', 'zuecos': 'Sabots', 'chanclas': 'Claquettes', 'sandalias': 'Sandales',
    'sudadera con capucha': 'Sweat à capuche', 'sudadera zip': 'Sweat zippé', 'sudadera half zip': 'Sweat demi-zip', 'sudadera desgastada': 'Sweat délavé', 'sudadera': 'Sweat', 'sudaderas': 'Sweats', 'hoodie': 'Hoodie',
    'chaqueta de punto': 'Gilet en maille', 'chaqueta de piel': 'Veste en cuir', 'chaqueta de ante': 'Veste en daim', 'chaqueta vaquera': 'Veste en jean', 'chaqueta pana': 'Veste en velours côtelé', 'chaqueta retro': 'Veste rétro', 'chaqueta': 'Veste', 'chaquetas': 'Vestes',
    'chaqueton': 'Doudoune', 'abrigo': 'Manteau', 'cazadora de cuero': 'Blouson en cuir', 'cazadora': 'Blouson', 'cortavientos': 'Coupe-vent', 'plumas': 'Doudoune', 'parka': 'Parka', 'forro polar': 'Polaire', 'blazer': 'Blazer', 'chaleco': 'Gilet',
    'jersey de punto': 'Pull en maille', 'jersey de rombos': 'Pull à losanges', 'jersey de mujer': 'Pull femme', 'jersey': 'Pull', 'cardigan': 'Cardigan',
    'camiseta manga larga': 'T-shirt manches longues', 'camiseta gym': 'T-shirt de sport', 'camiseta': 'T-shirt', 'polo manga larga': 'Polo manches longues', 'polo': 'Polo', 'camisa': 'Chemise', 'blusa bordada': 'Blouse brodée', 'blusa': 'Blouse', 'top': 'Top',
    'pantalon de chandal': 'Pantalon de jogging', 'pantalon chandal': 'Pantalon de jogging', 'pantalones vaqueros': 'Jean', 'pantalon vaquero': 'Jean', 'vaqueros': 'Jean', 'pantalones': 'Pantalon', 'pantalon': 'Pantalon', 'shorts': 'Short', 'banador': 'Maillot de bain', 'falda': 'Jupe', 'calzoncillo': 'Caleçon', 'calcetines': 'Chaussettes',
    'chandal': 'Survêtement', 'conjunto': 'Ensemble', 'conjuntos': 'Ensembles',
    'bolso de piel': 'Sac en cuir', 'bolso': 'Sac', 'bolsos': 'Sacs', 'mochila': 'Sac à dos', 'cartera': 'Portefeuille', 'rinonera': 'Sacoche banane', 'bandolera': 'Sacoche', 'maleta': 'Valise',
    'gafas de sol': 'Lunettes de soleil', 'gafas': 'Lunettes', 'gorro': 'Bonnet', 'gorra': 'Casquette', 'bufanda': 'Écharpe', 'cinturon': 'Ceinture', 'guantes': 'Gants', 'pasamontanas': 'Cagoule', 'reloj': 'Montre', 'collar': 'Collier', 'pulsera': 'Bracelet',
    'secador': 'Sèche-cheveux', 'altavoz': 'Enceinte', 'auriculares': 'Écouteurs', 'perfume': 'Parfum', 'producto': 'Produit',
    'con cremallera': 'zippé', 'de mujer': 'femme', 'mujer': 'femme', 'hombre': 'homme', 'nino': 'enfant', 'retro': 'rétro', 'nuevo': 'nouveau', 'nuevos': 'nouveaux', 'mundial': 'Coupe du monde', 'espana': 'Espagne', 'ano nuevo': 'Nouvel An', 'animal print': 'imprimé animal', 'desgastada': 'délavé', 'de piel': 'en cuir', 'de punto': 'en maille', 'de invierno': "d'hiver", 'altas y bajas': 'montantes et basses', 'venta oculta': 'vente cachée',
    'varios colores': 'plusieurs couleurs', 'nuevos colores': 'nouvelles couleurs', 'colores': 'couleurs', 'varios tipos': 'plusieurs modèles', 'en varios colores': 'en plusieurs couleurs', 'y': 'et', 'de': 'de', 'con': 'avec', 'en': 'en',
  },
  de: {
    'camisas manga corta': 'Kurzarmhemden', 'manga corta': 'kurzarm', 'manga larga': 'Longsleeve', 'sin mangas': 'ärmellos', 'sin manga': 'ärmellos', 'camisas': 'Hemden', 'camisetas': 'T-Shirts', 'polos': 'Poloshirts', 'gorras': 'Caps', 'zueco': 'Clog', 'calzoncillos': 'Boxershorts', 'sudaderas sin capucha': 'Sweatshirts ohne Kapuze', 'sin capucha': 'ohne Kapuze', 'de cuero': 'aus Leder', 'cuero': 'Leder', 'ante': 'Wildleder', 'invierno': 'Winter', 'bomber': 'Bomber', 'chaquetilla': 'Kurzjacke', 'varios modelos': 'mehrere Modelle', 'varios estilos': 'mehrere Styles', 'todos los colores': 'alle Farben', 'varios equipos': 'mehrere Teams', 'futbol': 'Fußball', 'de deporte': 'Sport', 'con y sin reflectante': 'mit und ohne Reflektor', 'para entrada de tipo c': 'für USB-C', 'punto': 'Strick', 'de pana': 'aus Cord', 'lista': 'Liste', 'bermuda': 'Bermudashorts', 'calzonas': 'Shorts', 'banadores': 'Badehosen', 'relojes': 'Uhren', 'bolsa de viaje': 'Reisetasche', 'bolsa': 'Tasche', 'mando': 'Controller', 'mandos': 'Controller', 'altavoces': 'Lautsprecher', 'vestido': 'Kleid', 'equipacion': 'Trikot', 'equipaciones': 'Trikots', 'entrenamiento': 'Training', 'cortas': 'kurz', 'baratos': 'günstig', 
    'zapatillas': 'Sneaker', 'zapatilla': 'Sneaker', 'zapatos': 'Schuhe', 'zapato': 'Schuh', 'botas de invierno': 'Winterstiefel', 'botas': 'Stiefel', 'botines': 'Stiefeletten', 'zuecos': 'Clogs', 'chanclas': 'Badelatschen', 'sandalias': 'Sandalen',
    'sudadera con capucha': 'Kapuzenpullover', 'sudadera zip': 'Zip-Hoodie', 'sudadera half zip': 'Half-Zip-Sweatshirt', 'sudadera desgastada': 'Sweatshirt Washed', 'sudadera': 'Sweatshirt', 'sudaderas': 'Sweatshirts', 'hoodie': 'Hoodie',
    'chaqueta de punto': 'Strickjacke', 'chaqueta de piel': 'Lederjacke', 'chaqueta de ante': 'Wildlederjacke', 'chaqueta vaquera': 'Jeansjacke', 'chaqueta pana': 'Cordjacke', 'chaqueta retro': 'Retro-Jacke', 'chaqueta': 'Jacke', 'chaquetas': 'Jacken',
    'chaqueton': 'Daunenjacke', 'abrigo': 'Mantel', 'cazadora de cuero': 'Lederjacke', 'cazadora': 'Blouson', 'cortavientos': 'Windbreaker', 'plumas': 'Daunenjacke', 'parka': 'Parka', 'forro polar': 'Fleecejacke', 'blazer': 'Blazer', 'chaleco': 'Weste',
    'jersey de punto': 'Strickpullover', 'jersey de rombos': 'Pullover mit Rautenmuster', 'jersey de mujer': 'Damenpullover', 'jersey': 'Pullover', 'cardigan': 'Cardigan',
    'camiseta manga larga': 'Longsleeve', 'camiseta gym': 'Gym-Shirt', 'camiseta': 'T-Shirt', 'polo manga larga': 'Langarm-Polo', 'polo': 'Poloshirt', 'camisa': 'Hemd', 'blusa bordada': 'Bestickte Bluse', 'blusa': 'Bluse', 'top': 'Top',
    'pantalon de chandal': 'Jogginghose', 'pantalon chandal': 'Jogginghose', 'pantalones vaqueros': 'Jeans', 'pantalon vaquero': 'Jeans', 'vaqueros': 'Jeans', 'pantalones': 'Hose', 'pantalon': 'Hose', 'shorts': 'Shorts', 'banador': 'Badehose', 'falda': 'Rock', 'calzoncillo': 'Boxershorts', 'calcetines': 'Socken',
    'chandal': 'Trainingsanzug', 'conjunto': 'Set', 'conjuntos': 'Sets',
    'bolso de piel': 'Ledertasche', 'bolso': 'Tasche', 'bolsos': 'Taschen', 'mochila': 'Rucksack', 'cartera': 'Geldbörse', 'rinonera': 'Bauchtasche', 'bandolera': 'Umhängetasche', 'maleta': 'Koffer',
    'gafas de sol': 'Sonnenbrille', 'gafas': 'Brille', 'gorro': 'Mütze', 'gorra': 'Cap', 'bufanda': 'Schal', 'cinturon': 'Gürtel', 'guantes': 'Handschuhe', 'pasamontanas': 'Sturmhaube', 'reloj': 'Uhr', 'collar': 'Halskette', 'pulsera': 'Armband',
    'secador': 'Föhn', 'altavoz': 'Lautsprecher', 'auriculares': 'Kopfhörer', 'perfume': 'Parfüm', 'producto': 'Produkt',
    'con cremallera': 'mit Reißverschluss', 'de mujer': 'Damen', 'mujer': 'Damen', 'hombre': 'Herren', 'nino': 'Kinder', 'retro': 'Retro', 'nuevo': 'neu', 'nuevos': 'neue', 'mundial': 'WM', 'espana': 'Spanien', 'ano nuevo': 'Neujahr', 'animal print': 'Animal-Print', 'desgastada': 'Washed', 'de piel': 'aus Leder', 'de punto': 'Strick', 'de invierno': 'Winter', 'altas y bajas': 'High und Low', 'venta oculta': 'versteckter Verkauf',
    'varios colores': 'mehrere Farben', 'nuevos colores': 'neue Farben', 'colores': 'Farben', 'varios tipos': 'mehrere Modelle', 'en varios colores': 'in mehreren Farben', 'y': 'und', 'de': 'von', 'con': 'mit', 'en': 'in',
  },
  en: {
    'camisas manga corta': 'Short sleeve shirts', 'manga corta': 'short sleeve', 'manga larga': 'long sleeve', 'sin mangas': 'sleeveless', 'sin manga': 'sleeveless', 'camisas': 'Shirts', 'camisetas': 'T-shirts', 'polos': 'Polo shirts', 'gorras': 'Caps', 'zueco': 'Clog', 'calzoncillos': 'Boxers', 'sudaderas sin capucha': 'Sweatshirts without hood', 'sin capucha': 'without hood', 'de cuero': 'leather', 'cuero': 'leather', 'ante': 'suede', 'invierno': 'winter', 'bomber': 'bomber', 'chaquetilla': 'Short jacket', 'varios modelos': 'several styles', 'varios estilos': 'several styles', 'todos los colores': 'all colours', 'varios equipos': 'several teams', 'futbol': 'football', 'de deporte': 'sports', 'con y sin reflectante': 'with or without reflective', 'para entrada de tipo c': 'for USB-C', 'punto': 'knit', 'de pana': 'corduroy', 'lista': 'List', 'bermuda': 'Bermuda', 'calzonas': 'Shorts', 'banadores': 'Swim shorts', 'relojes': 'Watches', 'bolsa de viaje': 'Travel bag', 'bolsa': 'Bag', 'mando': 'Controller', 'mandos': 'Controllers', 'altavoces': 'Speakers', 'vestido': 'Dress', 'equipacion': 'Kit', 'equipaciones': 'Kits', 'entrenamiento': 'training', 'cortas': 'short', 'baratos': 'cheap',
    'zapatillas': 'Sneakers', 'zapatilla': 'Sneaker', 'zapatos': 'Shoes', 'zapato': 'Shoe', 'botas de invierno': 'Winter boots', 'botas': 'Boots', 'botines': 'Ankle boots', 'zuecos': 'Clogs', 'chanclas': 'Slides', 'sandalias': 'Sandals',
    'sudadera con capucha': 'Hoodie', 'sudadera zip': 'Zip hoodie', 'sudadera half zip': 'Half-zip sweatshirt', 'sudadera desgastada': 'Washed sweatshirt', 'sudadera': 'Sweatshirt', 'sudaderas': 'Sweatshirts', 'hoodie': 'Hoodie',
    'chaqueta de punto': 'Knit cardigan', 'chaqueta de piel': 'Leather jacket', 'chaqueta de ante': 'Suede jacket', 'chaqueta vaquera': 'Denim jacket', 'chaqueta pana': 'Corduroy jacket', 'chaqueta retro': 'Retro jacket', 'chaqueta': 'Jacket', 'chaquetas': 'Jackets',
    'chaqueton': 'Puffer jacket', 'abrigo': 'Coat', 'cazadora de cuero': 'Leather jacket', 'cazadora': 'Jacket', 'cortavientos': 'Windbreaker', 'plumas': 'Puffer jacket', 'parka': 'Parka', 'forro polar': 'Fleece', 'blazer': 'Blazer', 'chaleco': 'Vest',
    'jersey de punto': 'Knit sweater', 'jersey de rombos': 'Argyle sweater', 'jersey de mujer': "Women's sweater", 'jersey': 'Sweater', 'cardigan': 'Cardigan',
    'camiseta manga larga': 'Long sleeve T-shirt', 'camiseta gym': 'Gym T-shirt', 'camiseta': 'T-shirt', 'polo manga larga': 'Long sleeve polo', 'polo': 'Polo', 'camisa': 'Shirt', 'blusa bordada': 'Embroidered blouse', 'blusa': 'Blouse', 'top': 'Top',
    'pantalon de chandal': 'Joggers', 'pantalon chandal': 'Joggers', 'pantalones vaqueros': 'Jeans', 'pantalon vaquero': 'Jeans', 'vaqueros': 'Jeans', 'pantalones': 'Trousers', 'pantalon': 'Trousers', 'shorts': 'Shorts', 'banador': 'Swim shorts', 'falda': 'Skirt', 'calzoncillo': 'Boxer', 'calcetines': 'Socks',
    'chandal': 'Tracksuit', 'conjunto': 'Set', 'conjuntos': 'Sets',
    'bolso de piel': 'Leather bag', 'bolso': 'Bag', 'bolsos': 'Bags', 'mochila': 'Backpack', 'cartera': 'Wallet', 'rinonera': 'Belt bag', 'bandolera': 'Crossbody bag', 'maleta': 'Suitcase',
    'gafas de sol': 'Sunglasses', 'gafas': 'Glasses', 'gorro': 'Beanie', 'gorra': 'Cap', 'bufanda': 'Scarf', 'cinturon': 'Belt', 'guantes': 'Gloves', 'pasamontanas': 'Balaclava', 'reloj': 'Watch', 'collar': 'Necklace', 'pulsera': 'Bracelet',
    'secador': 'Hair dryer', 'altavoz': 'Speaker', 'auriculares': 'Headphones', 'perfume': 'Perfume', 'producto': 'Product',
    'con cremallera': 'zip-up', 'de mujer': "women's", 'mujer': "women's", 'hombre': "men's", 'nino': 'kids', 'retro': 'retro', 'nuevo': 'new', 'nuevos': 'new', 'mundial': 'World Cup', 'espana': 'Spain', 'ano nuevo': 'New Year', 'animal print': 'animal print', 'desgastada': 'washed', 'de piel': 'leather', 'de punto': 'knit', 'de invierno': 'winter', 'altas y bajas': 'high and low', 'venta oculta': 'hidden sale',
    'varios colores': 'several colours', 'nuevos colores': 'new colours', 'colores': 'colours', 'varios tipos': 'several styles', 'en varios colores': 'in several colours', 'y': 'and', 'de': '', 'con': 'with', 'en': 'in',
  },
  it: {
    'camisas manga corta': 'Camicie a maniche corte', 'manga corta': 'maniche corte', 'manga larga': 'manica lunga', 'sin mangas': 'senza maniche', 'sin manga': 'senza maniche', 'camisas': 'Camicie', 'camisetas': 'T-shirt', 'polos': 'Polo', 'gorras': 'Cappellini', 'zueco': 'Zoccolo', 'calzoncillos': 'Boxer', 'sudaderas sin capucha': 'Felpe senza cappuccio', 'sin capucha': 'senza cappuccio', 'de cuero': 'in pelle', 'cuero': 'pelle', 'ante': 'camoscio', 'invierno': 'inverno', 'bomber': 'bomber', 'chaquetilla': 'Giacchetto', 'varios modelos': 'vari modelli', 'varios estilos': 'vari stili', 'todos los colores': 'tutti i colori', 'varios equipos': 'varie squadre', 'futbol': 'calcio', 'de deporte': 'sportivo', 'con y sin reflectante': 'con o senza riflettente', 'para entrada de tipo c': 'per USB-C', 'punto': 'maglia', 'de pana': 'in velluto a coste', 'lista': 'Elenco', 'bermuda': 'Bermuda', 'calzonas': 'Pantaloncini', 'banadores': 'Costumi da bagno', 'relojes': 'Orologi', 'bolsa de viaje': 'Borsone', 'bolsa': 'Borsa', 'mando': 'Controller', 'mandos': 'Controller', 'altavoces': 'Casse', 'vestido': 'Vestito', 'equipacion': 'Maglia', 'equipaciones': 'Maglie', 'entrenamiento': 'allenamento', 'cortas': 'corti', 'baratos': 'economici',
    'zapatillas': 'Sneakers', 'zapatilla': 'Sneaker', 'zapatos': 'Scarpe', 'zapato': 'Scarpa', 'botas de invierno': 'Stivali invernali', 'botas': 'Stivali', 'botines': 'Stivaletti', 'zuecos': 'Zoccoli', 'chanclas': 'Ciabatte', 'sandalias': 'Sandali',
    'sudadera con capucha': 'Felpa con cappuccio', 'sudadera zip': 'Felpa con zip', 'sudadera half zip': 'Felpa half zip', 'sudadera desgastada': 'Felpa vintage', 'sudadera': 'Felpa', 'sudaderas': 'Felpe', 'hoodie': 'Hoodie',
    'chaqueta de punto': 'Cardigan in maglia', 'chaqueta de piel': 'Giacca in pelle', 'chaqueta de ante': 'Giacca in camoscio', 'chaqueta vaquera': 'Giacca di jeans', 'chaqueta pana': 'Giacca in velluto', 'chaqueta retro': 'Giacca retrò', 'chaqueta': 'Giacca', 'chaquetas': 'Giacche',
    'chaqueton': 'Piumino', 'abrigo': 'Cappotto', 'cazadora de cuero': 'Giubbotto in pelle', 'cazadora': 'Giubbotto', 'cortavientos': 'Antivento', 'plumas': 'Piumino', 'parka': 'Parka', 'forro polar': 'Pile', 'blazer': 'Blazer', 'chaleco': 'Gilet',
    'jersey de punto': 'Maglione in maglia', 'jersey de rombos': 'Maglione a rombi', 'jersey de mujer': 'Maglione donna', 'jersey': 'Maglione', 'cardigan': 'Cardigan',
    'camiseta manga larga': 'T-shirt a manica lunga', 'camiseta gym': 'T-shirt sportiva', 'camiseta': 'T-shirt', 'polo manga larga': 'Polo a manica lunga', 'polo': 'Polo', 'camisa': 'Camicia', 'blusa bordada': 'Camicetta ricamata', 'blusa': 'Camicetta', 'top': 'Top',
    'pantalon de chandal': 'Pantaloni della tuta', 'pantalon chandal': 'Pantaloni della tuta', 'pantalones vaqueros': 'Jeans', 'pantalon vaquero': 'Jeans', 'vaqueros': 'Jeans', 'pantalones': 'Pantaloni', 'pantalon': 'Pantaloni', 'shorts': 'Pantaloncini', 'banador': 'Costume da bagno', 'falda': 'Gonna', 'calzoncillo': 'Boxer', 'calcetines': 'Calze',
    'chandal': 'Tuta', 'conjunto': 'Completo', 'conjuntos': 'Completi',
    'bolso de piel': 'Borsa in pelle', 'bolso': 'Borsa', 'bolsos': 'Borse', 'mochila': 'Zaino', 'cartera': 'Portafoglio', 'rinonera': 'Marsupio', 'bandolera': 'Tracolla', 'maleta': 'Valigia',
    'gafas de sol': 'Occhiali da sole', 'gafas': 'Occhiali', 'gorro': 'Berretto', 'gorra': 'Cappellino', 'bufanda': 'Sciarpa', 'cinturon': 'Cintura', 'guantes': 'Guanti', 'pasamontanas': 'Passamontagna', 'reloj': 'Orologio', 'collar': 'Collana', 'pulsera': 'Bracciale',
    'secador': 'Asciugacapelli', 'altavoz': 'Cassa', 'auriculares': 'Auricolari', 'perfume': 'Profumo', 'producto': 'Prodotto',
    'con cremallera': 'con zip', 'de mujer': 'donna', 'mujer': 'donna', 'hombre': 'uomo', 'nino': 'bambino', 'retro': 'retrò', 'nuevo': 'nuovo', 'nuevos': 'nuovi', 'mundial': 'Mondiale', 'espana': 'Spagna', 'ano nuevo': 'Capodanno', 'animal print': 'animalier', 'desgastada': 'vintage', 'de piel': 'in pelle', 'de punto': 'in maglia', 'de invierno': 'invernale', 'altas y bajas': 'alte e basse', 'venta oculta': 'vendita nascosta',
    'varios colores': 'vari colori', 'nuevos colores': 'nuovi colori', 'colores': 'colori', 'varios tipos': 'vari modelli', 'en varios colores': 'in vari colori', 'y': 'e', 'de': 'di', 'con': 'con', 'en': 'in',
  },
  pt: {
    'camisas manga corta': 'Camisas de manga curta', 'manga corta': 'manga curta', 'manga larga': 'Manga comprida', 'sin mangas': 'sem mangas', 'sin manga': 'sem mangas', 'camisas': 'Camisas', 'camisetas': 'T-shirts', 'polos': 'Polos', 'gorras': 'Bonés', 'zueco': 'Soca', 'calzoncillos': 'Boxers', 'sudaderas sin capucha': 'Sweats sem capuz', 'sin capucha': 'sem capuz', 'de cuero': 'de couro', 'cuero': 'couro', 'ante': 'camurça', 'invierno': 'inverno', 'bomber': 'bomber', 'chaquetilla': 'Casaco curto', 'varios modelos': 'vários modelos', 'varios estilos': 'vários estilos', 'todos los colores': 'todas as cores', 'varios equipos': 'várias equipas', 'futbol': 'futebol', 'de deporte': 'de desporto', 'con y sin reflectante': 'com e sem refletor', 'para entrada de tipo c': 'para USB-C', 'punto': 'malha', 'de pana': 'de bombazina', 'lista': 'Lista', 'bermuda': 'Bermudas', 'calzonas': 'Calções', 'banadores': 'Calções de banho', 'relojes': 'Relógios', 'bolsa de viaje': 'Saco de viagem', 'bolsa': 'Saco', 'mando': 'Comando', 'mandos': 'Comandos', 'altavoces': 'Colunas', 'vestido': 'Vestido', 'equipacion': 'Equipamento', 'equipaciones': 'Equipamentos', 'entrenamiento': 'treino', 'cortas': 'curtas', 'baratos': 'baratos', 
    'zapatillas': 'Sapatilhas', 'zapatilla': 'Sapatilha', 'zapatos': 'Sapatos', 'zapato': 'Sapato', 'botas de invierno': 'Botas de inverno', 'botas': 'Botas', 'botines': 'Botins', 'zuecos': 'Socas', 'chanclas': 'Chinelos', 'sandalias': 'Sandálias',
    'sudadera con capucha': 'Sweat com capuz', 'sudadera zip': 'Sweat com fecho', 'sudadera half zip': 'Sweat meio fecho', 'sudadera desgastada': 'Sweat desgastada', 'sudadera': 'Sweat', 'sudaderas': 'Sweats', 'hoodie': 'Hoodie',
    'chaqueta de punto': 'Casaco de malha', 'chaqueta de piel': 'Casaco de pele', 'chaqueta de ante': 'Casaco de camurça', 'chaqueta vaquera': 'Casaco de ganga', 'chaqueta pana': 'Casaco de bombazina', 'chaqueta retro': 'Casaco retro', 'chaqueta': 'Casaco', 'chaquetas': 'Casacos',
    'chaqueton': 'Blusão acolchoado', 'abrigo': 'Sobretudo', 'cazadora de cuero': 'Blusão de couro', 'cazadora': 'Blusão', 'cortavientos': 'Corta-vento', 'plumas': 'Kispo', 'parka': 'Parka', 'forro polar': 'Polar', 'blazer': 'Blazer', 'chaleco': 'Colete',
    'jersey de punto': 'Camisola de malha', 'jersey de rombos': 'Camisola aos losangos', 'jersey de mujer': 'Camisola de mulher', 'jersey': 'Camisola', 'cardigan': 'Cardigã',
    'camiseta manga larga': 'T-shirt de manga comprida', 'camiseta gym': 'T-shirt de ginásio', 'camiseta': 'T-shirt', 'polo manga larga': 'Polo de manga comprida', 'polo': 'Polo', 'camisa': 'Camisa', 'blusa bordada': 'Blusa bordada', 'blusa': 'Blusa', 'top': 'Top',
    'pantalon de chandal': 'Calças de fato de treino', 'pantalon chandal': 'Calças de fato de treino', 'pantalones vaqueros': 'Calças de ganga', 'pantalon vaquero': 'Calças de ganga', 'vaqueros': 'Calças de ganga', 'pantalones': 'Calças', 'pantalon': 'Calças', 'shorts': 'Calções', 'banador': 'Calções de banho', 'falda': 'Saia', 'calzoncillo': 'Boxers', 'calcetines': 'Meias',
    'chandal': 'Fato de treino', 'conjunto': 'Conjunto', 'conjuntos': 'Conjuntos',
    'bolso de piel': 'Mala de pele', 'bolso': 'Mala', 'bolsos': 'Malas', 'mochila': 'Mochila', 'cartera': 'Carteira', 'rinonera': 'Bolsa de cintura', 'bandolera': 'Bolsa a tiracolo', 'maleta': 'Mala de viagem',
    'gafas de sol': 'Óculos de sol', 'gafas': 'Óculos', 'gorro': 'Gorro', 'gorra': 'Boné', 'bufanda': 'Cachecol', 'cinturon': 'Cinto', 'guantes': 'Luvas', 'pasamontanas': 'Passa-montanhas', 'reloj': 'Relógio', 'collar': 'Colar', 'pulsera': 'Pulseira',
    'secador': 'Secador', 'altavoz': 'Coluna', 'auriculares': 'Auriculares', 'perfume': 'Perfume', 'producto': 'Produto',
    'con cremallera': 'com fecho', 'de mujer': 'de mulher', 'mujer': 'mulher', 'hombre': 'homem', 'nino': 'criança', 'retro': 'retro', 'nuevo': 'novo', 'nuevos': 'novos', 'mundial': 'Mundial', 'espana': 'Espanha', 'ano nuevo': 'Ano Novo', 'animal print': 'padrão animal', 'desgastada': 'desgastada', 'de piel': 'de pele', 'de punto': 'de malha', 'de invierno': 'de inverno', 'altas y bajas': 'altas e baixas', 'venta oculta': 'venda oculta',
    'varios colores': 'várias cores', 'nuevos colores': 'novas cores', 'colores': 'cores', 'varios tipos': 'vários modelos', 'en varios colores': 'em várias cores', 'y': 'e', 'de': 'de', 'con': 'com', 'en': 'em',
  },
};

// palabras en español que delatan una traducción incompleta (si siguen ahí, se intenta DeepL)
const SPANISH_HINT = /\b(con|para|manga|larga|corta|nuevo|nueva|varios|colores|mujer|hombre|piel|punto|invierno|verano|bordad[ao]|desgastad[ao]|rombos|cuero|pana|sin|los|las)\b/i;

const sorted = Object.fromEntries(Object.entries(D).map(([l, d]) => [l, Object.entries(d).sort((a, b) => b[0].split(' ').length - a[0].split(' ').length || b[0].length - a[0].length)]));
const PROPER = new Set(['Spain', 'Spagna', 'New Year', 'Capodanno', 'World Cup', 'Mondiale', 'Espagne', 'Espanha', 'Nouvel An', 'Ano Novo', 'Coupe du monde', 'Mundial']);
const esc = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

export function dictTranslate(title, lang, brand) {
  if (lang === 'es' || !D[lang]) return { text: title, complete: true };
  // protege marca y nombres de modelo (palabras con mayúscula que no están en el diccionario)
  let out = ' ' + title + ' ';
  const keep = [];
  const names = brand ? [brand, ...(BRANDS[brand] || [])].sort((a, b) => b.length - a.length) : [];
  for (const n of names) out = out.replace(new RegExp(`(?<![\\p{L}])${esc(n)}(?![\\p{L}])`, 'giu'), (m) => { keep.push(m); return ` §${keep.length - 1}§ `; });
  for (const [es, tr] of sorted[lang]) {
    const re = new RegExp(`(^|[\\s(+])(${es.split(' ').map((w) => w.split('').map((ch) => ({ a: '[aá]', e: '[eé]', i: '[ií]', o: '[oó]', u: '[uúü]', n: '[nñ]' }[ch] || esc(ch))).join('')).join('\\s+')})(?=[\\s),.]|$)`, 'gi');
    out = out.replace(re, (m, pre, w) => {
      const up = w[0] === w[0].toUpperCase() && w[0] !== w[0].toLowerCase();
      const v = lang === 'de' || PROPER.has(tr) ? tr : up ? tr.charAt(0).toUpperCase() + tr.slice(1) : tr.charAt(0).toLowerCase() + tr.slice(1);
      keep.push(v); return `${pre}§${keep.length - 1}§`;
    });
  }
  const rest = out.replace(/§\d+§/g, ' ');
  const complete = !SPANISH_HINT.test(norm(rest));
  out = out.replace(/§(\d+)§/g, (_, i) => keep[+i]).replace(/\s{2,}/g, ' ').replace(/\(\s+/g, '(').replace(/\s+\)/g, ')').trim();
  // "Pull femme" queda bien; capitaliza la primera letra
  out = out.charAt(0).toUpperCase() + out.slice(1);
  return { text: out, complete };
}

let cache = null;
async function loadCache() {
  if (cache) return cache;
  try { cache = JSON.parse(await fs.readFile(CACHE_FILE, 'utf8')); } catch { cache = {}; }
  return cache;
}
export async function saveCache() { if (cache) { await fs.mkdir(path.dirname(CACHE_FILE), { recursive: true }); await fs.writeFile(CACHE_FILE, JSON.stringify(cache)); } }

const DEEPL_LANG = { fr: 'FR', en: 'EN-GB', it: 'IT', de: 'DE', pt: 'PT-PT' };
async function deepl(texts, lang) {
  const key = process.env.DEEPL_API_KEY;
  if (!key || !texts.length) return null;
  const host = key.endsWith(':fx') ? 'api-free.deepl.com' : 'api.deepl.com';
  const r = await fetch(`https://${host}/v2/translate`, { method: 'POST', headers: { Authorization: `DeepL-Auth-Key ${key}`, 'Content-Type': 'application/json' }, body: JSON.stringify({ text: texts, source_lang: 'ES', target_lang: DEEPL_LANG[lang], preserve_formatting: true }) });
  if (!r.ok) { console.warn('DeepL', r.status); return null; }
  return (await r.json()).translations.map((t) => t.text);
}

// Traduce una lista de {key, title, brand}. Devuelve Map key → título traducido.
export async function translateAll(items, lang) {
  const out = new Map();
  if (lang === 'es') { for (const it of items) out.set(it.key, it.title); return out; }
  const c = await loadCache(); c[lang] ||= {};
  const pending = [];
  for (const it of items) {
    if (c[lang][it.title]) { out.set(it.key, c[lang][it.title]); continue; }
    const d = dictTranslate(it.title, lang, it.brand);
    out.set(it.key, d.text);
    if (!d.complete) pending.push(it);
  }
  for (let i = 0; i < pending.length; i += 50) {
    const batch = pending.slice(i, i + 50);
    const res = await deepl(batch.map((b) => b.title), lang);
    if (!res) break;
    batch.forEach((b, j) => { c[lang][b.title] = res[j]; out.set(b.key, res[j]); });
  }
  return out;
}

export const untranslated = (items, lang) => items.filter((it) => !dictTranslate(it.title, lang, it.brand).complete).map((it) => it.title);
