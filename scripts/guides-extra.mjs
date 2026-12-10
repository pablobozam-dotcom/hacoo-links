// Guías extra (SEO). Se añaden a las de i18n.mjs al arrancar el build.
// Tokens en el texto: [[g:clave]] enlace a otra guía · [[code]] [[bot]] [[brands]] [[cats]] [[new]] [[hot]] [[contact]]
// auto: 'brands' → lista de marcas con enlace · 'sneakers' → las zapatillas más vistas (se actualiza sola)
import { SITE } from '../config.mjs';

const C = SITE.code;
const P = SITE.codePct;
const DATE = '2026-12-07';

export const EXTRA = {
  es: [
    {
      key: 'duty', slug: 'arancel-3-euros-hacoo', date: '2026-12-10', auto: null,
      title: 'Arancel de 3 € en Hacoo: qué cambia desde julio de 2026',
      short: 'Arancel de 3 €',
      desc: 'Desde el 1 de julio de 2026 los paquetes de hasta 150 € que llegan de fuera de la UE pagan 3 € de aduana por artículo. Qué significa para tus pedidos de Hacoo.',
      body: `<p>Desde el <strong>1 de julio de 2026</strong> la Unión Europea cobra un derecho de aduana fijo de <strong>3 €</strong> a las compras online de hasta 150 € que se envían desde fuera de la UE, como China. Antes, esos paquetes pequeños no pagaban aduana (solo IVA). Esto afecta también a los pedidos de Hacoo que salen de fuera de la UE.</p>
<h2>¿3 € por paquete o por producto?</h2>
<p>Se cobra por <strong>artículo declarado</strong>, es decir, por cada tipo de producto distinto del envío. Varias unidades del mismo tipo cuentan como uno: según los ejemplos oficiales, cinco camisetas pagan 3 €, pero una camiseta y un reloj pagan 6 €.</p>
<h2>¿Y el IVA?</h2>
<p>Sigue igual: desde julio de 2021 todo lo que llega de fuera de la UE paga IVA, sea cual sea el importe. El arancel de 3 € es aparte. Normalmente ambos se cobran al pagar en la app, así que fíjate en el <strong>precio final</strong> antes de confirmar.</p>
<h2>Cómo pagar menos</h2>
<ul><li>Si compras varias cosas del mismo tipo, juntarlas en un pedido sale mejor que hacer pedidos sueltos.</li><li>Mezclar muchos tipos de producto distintos en un paquete suma 3 € por cada tipo.</li><li>Usa el código <strong>${C}</strong> (${P}% en tu primer pedido): <a href="[[code]]">cómo aplicarlo</a>.</li></ul>
<h2>Si te piden pagar en la entrega</h2>
<p>Comprueba que el aviso viene de verdad de la empresa de transporte antes de pagar: hay muchos SMS falsos que se hacen pasar por Correos o la aduana. Más sobre plazos y seguimiento en <a href="[[g:ship]]">envíos de Hacoo a España</a>.</p>
<p><small>Fuentes: Agencia Tributaria y Comisión Europea (Reglamento (UE) 2026/382). Es un derecho temporal: la UE prevé sustituirlo más adelante por un sistema definitivo.</small></p>`,
    },
    {
      key: 'what', slug: 'que-es-hacoo', date: DATE, auto: null,
      title: '¿Qué es Hacoo y cómo funciona? Guía para empezar',
      short: 'Qué es Hacoo',
      desc: 'Qué es Hacoo, por qué se comparten enlaces en Telegram y cómo encontrar productos concretos en la app.',
      body: `<p>Hacoo es una app de compras online donde venden muchos vendedores distintos, con ropa, zapatillas, accesorios y mucho más. Se hizo muy popular en España gracias a TikTok y a los canales de Telegram.</p>
<h2>¿Por qué se comparten enlaces?</h2>
<p>Dentro de la app no siempre es fácil dar con un producto concreto. Por eso la comunidad comparte <strong>enlaces directos</strong> a cada artículo: abres el enlace y te lleva al producto, sin buscar.</p>
<h2>¿Qué hace esta web?</h2>
<p>Recoge los enlaces que publicamos en nuestro canal de Telegram y los ordena por <a href="[[new]]">novedades</a>, <a href="[[hot]]">lo más visto</a>, <a href="[[cats]]">categorías</a> y <a href="[[brands]]">marcas</a>. Solo damos enlaces: no vendemos ni gestionamos pedidos.</p>
<h2>Cómo empezar</h2>
<ol><li>Instala la app de Hacoo.</li><li>Elige un producto aquí y pulsa el botón para verlo en Hacoo.</li><li>Antes de pagar, usa el código <strong>${C}</strong> para un ${P}% de descuento en tu primer pedido (<a href="[[code]]">cómo usarlo</a>).</li></ol>
<p>El detalle: <a href="[[g:buy]]">cómo comprar en Hacoo</a>. Si buscas algo que no encuentras, escríbelo o mándale una foto a <a href="[[bot]]">nuestro bot de Telegram</a>.</p>`,
    },
    {
      key: 'broken', slug: 'enlace-hacoo-no-funciona', date: DATE, auto: null,
      title: 'El enlace de Hacoo no funciona: qué hacer ("item not existing" y otros errores)',
      short: 'El enlace no funciona',
      desc: 'Qué significa el error "item not existing" en Hacoo y cómo seguir cuando un enlace no abre el producto.',
      body: `<p>Ocurre de vez en cuando: pulsas un enlace de Hacoo y sale un error o la app no abre el producto. Casi siempre tiene arreglo.</p>
<h2>Por qué falla un enlace</h2>
<ul><li><strong>El producto ya no está.</strong> El vendedor lo ha retirado o se ha agotado. Es la causa más habitual del mensaje "item not existing".</li><li><strong>La app no abre el enlace.</strong> A veces se abre en el navegador y no en la app.</li><li><strong>App desactualizada.</strong> Una versión antigua puede no reconocer el enlace.</li></ul>
<h2>Qué puedes probar</h2>
<ol><li>Copia el enlace y ábrelo con la app de Hacoo instalada.</li><li>Actualiza la app y vuelve a intentarlo.</li><li>Busca el mismo producto en <a href="[[new]]">las novedades</a>: si lo hemos vuelto a publicar, el enlace nuevo funcionará.</li><li>Mándale una foto a <a href="[[bot]]">nuestro bot de Telegram</a> y te enseña los artículos más parecidos.</li></ol>
<p>Si el problema es con un pedido ya hecho, mira <a href="[[g:returns]]">devoluciones y reembolsos</a>. Y si algo no cuadra, escríbenos desde <a href="[[contact]]">contacto</a>.</p>`,
    },
    {
      key: 'returns', slug: 'devoluciones-hacoo', date: DATE, auto: null,
      title: 'Devoluciones y reembolsos en Hacoo: cómo reclamar un pedido',
      short: 'Devoluciones',
      desc: 'Qué hacer si tu pedido de Hacoo llega mal, tarda demasiado o quieres devolverlo, y cómo reclamar.',
      body: `<p>Esta web solo comparte enlaces: no vendemos ni gestionamos pedidos. Cualquier incidencia con una compra se resuelve directamente con Hacoo desde tu cuenta en la app.</p>
<h2>Pasos generales</h2>
<ol><li>Abre la app y entra en tus pedidos.</li><li>Comprueba el estado y el seguimiento: los primeros días es normal que no se mueva (<a href="[[g:ship]]">plazos de envío</a>).</li><li>Si hay un problema (producto distinto, defectuoso, talla, retraso), abre la solicitud desde el propio pedido.</li><li>Adjunta fotos claras del producto y del embalaje.</li><li>Guarda capturas de la conversación y del estado del pedido.</li></ol>
<h2>Consejos</h2>
<ul><li>Reclama <strong>cuanto antes</strong>: los plazos los marcan las condiciones de la app y del vendedor, que debes revisar en tu pedido.</li><li>Para no devolver por talla, mira antes la <a href="[[g:sizes]]">guía de tallas</a>.</li><li>Si no obtienes respuesta, insiste por el soporte de la app.</li></ul>
<p>Si necesitas orientación, también puedes escribir a nuestro canal desde <a href="[[contact]]">contacto</a>.</p>`,
    },
    {
      key: 'sizes', slug: 'tallas-hacoo', date: DATE, auto: null,
      title: 'Tallas de Hacoo: cómo acertar con tu talla',
      short: 'Guía de tallas',
      desc: 'Consejos para elegir bien la talla en Hacoo: tabla de medidas, reseñas y cómo medir una prenda que ya tengas.',
      body: `<p>La talla es lo que más devoluciones provoca. Con estos consejos aciertas más.</p>
<h2>Mira siempre la tabla de medidas</h2>
<p>Cada producto trae su tabla. No te fijes solo en la letra (S, M, L): compara las <strong>medidas en centímetros</strong>. Entre vendedores, una misma talla puede variar.</p>
<h2>Mide una prenda que ya te quede bien</h2>
<p>Extiéndela en una superficie plana y mide pecho, largo y hombros, o cintura y largo en pantalones. Compara con la tabla del producto.</p>
<h2>Lee las reseñas</h2>
<p>Muchos compradores dicen si la prenda sale <strong>grande o pequeña</strong>. Si varios coinciden, hazles caso.</p>
<h2>Zapatillas</h2>
<p>Mide tu pie en centímetros y busca esa medida en la tabla del producto en lugar de fiarte del número. Mira las <a href="[[cat:zapatillas]]">zapatillas</a> disponibles.</p>
<h2>En caso de duda</h2>
<p>Si estás entre dos tallas, la mayor suele ser más segura, sobre todo en sudaderas y chaquetas. Si algo no encaja, mira <a href="[[g:returns]]">cómo reclamar o devolver</a>.</p>`,
    },
    {
      key: 'brands', slug: 'ropa-y-zapatillas-de-marca-hacoo', date: DATE, auto: 'brands',
      title: 'Marcas de ropa y zapatillas en Hacoo: cómo encontrarlas',
      short: 'Marcas en Hacoo',
      desc: 'Cómo encontrar tu marca favorita en Hacoo y cuáles son las más compartidas en nuestro canal.',
      body: `<p>Buscar una marca concreta en la app puede ser lento. Aquí tienes tres formas rápidas.</p>
<h2>Tres formas de encontrarla</h2>
<ol><li><strong>Páginas de marca.</strong> Cada marca tiene su página con todos los enlaces del canal. Mira la lista de abajo o <a href="[[brands]]">todas las marcas</a>.</li><li><strong>Buscador de la web.</strong> Escribe la marca o el modelo en <a href="[[search]]">el buscador</a>.</li><li><strong>El bot de Telegram.</strong> Escríbele el nombre o mándale una foto: <a href="[[bot]]">abrir el bot</a>.</li></ol>
<h2>Marcas más compartidas en el canal</h2>`,
    },
    {
      key: 'best', slug: 'mejores-zapatillas-hacoo', date: DATE, auto: 'sneakers',
      title: 'Las zapatillas más vistas en Hacoo ahora mismo',
      short: 'Zapatillas más vistas',
      desc: 'Ranking actualizado automáticamente con las zapatillas de Hacoo que más visualizaciones tienen en nuestro canal.',
      body: `<p>Este ranking se actualiza solo: ordenamos las zapatillas por <strong>visualizaciones en nuestro canal de Telegram</strong>, así que ves lo que más interesa a la comunidad.</p>
<p>Antes de elegir, revisa la <a href="[[g:sizes]]">guía de tallas</a> y usa el código <strong>${C}</strong> (${P}%) en tu primer pedido: <a href="[[code]]">cómo aplicarlo</a>.</p>
<h2>Las más vistas</h2>`,
    },
    {
      key: 'sales', slug: 'hacoo-black-friday-navidad', date: DATE, auto: null,
      title: 'Hacoo en Black Friday y Navidad: cómo aprovechar las ofertas',
      short: 'Black Friday y Navidad',
      desc: 'Cómo comprar en Hacoo en Black Friday y Navidad: plazos de envío, códigos y cómo enterarte antes de los nuevos enlaces.',
      body: `<p>En Black Friday y en Navidad hay más movimiento y más ofertas, pero también más pedidos. Algunos consejos para no llevarte sorpresas.</p>
<h2>Pide con margen</h2>
<p>En estas fechas los envíos tardan más. Si es un regalo, pide con tiempo (consulta los <a href="[[g:ship]]">plazos de envío</a>).</p>
<h2>Aprovecha el código</h2>
<p>El código <strong>${C}</strong> da un ${P}% en tu primer pedido. Aquí tienes <a href="[[code]]">cómo aplicarlo</a>.</p>
<h2>Entérate de lo nuevo</h2>
<p>Publicamos enlaces nuevos a diario. Mira las <a href="[[new]]">novedades</a>, <a href="[[hot]]">lo más visto</a> o suscríbete a <a href="${SITE.channelUrl}" rel="noopener">nuestro canal de Telegram</a>.</p>
<h2>Guarda tus favoritos</h2>
<p>Pulsa el corazón de los productos que te gusten y los encontrarás luego en <a href="[[favs]]">tus guardados</a>.</p>`,
    },
  ],
  fr: [
    {
      key: 'duty', slug: 'droit-de-douane-3-euros-hacoo', date: '2026-12-10', auto: null,
      title: 'Droit de douane de 3 € sur Hacoo : ce qui change depuis juillet 2026',
      short: 'Douane de 3 €',
      desc: 'Depuis le 1er juillet 2026, les colis de 150 € maximum venant de hors UE paient 3 € de douane par article. Ce que ça change pour tes commandes Hacoo.',
      body: `<p>Depuis le <strong>1er juillet 2026</strong>, l’Union européenne applique un droit de douane fixe de <strong>3 €</strong> aux achats en ligne de 150 € maximum expédiés depuis l’extérieur de l’UE, comme la Chine. Avant, ces petits colis ne payaient pas de douane (seulement la TVA).</p>
<h2>3 € par colis ou par produit ?</h2>
<p>Le droit s’applique par <strong>article déclaré</strong>, c’est-à-dire par type de produit dans le colis. Plusieurs unités du même type comptent pour un : cinq t-shirts paient 3 €, un t-shirt et une montre paient 6 €.</p>
<h2>Et la TVA ?</h2>
<p>Rien ne change : depuis juillet 2021, tout achat hors UE paie la TVA. Les 3 € s’ajoutent. En général, tout est payé dans l’appli : vérifie le <strong>prix final</strong> avant de valider.</p>
<h2>Payer moins</h2>
<ul><li>Regrouper plusieurs produits du même type dans une seule commande revient moins cher.</li><li>Chaque type de produit différent ajoute 3 €.</li><li>Utilise le code <strong>${C}</strong> (${P} % sur ta première commande) : <a href="[[code]]">comment l’appliquer</a>.</li></ul>
<p>Plus d’infos sur les délais dans <a href="[[g:ship]]">la livraison Hacoo</a>.</p>
<p><small>Sources : Commission européenne, règlement (UE) 2026/382. Il s’agit d’un droit temporaire.</small></p>`,
    },
    {
      key: 'what', slug: 'quest-ce-que-hacoo', date: DATE, auto: null,
      title: 'Qu’est-ce que Hacoo et comment ça marche ? Guide pour débuter',
      short: 'Qu’est-ce que Hacoo',
      desc: 'Qu’est-ce que Hacoo, pourquoi on partage des liens sur Telegram et comment trouver un produit précis dans l’appli.',
      body: `<p>Hacoo est une appli d’achats en ligne où vendent de nombreux vendeurs : vêtements, baskets, accessoires et bien plus. Elle est devenue très populaire grâce à TikTok et aux canaux Telegram.</p>
<h2>Pourquoi partager des liens ?</h2>
<p>Dans l’appli, il n’est pas toujours simple de trouver un article précis. La communauté partage donc des <strong>liens directs</strong> : tu ouvres le lien et tu arrives sur le produit.</p>
<h2>À quoi sert ce site ?</h2>
<p>Il reprend les liens publiés sur notre canal Telegram et les classe par <a href="[[new]]">nouveautés</a>, <a href="[[hot]]">les plus vus</a>, <a href="[[cats]]">catégories</a> et <a href="[[brands]]">marques</a>. Nous donnons seulement des liens : nous ne vendons rien et ne gérons aucune commande.</p>
<h2>Pour commencer</h2>
<ol><li>Installe l’appli Hacoo.</li><li>Choisis un produit ici et clique pour le voir sur Hacoo.</li><li>Avant de payer, utilise le code <strong>${C}</strong> pour ${P} % de réduction sur ta première commande (<a href="[[code]]">comment l’utiliser</a>).</li></ol>
<p>Le détail : <a href="[[g:buy]]">comment acheter sur Hacoo</a>. Si tu ne trouves pas ce que tu cherches, écris-le ou envoie une photo à <a href="[[bot]]">notre bot Telegram</a>.</p>`,
    },
    {
      key: 'broken', slug: 'lien-hacoo-ne-fonctionne-pas', date: DATE, auto: null,
      title: 'Le lien Hacoo ne fonctionne pas : que faire (« item not existing » et autres erreurs)',
      short: 'Le lien ne marche pas',
      desc: 'Que signifie l’erreur « item not existing » sur Hacoo et comment continuer quand un lien n’ouvre pas le produit.',
      body: `<p>Ça arrive : tu cliques sur un lien Hacoo et une erreur s’affiche, ou l’appli n’ouvre pas le produit. Il y a presque toujours une solution.</p>
<h2>Pourquoi un lien échoue</h2>
<ul><li><strong>Le produit n’est plus disponible.</strong> Le vendeur l’a retiré ou il est épuisé. C’est la cause la plus fréquente du message « item not existing ».</li><li><strong>L’appli n’ouvre pas le lien.</strong> Parfois il s’ouvre dans le navigateur.</li><li><strong>Appli pas à jour.</strong> Une ancienne version peut ne pas reconnaître le lien.</li></ul>
<h2>Ce que tu peux essayer</h2>
<ol><li>Copie le lien et ouvre-le avec l’appli Hacoo installée.</li><li>Mets l’appli à jour et réessaie.</li><li>Cherche le même produit dans <a href="[[new]]">les nouveautés</a> : si nous l’avons republié, le nouveau lien fonctionnera.</li><li>Envoie une photo à <a href="[[bot]]">notre bot Telegram</a> pour voir les articles les plus proches.</li></ol>
<p>Si le souci concerne une commande déjà passée, consulte <a href="[[g:returns]]">retours et remboursements</a>. Et si quelque chose cloche, écris-nous via <a href="[[contact]]">contact</a>.</p>`,
    },
    {
      key: 'returns', slug: 'retours-hacoo', date: DATE, auto: null,
      title: 'Retours et remboursements sur Hacoo : comment réclamer',
      short: 'Retours',
      desc: 'Que faire si ta commande Hacoo arrive abîmée, en retard ou si tu veux la retourner, et comment réclamer.',
      body: `<p>Ce site partage seulement des liens : nous ne vendons rien et ne gérons pas les commandes. Tout problème lié à un achat se règle directement avec Hacoo depuis ton compte dans l’appli.</p>
<h2>Étapes générales</h2>
<ol><li>Ouvre l’appli et va dans tes commandes.</li><li>Vérifie le statut et le suivi : les premiers jours, il est normal qu’il ne bouge pas (<a href="[[g:ship]]">délais de livraison</a>).</li><li>En cas de problème (produit différent, défectueux, taille, retard), ouvre la demande depuis la commande.</li><li>Joins des photos claires du produit et de l’emballage.</li><li>Garde des captures de la conversation et du statut.</li></ol>
<h2>Conseils</h2>
<ul><li>Réclame <strong>le plus tôt possible</strong> : les délais dépendent des conditions de l’appli et du vendeur, à vérifier dans ta commande.</li><li>Pour éviter un retour pour cause de taille, lis d’abord le <a href="[[g:sizes]]">guide des tailles</a>.</li><li>Sans réponse, insiste via le support de l’appli.</li></ul>
<p>Pour de l’aide, tu peux aussi écrire à notre canal depuis <a href="[[contact]]">contact</a>.</p>`,
    },
    {
      key: 'sizes', slug: 'tailles-hacoo', date: DATE, auto: null,
      title: 'Tailles Hacoo : comment choisir la bonne taille',
      short: 'Guide des tailles',
      desc: 'Conseils pour bien choisir sa taille sur Hacoo : tableau des mesures, avis et comment mesurer un vêtement que tu as déjà.',
      body: `<p>La taille est la première cause de retours. Ces conseils t’aident à mieux viser.</p>
<h2>Regarde toujours le tableau des mesures</h2>
<p>Chaque produit a le sien. Ne te fie pas seulement à la lettre (S, M, L) : compare les <strong>mesures en centimètres</strong>. D’un vendeur à l’autre, une même taille peut varier.</p>
<h2>Mesure un vêtement qui te va bien</h2>
<p>Pose-le à plat et mesure poitrine, longueur et épaules, ou taille et longueur pour un pantalon. Compare avec le tableau du produit.</p>
<h2>Lis les avis</h2>
<p>Beaucoup d’acheteurs disent si l’article taille <strong>grand ou petit</strong>. Si plusieurs sont d’accord, fie-toi à eux.</p>
<h2>Baskets</h2>
<p>Mesure ton pied en centimètres et cherche cette mesure dans le tableau du produit plutôt que de te fier à la pointure. Voir les <a href="[[cat:zapatillas]]">baskets</a>.</p>
<h2>En cas de doute</h2>
<p>Entre deux tailles, la plus grande est souvent plus sûre, surtout pour sweats et vestes. Si ça ne va pas, voir <a href="[[g:returns]]">comment réclamer ou retourner</a>.</p>`,
    },
    {
      key: 'brands', slug: 'vetements-et-baskets-de-marque-hacoo', date: DATE, auto: 'brands',
      title: 'Marques de vêtements et baskets sur Hacoo : comment les trouver',
      short: 'Marques sur Hacoo',
      desc: 'Comment trouver ta marque préférée sur Hacoo et quelles sont les plus partagées sur notre canal.',
      body: `<p>Chercher une marque précise dans l’appli peut être long. Voici trois moyens rapides.</p>
<h2>Trois façons de la trouver</h2>
<ol><li><strong>Pages de marque.</strong> Chaque marque a sa page avec tous les liens du canal. Vois la liste ci-dessous ou <a href="[[brands]]">toutes les marques</a>.</li><li><strong>Moteur de recherche du site.</strong> Tape la marque ou le modèle dans <a href="[[search]]">la recherche</a>.</li><li><strong>Le bot Telegram.</strong> Écris-lui le nom ou envoie une photo : <a href="[[bot]]">ouvrir le bot</a>.</li></ol>
<h2>Marques les plus partagées sur le canal</h2>`,
    },
    {
      key: 'best', slug: 'baskets-les-plus-vues-hacoo', date: DATE, auto: 'sneakers',
      title: 'Les baskets les plus vues sur Hacoo en ce moment',
      short: 'Baskets les plus vues',
      desc: 'Classement mis à jour automatiquement avec les baskets Hacoo les plus vues sur notre canal.',
      body: `<p>Ce classement se met à jour tout seul : nous classons les baskets par <strong>nombre de vues sur notre canal Telegram</strong>, tu vois donc ce qui plaît le plus à la communauté.</p>
<p>Avant de choisir, lis le <a href="[[g:sizes]]">guide des tailles</a> et utilise le code <strong>${C}</strong> (${P} %) sur ta première commande : <a href="[[code]]">comment l’appliquer</a>.</p>
<h2>Les plus vues</h2>`,
    },
    {
      key: 'sales', slug: 'hacoo-black-friday-noel', date: DATE, auto: null,
      title: 'Hacoo pour le Black Friday et Noël : comment profiter des offres',
      short: 'Black Friday et Noël',
      desc: 'Comment acheter sur Hacoo pendant le Black Friday et Noël : délais, codes et comment être prévenu des nouveaux liens.',
      body: `<p>Au Black Friday et à Noël, il y a plus d’offres mais aussi plus de commandes. Quelques conseils pour éviter les mauvaises surprises.</p>
<h2>Commande en avance</h2>
<p>À ces dates, les livraisons sont plus longues. Pour un cadeau, commande tôt (voir les <a href="[[g:ship]]">délais de livraison</a>).</p>
<h2>Profite du code</h2>
<p>Le code <strong>${C}</strong> donne ${P} % sur ta première commande. Voici <a href="[[code]]">comment l’appliquer</a>.</p>
<h2>Sois au courant des nouveautés</h2>
<p>Nous publions de nouveaux liens chaque jour. Regarde les <a href="[[new]]">nouveautés</a>, <a href="[[hot]]">les plus vus</a> ou abonne-toi à <a href="${SITE.langs?.fr?.channelUrl || SITE.channelUrl}" rel="noopener">notre canal Telegram</a>.</p>
<h2>Garde tes favoris</h2>
<p>Clique sur le cœur des produits qui te plaisent et retrouve-les dans <a href="[[favs]]">tes favoris</a>.</p>`,
    },
  ],
};
