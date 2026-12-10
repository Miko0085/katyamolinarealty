/* ROUTING-001 route-resolver:start
   Hosting-independent route resolution for the MOLINA static site. Resolves the current page the same way on
   GitHub Pages (/repo/contact.html, /repo/), Cloudflare Pages (/contact, /) and any static host, including the
   /es/ and /ru/ locale directories. It never changes the browser URL. Defined once (idempotent); every consumer
   script carries this prelude so load order does not matter. */
(function (w) {
  if (w.MolinaRoute) return;
  var LOCALES = ['es', 'ru'];
  function pathOf(input) {
    var p = input && typeof input === 'object' && 'pathname' in input ? input.pathname : String(input == null ? '' : input);
    var cut = p.search(/[?#]/);
    if (cut >= 0) p = p.slice(0, cut);
    try { p = decodeURIComponent(p); } catch (e) { /* keep the raw path */ }
    return p;
  }
  /* "contact" -> "contact.html", "contact.html" -> "contact.html", "" (directory) -> "index.html" */
  function pageOf(input) {
    var p = pathOf(input), s = p.slice(p.lastIndexOf('/') + 1);
    if (!s) return 'index.html';
    return s.indexOf('.') < 0 ? s + '.html' : s;
  }
  function dirOf(input) {
    var p = pathOf(input);
    return p.slice(0, p.lastIndexOf('/') + 1);
  }
  function localeOf(input) {
    var parts = dirOf(input).split('/');
    for (var i = 0; i < parts.length; i++) if (LOCALES.indexOf(parts[i]) >= 0) return parts[i];
    return null;
  }
  function resolve(href) {
    try { return new URL(href, w.location.href); } catch (e) { return null; }
  }
  var route = {
    version: 'ROUTING-001',
    get page() { return pageOf(w.location.pathname); },
    get dir() { return dirOf(w.location.pathname); },
    get locale() { return localeOf(w.location.pathname); },
    pageOf: pageOf,
    dirOf: dirOf,
    localeOf: localeOf,
    /* true when the current page is the given page name or relative href ("contact.html", "contact", "x.html#a") */
    is: function (name) { return pageOf(w.location.pathname) === pageOf(name); },
    /* true when href points at the current document (same origin, same directory, same page; query/hash ignored) */
    same: function (href) {
      var u = resolve(href);
      return !!u && u.origin === w.location.origin && dirOf(u) === dirOf(w.location.pathname) && pageOf(u) === pageOf(w.location.pathname);
    }
  };
  try { Object.defineProperty(w, 'MolinaRoute', { value: route, configurable: false, writable: false }); }
  catch (e) { w.MolinaRoute = route; }
})(window);
/* ROUTING-001 route-resolver:end */
/* Molina prototype localization: curated translations, no external translation service. */
(() => {
'use strict';
const translations = {
  "Home": [
    "Inicio",
    "Главная"
  ],
  "Real Estate": [
    "Bienes raíces",
    "Недвижимость"
  ],
  "New Developments": [
    "Nuevos proyectos",
    "Новостройки"
  ],
  "All New Developments": [
    "Todos los nuevos proyectos",
    "Все новостройки"
  ],
  "Yachts": [
    "Yates",
    "Яхты"
  ],
  "Yachting": [
    "Yates",
    "Яхты"
  ],
  "Investments": [
    "Inversiones",
    "Инвестиции"
  ],
  "Media & Partnerships": [
    "Medios y alianzas",
    "Медиа и партнёрства"
  ],
  "Private Client": [
    "Clientes privados",
    "Частным клиентам"
  ],
  "Aviation": [
    "Aviación",
    "Авиация"
  ],
  "Blog": [
    "Blog",
    "Блог"
  ],
  "About": [
    "Nosotros",
    "О нас"
  ],
  "Contact": [
    "Contacto",
    "Контакты"
  ],
  "Buy": [
    "Comprar",
    "Купить"
  ],
  "Sell": [
    "Vender",
    "Продать"
  ],
  "Rent": [
    "Alquilar",
    "Арендовать"
  ],
  "Residential": [
    "Residencial",
    "Жилая недвижимость"
  ],
  "Commercial": [
    "Comercial",
    "Коммерческая недвижимость"
  ],
  "Yacht brokerage": [
    "Intermediación de yates",
    "Продажа и покупка яхт"
  ],
  "Yacht brands": [
    "Marcas de yates",
    "Бренды яхт"
  ],
  "Brands & Partners": [
    "Marcas y socios",
    "Бренды и партнёры"
  ],
  "Yacht Brands & Partners": [
    "Marcas y socios de yates",
    "Бренды яхт и партнёры"
  ],
  "Explore yachts": [
    "Explorar yates",
    "Каталог яхт"
  ],
  "Yacht Charter": [
    "Alquiler de yates",
    "Аренда яхт"
  ],
  "Land": [
    "Terrenos",
    "Земельные участки"
  ],
  "Off-market": [
    "Propiedades fuera del mercado público",
    "Закрытые предложения"
  ],
  "Joint ventures": [
    "Alianzas de inversión",
    "Совместные инвестиции"
  ],
  "Joint venture": [
    "Alianza de inversión",
    "Совместный проект"
  ],
  "Developer Representation": [
    "Representación de desarrolladores",
    "Представительство девелоперов"
  ],
  "Developer representation": [
    "Representación de desarrolladores",
    "Представительство девелоперов"
  ],
  "Development Marketing": [
    "Marketing inmobiliario",
    "Маркетинг новостроек"
  ],
  "Sales Team Management": [
    "Gestión de equipos de ventas",
    "Управление отделами продаж"
  ],
  "Sales team management": [
    "Gestión de equipos de ventas",
    "Управление отделами продаж"
  ],
  "Realtor Collaborations": [
    "Colaboración con agentes inmobiliarios",
    "Сотрудничество с риелторами"
  ],
  "Luxury Brand Partnerships": [
    "Alianzas con marcas de lujo",
    "Партнёрство с премиальными брендами"
  ],
  "Content & Media": [
    "Contenido y medios",
    "Контент и медиа"
  ],
  "Content & media": [
    "Contenido y medios",
    "Контент и медиа"
  ],
  "Media Kit": [
    "Kit de prensa",
    "Медиакит"
  ],
  "Media kit": [
    "Kit de prensa",
    "Медиакит"
  ],
  "Personal consultations": [
    "Consultas personalizadas",
    "Персональные консультации"
  ],
  "Curated opportunities": [
    "Oportunidades seleccionadas",
    "Избранные предложения"
  ],
  "Aircraft Sales · Brands & Partners": [
    "Venta de aeronaves · Marcas y socios",
    "Продажа самолётов · Бренды и партнёры"
  ],
  "Aircraft Sales & Partners": [
    "Venta de aeronaves y alianzas",
    "Продажа самолётов и партнёрства"
  ],
  "Private Jet Charter": [
    "Alquiler de jets privados",
    "Аренда частных самолётов"
  ],
  "Future expansion": [
    "Expansión futura",
    "Будущее направление"
  ],
  "Articles": [
    "Artículos",
    "Статьи"
  ],
  "YouTube videos": [
    "Videos de YouTube",
    "Видео на YouTube"
  ],
  "YouTube Videos": [
    "Videos de YouTube",
    "Видео на YouTube"
  ],
  "About Molina": [
    "Acerca de Molina",
    "О Molina"
  ],
  "Academy": [
    "Academia",
    "Академия"
  ],
  "Get in touch": [
    "Contáctenos",
    "Связаться с нами"
  ],
  "Menu ☰": [
    "Menú ☰",
    "Меню ☰"
  ],
  "Menu": [
    "Menú",
    "Меню"
  ],
  "Explore": [
    "Explorar",
    "Разделы"
  ],
  "Discover": [
    "Descubrir",
    "Другие направления"
  ],
  "Connect": [
    "Contacto",
    "Связь с нами"
  ],
  "License ID: 3388141": [
    "Licencia n.º 3388141",
    "Лицензия № 3388141"
  ],
  "Information is intended for general guidance. The MIAMI Association of REALTORS® disclaims responsibility for errors, omissions or damages arising from use of the service, may revise its content without notice, and does not warrant that the service is free of harmful components.": [
    "La información se ofrece como orientación general. MIAMI Association of REALTORS® no se responsabiliza por errores, omisiones o daños derivados del uso del servicio, puede modificar su contenido sin previo aviso y no garantiza que el servicio esté libre de componentes perjudiciales.",
    "Информация носит справочный характер. MIAMI Association of REALTORS® не несёт ответственности за ошибки, упущения или ущерб, возникший при использовании сервиса, может изменять его содержание без предварительного уведомления и не гарантирует отсутствие вредоносных компонентов."
  ],
  "IDX information is for consumers’ personal, non-commercial property searches only. Information is considered reliable but accuracy is not guaranteed. Listing update frequency and required attribution will be confirmed upon live IDX integration.": [
    "La información de IDX está destinada únicamente a búsquedas personales y no comerciales de propiedades por parte de los consumidores. Se considera fiable, pero no se garantiza su exactitud. La frecuencia de actualización de los anuncios y las atribuciones obligatorias se confirmarán cuando se active la integración con IDX.",
    "Данные IDX предназначены исключительно для личного некоммерческого поиска недвижимости. Информация считается достоверной, но её точность не гарантируется. Частота обновления объявлений и обязательное указание источника будут подтверждены при подключении IDX."
  ],
  "Prototype disclosure — final MLS wording and official association logo subject to approval before launch. No live MLS feed is connected.": [
    "Aviso del prototipo: el texto definitivo de MLS y el logotipo oficial de la asociación están sujetos a aprobación antes del lanzamiento. No hay conexión activa con MLS.",
    "Уведомление прототипа: окончательный текст MLS и официальный логотип ассоциации подлежат согласованию перед запуском. Активное подключение к MLS отсутствует."
  ],
  "Design prototype · Editorial imagery and draft copy · No live listings or inquiry submission": [
    "Prototipo de diseño · Imágenes editoriales y textos preliminares · Sin anuncios en tiempo real ni envío de solicitudes",
    "Дизайн-прототип · Иллюстративные изображения и черновые тексты · Без актуальных объявлений и отправки заявок"
  ],
  "Miami · South Florida": [
    "Miami · Sur de Florida",
    "Майами · Южная Флорида"
  ],
  "MOLINA GROUP · SOUTH FLORIDA": [
    "MOLINA GROUP · SUR DE FLORIDA",
    "MOLINA GROUP · ЮЖНАЯ ФЛОРИДА"
  ],
  "MOLINA GROUP · PERSONAL ADVISORY": [
    "MOLINA GROUP · ASESORÍA PERSONALIZADA",
    "MOLINA GROUP · ПЕРСОНАЛЬНЫЕ КОНСУЛЬТАЦИИ"
  ],
  "MOLINA GROUP · FUTURE EXPANSION": [
    "MOLINA GROUP · EXPANSIÓN FUTURA",
    "MOLINA GROUP · БУДУЩИЕ НАПРАВЛЕНИЯ"
  ],
  "MOLINA GROUP · AVIATION": [
    "MOLINA GROUP · AVIACIÓN",
    "MOLINA GROUP · АВИАЦИЯ"
  ],
  "MOLINA JOURNAL": [
    "REVISTA MOLINA",
    "ЖУРНАЛ MOLINA"
  ],
  "MOLINA MEDIA": [
    "MOLINA MEDIA",
    "MOLINA MEDIA"
  ],
  "Discover Your Dream Home with Molina Realty": [
    "Encuentre la casa de sus sueños con Molina Realty",
    "Найдите дом своей мечты с Molina Realty"
  ],
  "Luxury Living & Smart Investments in Miami’s Hottest Neighborhoods": [
    "Un estilo de vida exclusivo e inversiones inteligentes en las zonas más cotizadas de Miami",
    "Премиальная недвижимость и выгодные инвестиционные возможности в самых востребованных районах Майами"
  ],
  "SEARCH FOR HOMES": [
    "BUSCAR PROPIEDADES",
    "НАЙТИ НЕДВИЖИМОСТЬ"
  ],
  "GET HOMES VALUE": [
    "CONOZCA EL VALOR DE SU PROPIEDAD",
    "УЗНАТЬ СТОИМОСТЬ ДОМА"
  ],
  "GET YOUR HOME VALUE": [
    "CONOZCA EL VALOR DE SU PROPIEDAD",
    "УЗНАТЬ СТОИМОСТЬ ДОМА"
  ],
  "Architecture & lifestyle · Editorial imagery": [
    "Arquitectura y estilo de vida · Imagen editorial",
    "Архитектура и образ жизни · Иллюстративное изображение"
  ],
  "Find out what your home could be worth": [
    "Descubra cuánto podría valer su propiedad",
    "Узнайте возможную стоимость вашего дома"
  ],
  "Enter your street address": [
    "Ingrese la dirección de su propiedad",
    "Введите адрес вашей недвижимости"
  ],
  "Submit": [
    "Enviar",
    "Отправить"
  ],
  "Demo only · No data is sent.": [
    "Solo demostración · No se envían datos.",
    "Демонстрация · Данные не отправляются."
  ],
  "Demo only — no information has been sent.": [
    "Solo demostración: no se ha enviado información.",
    "Демонстрация: данные не отправлены."
  ],
  "Personal guidance at every step.": [
    "Asesoría personalizada en cada etapa.",
    "Персональное сопровождение на каждом этапе."
  ],
  "01 / Our expertise": [
    "01 / Nuestra experiencia",
    "01 / Наши направления"
  ],
  "A world of exceptional opportunities.": [
    "Un mundo de oportunidades excepcionales.",
    "Мир исключительных возможностей."
  ],
  "Discover the distinct business directions of Molina Group, united by a personal approach to assets, lifestyle and opportunity.": [
    "Descubra las distintas áreas de Molina Group, unidas por un enfoque personalizado en patrimonio, estilo de vida y oportunidades.",
    "Откройте для себя направления Molina Group, объединённые индивидуальным подходом к активам, образу жизни и новым возможностям."
  ],
  "Residential & commercial": [
    "Residencial y comercial",
    "Жилая и коммерческая недвижимость"
  ],
  "Sales & representation": [
    "Ventas y representación",
    "Продажи и представительство"
  ],
  "Brokerage & brands": [
    "Intermediación y marcas",
    "Брокерские услуги и бренды"
  ],
  "Land, off-market & JV": [
    "Terrenos, oportunidades privadas y alianzas",
    "Участки, закрытые предложения и совместные проекты"
  ],
  "Realtors & luxury brands": [
    "Agentes inmobiliarios y marcas de lujo",
    "Риелторы и премиальные бренды"
  ],
  "Education & masterclasses": [
    "Formación y clases magistrales",
    "Обучение и мастер-классы"
  ],
  "Aircraft sales & private jet charter · Future expansion": [
    "Venta de aeronaves y alquiler de jets privados · Expansión futura",
    "Продажа самолётов и аренда частных джетов · Будущее направление"
  ],
  "02 / The founder": [
    "02 / La fundadora",
    "02 / Основатель"
  ],
  "The founder": [
    "La fundadora",
    "Основатель"
  ],
  "A personal approach.": [
    "Un enfoque personal.",
    "Индивидуальный подход."
  ],
  "A broader perspective.": [
    "Una visión más amplia.",
    "Широкий взгляд на возможности."
  ],
  "A broader perspective on exceptional living.": [
    "Una visión más amplia de un estilo de vida excepcional.",
    "Новый взгляд на премиальный образ жизни."
  ],
  "Led by Katya Molina, Molina Group brings together real estate, lifestyle and business opportunities in South Florida.": [
    "Bajo el liderazgo de Katya Molina, Molina Group reúne bienes raíces, estilo de vida y oportunidades de negocios en el sur de Florida.",
    "Под руководством Кати Молиной Molina Group объединяет недвижимость, премиальный образ жизни и деловые возможности Южной Флориды."
  ],
  "Connect with us": [
    "Contáctenos",
    "Связаться с нами"
  ],
  "Stories worth exploring.": [
    "Historias que vale la pena descubrir.",
    "Истории, которые стоит узнать."
  ],
  "Explore the journal": [
    "Explorar la revista",
    "Читать журнал"
  ],
  "Article · Real Estate": [
    "Artículo · Bienes raíces",
    "Статья · Недвижимость"
  ],
  "Buying a home in South Florida: where to begin": [
    "Comprar una vivienda en el sur de Florida: por dónde empezar",
    "Покупка недвижимости в Южной Флориде: с чего начать"
  ],
  "A practical starting point for international buyers exploring Miami.": [
    "Una guía práctica para compradores internacionales interesados en Miami.",
    "Практическое руководство для иностранных покупателей недвижимости в Майами."
  ],
  "Article · New Developments": [
    "Artículo · Nuevos proyectos",
    "Статья · Новостройки"
  ],
  "What to look for in a branded residence": [
    "Qué tener en cuenta al elegir una residencia de marca",
    "На что обратить внимание при выборе брендированной резиденции"
  ],
  "Architecture, services and the details worth comparing before a purchase.": [
    "Arquitectura, servicios y detalles que conviene comparar antes de comprar.",
    "Архитектура, сервис и детали, которые стоит сравнить перед покупкой."
  ],
  "Article · Yachting": [
    "Artículo · Yates",
    "Статья · Яхты"
  ],
  "A considered approach to yacht acquisition": [
    "Cómo abordar la compra de un yate",
    "Взвешенный подход к покупке яхты"
  ],
  "Questions to ask before choosing your next yacht.": [
    "Preguntas clave antes de elegir su próximo yate.",
    "Вопросы, которые стоит задать перед выбором яхты."
  ],
  "Editorial sample content for the prototype.": [
    "Contenido editorial de muestra para el prototipo.",
    "Демонстрационные материалы прототипа."
  ],
  "Explore YouTube videos": [
    "Explorar videos de YouTube",
    "Смотреть видео на YouTube"
  ],
  "03 / Private consultation": [
    "03 / Consulta privada",
    "03 / Персональная консультация"
  ],
  "Private consultation": [
    "Consulta privada",
    "Персональная консультация"
  ],
  "Exceptional living": [
    "Una vida excepcional",
    "Исключительный образ жизни"
  ],
  "starts here.": [
    "comienza aquí.",
    "начинается здесь."
  ],
  "Exceptional living starts here.": [
    "Una vida excepcional comienza aquí.",
    "Исключительный образ жизни начинается здесь."
  ],
  "Back to the top": [
    "Volver arriba",
    "Наверх"
  ],
  "Residential and commercial opportunities in South Florida.": [
    "Oportunidades inmobiliarias residenciales y comerciales en el sur de Florida.",
    "Жилая и коммерческая недвижимость Южной Флориды."
  ],
  "Explore the collection": [
    "Explorar la colección",
    "Смотреть каталог"
  ],
  "Demonstration catalog — not live inventory.": [
    "Catálogo de demostración; no contiene inventario en tiempo real.",
    "Демонстрационный каталог — не актуальные предложения."
  ],
  "Category": [
    "Categoría",
    "Категория"
  ],
  "All categories": [
    "Todas las categorías",
    "Все категории"
  ],
  "Search": [
    "Buscar",
    "Поиск"
  ],
  "Search sample catalog": [
    "Buscar en el catálogo de muestra",
    "Поиск по демонстрационному каталогу"
  ],
  "Demo listing · Buy": [
    "Anuncio de muestra · Compra",
    "Демо-объект · Продажа"
  ],
  "Demo listing · Rent": [
    "Anuncio de muestra · Alquiler",
    "Демо-объект · Аренда"
  ],
  "Waterfront residence": [
    "Residencia frente al agua",
    "Резиденция у воды"
  ],
  "Modern private villa": [
    "Villa privada moderna",
    "Современная частная вилла"
  ],
  "Boutique office concept": [
    "Concepto de oficina boutique",
    "Концепция бутикового офиса"
  ],
  "Contemporary residence": [
    "Residencia contemporánea",
    "Современная резиденция"
  ],
  "Coastal apartment": [
    "Apartamento en la costa",
    "Апартаменты на побережье"
  ],
  "Private garden home": [
    "Casa privada con jardín",
    "Частный дом с садом"
  ],
  "View details": [
    "Ver detalles",
    "Подробнее"
  ],
  "Explore homes and apartments for purchase or rental.": [
    "Explore casas y apartamentos para comprar o alquilar.",
    "Дома и апартаменты для покупки или аренды."
  ],
  "Explore commercial property advisory.": [
    "Conozca nuestros servicios de asesoría en bienes raíces comerciales.",
    "Консультации по коммерческой недвижимости."
  ],
  "Find your next property": [
    "Encuentre su próxima propiedad",
    "Найдите подходящую недвижимость"
  ],
  "Location or property address": [
    "Ubicación o dirección de la propiedad",
    "Район или адрес объекта"
  ],
  "Let’s explore your next opportunity.": [
    "Exploremos juntos su próxima oportunidad.",
    "Давайте обсудим ваши возможности."
  ],
  "Contact us": [
    "Contáctenos",
    "Связаться с нами"
  ],
  "Brokerage, brands and exceptional experiences on the water.": [
    "Intermediación, marcas y experiencias excepcionales en el agua.",
    "Брокерские услуги, бренды и исключительный отдых на воде."
  ],
  "Motor yacht": [
    "Yate a motor",
    "Моторная яхта"
  ],
  "Sport yacht": [
    "Yate deportivo",
    "Спортивная яхта"
  ],
  "Flybridge yacht": [
    "Yate con flybridge",
    "Яхта с флайбриджем"
  ],
  "Demo concept": [
    "Concepto ilustrativo",
    "Демонстрационная концепция"
  ],
  "Motor yacht concept": [
    "Concepto de yate a motor",
    "Концепция моторной яхты"
  ],
  "Sport yacht concept": [
    "Concepto de yate deportivo",
    "Концепция спортивной яхты"
  ],
  "Flybridge yacht concept": [
    "Concepto de yate con flybridge",
    "Концепция яхты с флайбриджем"
  ],
  "85 ft · 4 cabins · Price on request": [
    "85 pies · 4 camarotes · Precio a consultar",
    "85 футов · 4 каюты · Цена по запросу"
  ],
  "58 ft · 3 cabins · Price on request": [
    "58 pies · 3 camarotes · Precio a consultar",
    "58 футов · 3 каюты · Цена по запросу"
  ],
  "72 ft · 4 cabins · Price on request": [
    "72 pies · 4 camarotes · Precio a consultar",
    "72 фута · 4 каюты · Цена по запросу"
  ],
  "Discuss buying or selling a yacht.": [
    "Converse con nosotros sobre la compra o venta de un yate.",
    "Обсудите покупку или продажу яхты."
  ],
  "Explore manufacturers, brand representation and potential partnerships.": [
    "Explore fabricantes, representación de marcas y posibles alianzas.",
    "Производители, представительство брендов и потенциальное сотрудничество."
  ],
  "Plan a private experience on the water. Share your preferred dates, destination and guest count.": [
    "Planifique una experiencia privada en el agua. Indique las fechas, el destino y el número de invitados.",
    "Спланируйте частный отдых на воде. Укажите даты, направление и количество гостей."
  ],
  "Explore Yacht Charter": [
    "Explorar el alquiler de yates",
    "Смотреть варианты аренды яхт"
  ],
  "Find your next yacht": [
    "Encuentre su próximo yate",
    "Найдите свою яхту"
  ],
  "Yacht type or preferred brand": [
    "Tipo de yate o marca de preferencia",
    "Тип яхты или предпочитаемый бренд"
  ],
  "A future direction for the Molina Group ecosystem.": [
    "Una futura área de actividad de Molina Group.",
    "Будущее направление экосистемы Molina Group."
  ],
  "Coming in a future phase · No aircraft inventory or brokerage offered in this prototype": [
    "Previsto para una etapa futura · Este prototipo no ofrece inventario de aeronaves ni intermediación",
    "Планируется на следующем этапе · Прототип не предлагает каталог самолётов или брокерские услуги"
  ],
  "A planned direction for aircraft acquisition and aviation partnerships. Details and launch timing are not confirmed.": [
    "Área prevista para la adquisición de aeronaves y alianzas en aviación. Los detalles y la fecha de lanzamiento aún no se han confirmado.",
    "Планируемое направление покупки самолётов и сотрудничества в авиации. Условия и сроки запуска не подтверждены."
  ],
  "Share your intended itinerary, dates and passenger requirements for a future private aviation inquiry.": [
    "Comparta el itinerario, las fechas y las necesidades de los pasajeros para una futura consulta de aviación privada.",
    "Укажите маршрут, даты и требования пассажиров для будущего запроса по частной авиации."
  ],
  "Explore Private Jet Charter": [
    "Explorar el alquiler de jets privados",
    "Подробнее об аренде частных самолётов"
  ],
  "Stay informed about future expansion": [
    "Manténgase informado sobre nuestra futura expansión",
    "Узнавайте о новых направлениях"
  ],
  "Your area of interest": [
    "Su área de interés",
    "Ваше направление интереса"
  ],
  "A considered approach to private opportunities.": [
    "Un enfoque cuidadoso de las oportunidades privadas.",
    "Взвешенный подход к частным инвестиционным возможностям."
  ],
  "Our approach": [
    "Nuestro enfoque",
    "Наш подход"
  ],
  "Explore land opportunities and development potential.": [
    "Explore oportunidades de terrenos y su potencial de desarrollo.",
    "Земельные участки и потенциал девелопмента."
  ],
  "Private inquiries and carefully selected opportunities.": [
    "Consultas privadas y oportunidades cuidadosamente seleccionadas.",
    "Частные запросы и тщательно отобранные предложения."
  ],
  "Discuss potential collaborations and investment objectives.": [
    "Converse sobre posibles colaboraciones y objetivos de inversión.",
    "Обсудите возможное сотрудничество и инвестиционные цели."
  ],
  "Discuss land opportunities.": [
    "Converse sobre oportunidades de terrenos.",
    "Обсудите приобретение земельных участков."
  ],
  "Private inquiries for potential off-market opportunities.": [
    "Consultas privadas sobre posibles oportunidades fuera del mercado público.",
    "Частные запросы по потенциальным закрытым предложениям."
  ],
  "Discuss potential joint venture structures.": [
    "Converse sobre posibles estructuras de inversión conjunta.",
    "Обсудите возможные структуры совместного инвестирования."
  ],
  "Sample opportunity profiles": [
    "Ejemplos de oportunidades",
    "Примеры инвестиционных возможностей"
  ],
  "Illustrative examples — not active offers or completed client work": [
    "Ejemplos ilustrativos: no son ofertas activas ni trabajos realizados para clientes",
    "Иллюстративные примеры — не действующие предложения и не реализованные клиентские проекты"
  ],
  "Development land concept": [
    "Concepto de terreno para desarrollo",
    "Концепция участка под застройку"
  ],
  "Illustrative site acquisition discussion": [
    "Ejemplo de consulta sobre adquisición de terrenos",
    "Пример обсуждения приобретения участка"
  ],
  "Discuss": [
    "Consultar",
    "Обсудить"
  ],
  "Private residential opportunity": [
    "Oportunidad residencial privada",
    "Частное предложение жилой недвижимости"
  ],
  "Sample confidential mandate": [
    "Ejemplo de encargo confidencial",
    "Пример конфиденциального поручения"
  ],
  "Developer partnership concept": [
    "Concepto de alianza con desarrolladores",
    "Концепция партнёрства с девелопером"
  ],
  "Illustrative collaboration scenario": [
    "Ejemplo de colaboración",
    "Пример сотрудничества"
  ],
  "Discuss an investment opportunity": [
    "Converse sobre una oportunidad de inversión",
    "Обсудите инвестиционную возможность"
  ],
  "Investment interest": [
    "Interés de inversión",
    "Инвестиционные интересы"
  ],
  "Developer services, professional collaborations and luxury brand partnerships in South Florida.": [
    "Servicios para desarrolladores, colaboraciones profesionales y alianzas con marcas de lujo en el sur de Florida.",
    "Услуги для девелоперов, профессиональное сотрудничество и партнёрство с премиальными брендами в Южной Флориде."
  ],
  "Our services & partnerships": [
    "Nuestros servicios y alianzas",
    "Наши услуги и партнёрства"
  ],
  "Represent development projects through tailored positioning, buyer communication and broker outreach.": [
    "Representamos proyectos inmobiliarios mediante estrategias de posicionamiento, comunicación con compradores y relaciones con agentes.",
    "Представительство девелоперских проектов: позиционирование, коммуникация с покупателями и работа с брокерами."
  ],
  "Shape a consistent project story across digital channels, sales materials and launch campaigns.": [
    "Desarrolle una narrativa coherente del proyecto en canales digitales, materiales de ventas y campañas de lanzamiento.",
    "Единая презентация проекта в цифровых каналах, материалах отдела продаж и кампаниях запуска."
  ],
  "Coordinate sales workflows, lead follow-up and project communication with developer teams.": [
    "Coordine los procesos de ventas, el seguimiento de prospectos y la comunicación con los equipos de desarrollo.",
    "Координация продаж, работы с потенциальными клиентами и коммуникации с командой девелопера."
  ],
  "Explore professional cooperation, referrals and joint property presentations.": [
    "Explore la colaboración profesional, las recomendaciones de clientes y las presentaciones conjuntas de propiedades.",
    "Профессиональное сотрудничество, рекомендации клиентов и совместные презентации объектов."
  ],
  "Explore collaborations connecting premium real estate, lifestyle and luxury brands.": [
    "Explore colaboraciones que conectan bienes raíces de alta gama, estilo de vida y marcas de lujo.",
    "Сотрудничество на стыке премиальной недвижимости, образа жизни и люксовых брендов."
  ],
  "Explore services": [
    "Explorar servicios",
    "Подробнее об услугах"
  ],
  "Explore content production opportunities.": [
    "Explore oportunidades de producción de contenido.",
    "Возможности совместного производства контента."
  ],
  "Request information about available media and collaboration formats.": [
    "Solicite información sobre los formatos de medios y colaboración disponibles.",
    "Запросите информацию о доступных медиаформатах и вариантах сотрудничества."
  ],
  "Sample collaboration formats": [
    "Ejemplos de colaboración",
    "Примеры форматов сотрудничества"
  ],
  "Content production": [
    "Producción de contenido",
    "Создание контента"
  ],
  "Developer editorial story": [
    "Historia editorial de un desarrollo",
    "Редакционный материал о девелоперском проекте"
  ],
  "Illustrative campaign concept": [
    "Ejemplo de campaña",
    "Пример концепции кампании"
  ],
  "Brand collaboration": [
    "Colaboración entre marcas",
    "Коллаборация брендов"
  ],
  "Luxury lifestyle partnership": [
    "Alianza de estilo de vida de lujo",
    "Партнёрство в премиальном сегменте"
  ],
  "Sample partnership brief": [
    "Ejemplo de propuesta de alianza",
    "Пример партнёрского брифа"
  ],
  "Realtor partnerships": [
    "Alianzas con agentes inmobiliarios",
    "Партнёрство с риелторами"
  ],
  "Broker network introduction": [
    "Presentación a una red de agentes",
    "Знакомство с брокерской сетью"
  ],
  "Illustrative cooperation format": [
    "Ejemplo de formato de cooperación",
    "Пример формата сотрудничества"
  ],
  "Let’s collaborate": [
    "Colaboremos",
    "Давайте сотрудничать"
  ],
  "Company or partnership interest": [
    "Empresa o interés de colaboración",
    "Компания или интересующий формат партнёрства"
  ],
  "A personal approach to exceptional assets and lifestyle.": [
    "Un enfoque personalizado para el patrimonio y un estilo de vida excepcional.",
    "Индивидуальный подход к премиальным активам и образу жизни."
  ],
  "Discuss your goals, priorities and preferred markets in a private conversation.": [
    "Converse en privado sobre sus objetivos, prioridades y mercados de interés.",
    "Обсудите ваши цели, приоритеты и интересующие рынки на частной консультации."
  ],
  "Explore a tailored approach to real estate, yachting and investments.": [
    "Descubra un enfoque personalizado en bienes raíces, yates e inversiones.",
    "Индивидуальный подход к недвижимости, яхтам и инвестициям."
  ],
  "Sample consultation journeys": [
    "Ejemplos de procesos de asesoría",
    "Примеры консультационных сценариев"
  ],
  "Relocation to South Florida": [
    "Mudanza al sur de Florida",
    "Переезд в Южную Флориду"
  ],
  "Personalized property brief": [
    "Perfil personalizado de búsqueda inmobiliaria",
    "Индивидуальные критерии поиска недвижимости"
  ],
  "Yacht acquisition": [
    "Adquisición de un yate",
    "Покупка яхты"
  ],
  "Private brokerage consultation": [
    "Consulta privada de intermediación",
    "Частная брокерская консультация"
  ],
  "Portfolio planning": [
    "Planificación de cartera",
    "Планирование портфеля"
  ],
  "Personal advisory discussion": [
    "Consulta de asesoría personalizada",
    "Персональная консультация"
  ],
  "Request a private consultation": [
    "Solicite una consulta privada",
    "Запросить частную консультацию"
  ],
  "Education and masterclasses. A future learning destination for real estate professionals.": [
    "Formación y clases magistrales. Un futuro espacio de aprendizaje para profesionales inmobiliarios.",
    "Обучение и мастер-классы. Будущая образовательная площадка для специалистов по недвижимости."
  ],
  "Education": [
    "Formación",
    "Обучение"
  ],
  "Masterclasses": [
    "Clases magistrales",
    "Мастер-классы"
  ],
  "Masterclass": [
    "Clase magistral",
    "Мастер-класс"
  ],
  "Planned educational resources and professional development. Course availability has not been confirmed.": [
    "Recursos educativos y desarrollo profesional previstos. La disponibilidad de cursos aún no se ha confirmado.",
    "Планируемые образовательные материалы и профессиональное развитие. Доступность курсов пока не подтверждена."
  ],
  "Explore the planned masterclass format. No enrollment or payment is available in this prototype.": [
    "Conozca el formato previsto de las clases magistrales. Este prototipo no permite inscripciones ni pagos.",
    "Познакомьтесь с планируемым форматом мастер-классов. Запись и оплата в прототипе недоступны."
  ],
  "Planned learning topics": [
    "Temas de formación previstos",
    "Планируемые темы обучения"
  ],
  "Real Estate Fundamentals": [
    "Fundamentos de bienes raíces",
    "Основы недвижимости"
  ],
  "Sample course outline — not open for enrollment": [
    "Temario de muestra; inscripciones no disponibles",
    "Пример программы курса — запись не открыта"
  ],
  "Luxury Property Marketing": [
    "Marketing de propiedades de lujo",
    "Маркетинг премиальной недвижимости"
  ],
  "Sample workshop topic": [
    "Ejemplo de tema de taller",
    "Пример темы семинара"
  ],
  "Working with International Buyers": [
    "Cómo trabajar con compradores internacionales",
    "Работа с иностранными покупателями"
  ],
  "Sample educational concept": [
    "Ejemplo de concepto educativo",
    "Пример образовательной концепции"
  ],
  "Express interest in future education": [
    "Manifieste su interés en futuras actividades de formación",
    "Сообщите об интересе к будущим курсам"
  ],
  "Course or topic of interest": [
    "Curso o tema de interés",
    "Интересующий курс или тема"
  ],
  "Contact details from supplied reference; demo only.": [
    "Datos de contacto de la referencia proporcionada; solo demostración.",
    "Контактные данные из предоставленных материалов; демонстрация."
  ],
  "Full name": [
    "Nombre completo",
    "Имя и фамилия"
  ],
  "Email": [
    "Correo electrónico",
    "Электронная почта"
  ],
  "Interest": [
    "Área de interés",
    "Направление интереса"
  ],
  "Developments": [
    "Nuevos proyectos",
    "Новостройки"
  ],
  "Partnerships": [
    "Alianzas",
    "Партнёрства"
  ],
  "Message": [
    "Mensaje",
    "Сообщение"
  ],
  "Request consultation": [
    "Solicitar consulta",
    "Запросить консультацию"
  ],
  "Demo form — nothing is sent.": [
    "Formulario de demostración: no se envía información.",
    "Демонстрационная форма — данные не отправляются."
  ],
  "Private experiences on the water, shaped around your plans.": [
    "Experiencias privadas en el agua, adaptadas a sus planes.",
    "Частный отдых на воде с учётом ваших планов."
  ],
  "Request charter information": [
    "Solicitar información sobre alquiler",
    "Запросить информацию об аренде"
  ],
  "PERSONAL ADVISORY": [
    "ASESORÍA PERSONALIZADA",
    "ПЕРСОНАЛЬНЫЕ КОНСУЛЬТАЦИИ"
  ],
  "Your time on the water.": [
    "Su tiempo en el agua.",
    "Ваше время на воде."
  ],
  "Explore private charter options by destination, group size and preferred experience. Availability and operator arrangements require confirmation.": [
    "Explore opciones de alquiler privado según el destino, el tamaño del grupo y la experiencia deseada. La disponibilidad y los acuerdos con operadores requieren confirmación.",
    "Варианты частной аренды яхт с учётом направления, количества гостей и предпочтений. Доступность и условия операторов требуют подтверждения."
  ],
  "PRIVATE INQUIRY": [
    "CONSULTA PRIVADA",
    "ЧАСТНЫЙ ЗАПРОС"
  ],
  "Tell us about your plans.": [
    "Cuéntenos sus planes.",
    "Расскажите о своих планах."
  ],
  "Prototype inquiry form. No request is transmitted and no availability is confirmed.": [
    "Formulario de consulta del prototipo. No se envían solicitudes ni se confirma disponibilidad.",
    "Форма запроса прототипа. Заявка не отправляется, доступность не подтверждается."
  ],
  "Preferred destination": [
    "Destino de preferencia",
    "Предпочитаемое направление"
  ],
  "Charter date": [
    "Fecha de alquiler",
    "Дата аренды"
  ],
  "Duration": [
    "Duración",
    "Продолжительность"
  ],
  "Guests": [
    "Invitados",
    "Гости"
  ],
  "Phone": [
    "Teléfono",
    "Телефон"
  ],
  "Additional preferences": [
    "Preferencias adicionales",
    "Дополнительные пожелания"
  ],
  "Request information": [
    "Solicitar información",
    "Запросить информацию"
  ],
  "Call +1 (917) 675-9832 for general inquiries": [
    "Llame al +1 (917) 675-9832 para consultas generales",
    "По общим вопросам: +1 (917) 675-9832"
  ],
  "Private travel, tailored to your itinerary.": [
    "Viajes privados adaptados a su itinerario.",
    "Частные перелёты по вашему маршруту."
  ],
  "Future service concept · No live charter bookings": [
    "Concepto de servicio futuro · Sin reservas de vuelos activas",
    "Концепция будущей услуги · Бронирование перелётов недоступно"
  ],
  "Your journey, your preferences.": [
    "Su viaje, sus preferencias.",
    "Ваше путешествие, ваши предпочтения."
  ],
  "Explore a proposed private charter inquiry experience based on route, schedule and passenger needs.": [
    "Conozca el proceso de consulta propuesto para vuelos privados según la ruta, el horario y las necesidades de los pasajeros.",
    "Ознакомьтесь с будущим форматом запросов на частные перелёты с учётом маршрута, графика и потребностей пассажиров."
  ],
  "Departure airport or city": [
    "Aeropuerto o ciudad de salida",
    "Аэропорт или город вылета"
  ],
  "Destination airport or city": [
    "Aeropuerto o ciudad de destino",
    "Аэропорт или город назначения"
  ],
  "Travel date": [
    "Fecha de viaje",
    "Дата перелёта"
  ],
  "Passengers": [
    "Pasajeros",
    "Пассажиры"
  ],
  "REAL ESTATE · SELL": [
    "BIENES RAÍCES · VENTA",
    "НЕДВИЖИМОСТЬ · ПРОДАЖА"
  ],
  "Sell My Home": [
    "Vender mi propiedad",
    "Продать мою недвижимость"
  ],
  "A considered approach to presenting and selling your property.": [
    "Un enfoque cuidadoso para presentar y vender su propiedad.",
    "Взвешенный подход к презентации и продаже вашей недвижимости."
  ],
  "Request a consultation": [
    "Solicitar una consulta",
    "Запросить консультацию"
  ],
  "A considered selling experience": [
    "Un proceso de venta bien planificado",
    "Продуманный процесс продажи"
  ],
  "Discuss your property, prepare a presentation strategy and plan the next steps with Molina Group.": [
    "Converse sobre su propiedad, prepare una estrategia de presentación y planifique los próximos pasos con Molina Group.",
    "Обсудите вашу недвижимость, подготовьте стратегию презентации и спланируйте дальнейшие шаги с Molina Group."
  ],
  "Curated projects and developer representation.": [
    "Proyectos seleccionados y representación de desarrolladores.",
    "Избранные проекты и представительство девелоперов."
  ],
  "Explore projects": [
    "Explorar proyectos",
    "Смотреть проекты"
  ],
  "Explore 20 projects from the previous Molina website. Pricing and availability are available on request.": [
    "Explore 20 proyectos del sitio web anterior de Molina. Precios y disponibilidad a consultar.",
    "20 проектов с предыдущего сайта Molina. Цены и доступность — по запросу."
  ],
  "Search projects": [
    "Buscar proyectos",
    "Поиск проектов"
  ],
  "Location": [
    "Ubicación",
    "Район"
  ],
  "All locations": [
    "Todas las ubicaciones",
    "Все районы"
  ],
  "Enter project name": [
    "Ingrese el nombre del proyecto",
    "Введите название проекта"
  ],
  "Explore project": [
    "Explorar proyecto",
    "Подробнее о проекте"
  ],
  "Hospitality-inspired condominium living with interiors by DesignAgency.": [
    "Residencias inspiradas en la hotelería, con interiores de DesignAgency.",
    "Резиденции с гостиничной концепцией и интерьерами от DesignAgency."
  ],
  "Dolce & Gabbana-branded residences with furnished interiors and private outdoor loggias.": [
    "Residencias de la marca Dolce & Gabbana, con interiores amueblados y logias privadas al aire libre.",
    "Брендированные резиденции Dolce & Gabbana с меблированными интерьерами и частными открытыми лоджиями."
  ],
  "Furnished residences designed around flexible stays in Miami’s creative district.": [
    "Residencias amuebladas diseñadas para estancias flexibles en el distrito creativo de Miami.",
    "Меблированные резиденции для гибкого проживания в творческом районе Майами."
  ],
  "Two boutique residential concepts: Domus Brickell Park and Domus Brickell Center, both presented with hospitality-oriented flexible stays.": [
    "Dos conceptos residenciales boutique: Domus Brickell Park y Domus Brickell Center, ambos orientados a estancias flexibles con servicios de hotelería.",
    "Два бутиковых жилых проекта: Domus Brickell Park и Domus Brickell Center с концепцией гибкого проживания и гостиничного сервиса."
  ],
  "The source presents a residential project with bay views and rental reservation technology.": [
    "La fuente presenta un proyecto residencial con vistas a la bahía y tecnología de reservas de alquiler.",
    "В исходных материалах представлен жилой проект с видом на залив и системой бронирования аренды."
  ],
  "Naftali Group’s residential tower in the downtown Miami Worldcenter district.": [
    "Torre residencial de Naftali Group en el distrito Miami Worldcenter del centro de Miami.",
    "Жилая башня Naftali Group в районе Miami Worldcenter в центре Майами."
  ],
  "An oceanfront ARMANI/CASA project at 1550 N Ocean Blvd with single-residence-per-floor layouts.": [
    "Proyecto ARMANI/CASA frente al mar, en 1550 N Ocean Blvd, con una residencia por piso.",
    "Проект ARMANI/CASA на берегу океана по адресу 1550 N Ocean Blvd с одной резиденцией на этаж."
  ],
  "Pagani-branded waterfront residences with design involvement from Pagani Arte.": [
    "Residencias de la marca Pagani frente al agua, con participación de Pagani Arte en el diseño.",
    "Брендированные резиденции Pagani у воды с участием Pagani Arte в дизайне."
  ],
  "The William and Astor towers combine residential living with St. Regis hospitality.": [
    "Las torres William y Astor combinan la vida residencial con los servicios de hotelería de St. Regis.",
    "Башни William и Astor сочетают жилую недвижимость с гостиничным сервисом St. Regis."
  ],
  "A Casa Tua residential concept integrating dining, social spaces and landscaped environments.": [
    "Concepto residencial de Casa Tua que integra gastronomía, espacios sociales y áreas ajardinadas.",
    "Жилая концепция Casa Tua, объединяющая гастрономию, общественные пространства и озеленённые территории."
  ],
  "Furnished condominiums in the arts district, with NoMad hospitality and Casa Tua dining.": [
    "Condominios amueblados en el distrito artístico, con servicios de NoMad y gastronomía de Casa Tua.",
    "Меблированные резиденции в арт-районе с сервисом NoMad и гастрономией Casa Tua."
  ],
  "A waterfront residential concept with architecture by KPF and residential interiors by Tristan Auer.": [
    "Concepto residencial frente al agua con arquitectura de KPF e interiores de Tristan Auer.",
    "Жилая концепция у воды с архитектурой KPF и интерьерами Tristan Auer."
  ],
  "Waterfront residences with a hospitality concept associated with Major Food Group.": [
    "Residencias frente al agua con un concepto de hotelería asociado a Major Food Group.",
    "Резиденции у воды с гостиничной концепцией, связанной с Major Food Group."
  ],
  "Oceanfront homes with architecture by SOM and interiors by Rottet Studio.": [
    "Residencias frente al mar con arquitectura de SOM e interiores de Rottet Studio.",
    "Резиденции на берегу океана с архитектурой SOM и интерьерами Rottet Studio."
  ],
  "Two residential towers on the oceanfront with St. Regis services.": [
    "Dos torres residenciales frente al mar con servicios de St. Regis.",
    "Две жилые башни на берегу океана с сервисом St. Regis."
  ],
  "Mercedes-Benz-branded residential living with integrated technology and wellness spaces.": [
    "Residencias de la marca Mercedes-Benz con tecnología integrada y espacios de bienestar.",
    "Брендированные резиденции Mercedes-Benz с интегрированными технологиями и пространствами для отдыха и здоровья."
  ],
  "Waterfront residences with Meyer Davis kitchen design and extensive outdoor amenity space.": [
    "Residencias frente al agua con cocinas diseñadas por Meyer Davis y amplias áreas recreativas al aire libre.",
    "Резиденции у воды с дизайном кухонь от Meyer Davis и обширными зонами отдыха на открытом воздухе."
  ],
  "Furnished residential options with panoramic views and a substantial indoor-outdoor amenity program.": [
    "Opciones residenciales amuebladas con vistas panorámicas y amplias áreas de servicios interiores y exteriores.",
    "Меблированные резиденции с панорамными видами и обширной инфраструктурой внутри здания и на открытом воздухе."
  ],
  "Wellness-oriented residences with light-filled layouts and a focus on everyday health rituals.": [
    "Residencias orientadas al bienestar, con espacios luminosos y un enfoque en hábitos saludables cotidianos.",
    "Резиденции с концепцией wellness, светлыми планировками и акцентом на ежедневные здоровые привычки."
  ],
  "Bentley-branded oceanfront residences with vehicle elevators and private sky garages.": [
    "Residencias de la marca Bentley frente al mar, con elevadores para vehículos y garajes privados en altura.",
    "Брендированные резиденции Bentley на берегу океана с автомобильными лифтами и частными гаражами на высоте."
  ],
  "Explore new developments": [
    "Explore nuevos proyectos",
    "Изучите новостройки"
  ],
  "Project or preferred location": [
    "Proyecto o ubicación de preferencia",
    "Проект или предпочтительный район"
  ],
  "Perspectives on exceptional living.": [
    "Perspectivas sobre un estilo de vida excepcional.",
    "Взгляд на премиальный образ жизни."
  ],
  "Real estate, investment, lifestyle and stories from South Florida.": [
    "Bienes raíces, inversiones, estilo de vida e historias del sur de Florida.",
    "Недвижимость, инвестиции, образ жизни и истории Южной Флориды."
  ],
  "Explore stories": [
    "Explorar historias",
    "Читать материалы"
  ],
  "01 / THE JOURNAL": [
    "01 / LA REVISTA",
    "01 / ЖУРНАЛ"
  ],
  "Latest stories & videos": [
    "Últimas historias y videos",
    "Последние статьи и видео"
  ],
  "Explore articles and YouTube videos.": [
    "Explore artículos y videos de YouTube.",
    "Читайте статьи и смотрите видео на YouTube."
  ],
  "All": [
    "Todos",
    "Все"
  ],
  "Topic": [
    "Tema",
    "Тема"
  ],
  "All topics": [
    "Todos los temas",
    "Все темы"
  ],
  "Lifestyle": [
    "Estilo de vida",
    "Образ жизни"
  ],
  "Search stories": [
    "Buscar historias",
    "Поиск материалов"
  ],
  "Video · Real Estate": [
    "Video · Bienes raíces",
    "Видео · Недвижимость"
  ],
  "South Florida real estate — video format reference": [
    "Bienes raíces del sur de Florida: referencia de formato de video",
    "Недвижимость Южной Флориды — пример видеоформата"
  ],
  "External video example showing how a local luxury team presents its expertise.": [
    "Ejemplo de video externo que muestra cómo un equipo local de bienes raíces de lujo presenta su experiencia.",
    "Пример стороннего видео о том, как местная команда премиальной недвижимости представляет свою экспертизу."
  ],
  "Article · Investments": [
    "Artículo · Inversiones",
    "Статья · Инвестиции"
  ],
  "Preparing your property investment brief": [
    "Cómo preparar su perfil de inversión inmobiliaria",
    "Подготовка инвестиционного запроса по недвижимости"
  ],
  "Define objectives, time horizon and the information you need.": [
    "Defina sus objetivos, horizonte temporal y la información que necesita.",
    "Определите цели, инвестиционный горизонт и необходимые сведения."
  ],
  "Sample articles, editorial imagery and one explicitly labeled third-party video reference. No live Molina social feed is connected.": [
    "Artículos de muestra, imágenes editoriales y una referencia de video de terceros claramente identificada. No hay conexión activa con las redes sociales de Molina.",
    "Примеры статей, иллюстративные изображения и один явно обозначенный сторонний видеоматериал. Активная интеграция с соцсетями Molina отсутствует."
  ],
  "Have a question?": [
    "¿Tiene alguna pregunta?",
    "Есть вопросы?"
  ],
  "Speak with our team about your interests.": [
    "Converse con nuestro equipo sobre sus intereses.",
    "Обсудите ваши интересы с нашей командой."
  ],
  "Latest articles": [
    "Últimos artículos",
    "Последние статьи"
  ],
  "Explore articles about South Florida real estate, investments and lifestyle.": [
    "Explore artículos sobre bienes raíces, inversiones y estilo de vida en el sur de Florida.",
    "Читайте статьи о недвижимости, инвестициях и образе жизни Южной Флориды."
  ],
  "Sample editorial content for the prototype.": [
    "Contenido editorial de muestra para el prototipo.",
    "Демонстрационные материалы для прототипа."
  ],
  "Property tours, market perspectives and exceptional living.": [
    "Recorridos de propiedades, perspectivas del mercado y un estilo de vida excepcional.",
    "Обзоры недвижимости, взгляд на рынок и премиальный образ жизни."
  ],
  "Explore videos": [
    "Explorar videos",
    "Смотреть видео"
  ],
  "Prototype collection · channel import not connected.": [
    "Colección del prototipo · Importación del canal no conectada.",
    "Коллекция прототипа · Импорт с канала не подключён."
  ],
  "Market Insights": [
    "Análisis del mercado",
    "Обзоры рынка"
  ],
  "Property Tours": [
    "Recorridos de propiedades",
    "Обзоры объектов"
  ],
  "VIDEO": [
    "VIDEO",
    "ВИДЕО"
  ],
  "South Florida real estate — external video reference": [
    "Bienes raíces del sur de Florida: referencia de video externo",
    "Недвижимость Южной Флориды — сторонний видеоматериал"
  ],
  "external reference": [
    "referencia externa",
    "сторонний материал"
  ],
  "Exploring branded residences in Brickell": [
    "Residencias de marca en Brickell",
    "Брендированные резиденции в Brickell"
  ],
  "editorial placeholder": [
    "contenido editorial provisional",
    "демонстрационный материал"
  ],
  "Waterfront homes in South Florida": [
    "Viviendas frente al agua en el sur de Florida",
    "Недвижимость у воды в Южной Флориде"
  ],
  "Preparing an investment brief": [
    "Cómo preparar un perfil de inversión",
    "Подготовка инвестиционного запроса"
  ],
  "A guide to yacht acquisition": [
    "Guía para la compra de yates",
    "Руководство по покупке яхты"
  ],
  "Questions to ask about the Miami market": [
    "Preguntas clave sobre el mercado de Miami",
    "Основные вопросы о рынке Майами"
  ],
  "Search videos": [
    "Buscar videos",
    "Поиск видео"
  ],
  "Areas of collaboration": [
    "Áreas de colaboración",
    "Направления сотрудничества"
  ],
  "Project positioning": [
    "Posicionamiento del proyecto",
    "Позиционирование проекта"
  ],
  "Discuss your objectives and the appropriate scope of support.": [
    "Converse sobre sus objetivos y el alcance de apoyo adecuado.",
    "Обсудите ваши цели и необходимый объём поддержки."
  ],
  "Developer liaison": [
    "Enlace con desarrolladores",
    "Взаимодействие с девелоперами"
  ],
  "Broker and buyer engagement": [
    "Relaciones con agentes y compradores",
    "Работа с брокерами и покупателями"
  ],
  "Proposed service areas for review; no completed client work is claimed.": [
    "Áreas de servicio propuestas para revisión; no se afirma haber realizado trabajos para clientes.",
    "Предлагаемые направления услуг для согласования; выполненные клиентские проекты не заявлены."
  ],
  "Discuss your project": [
    "Conversemos sobre su proyecto",
    "Обсудим ваш проект"
  ],
  "Company or project name": [
    "Nombre de la empresa o del proyecto",
    "Название компании или проекта"
  ],
  "Position development projects with a tailored approach.": [
    "Posicione proyectos inmobiliarios con un enfoque personalizado.",
    "Индивидуальное позиционирование девелоперских проектов."
  ],
  "Coordinate sales activity and client communication.": [
    "Coordine la actividad de ventas y la comunicación con clientes.",
    "Координация продаж и коммуникации с клиентами."
  ],
  "Marketing services": [
    "Servicios de marketing",
    "Маркетинговые услуги"
  ],
  "Project storytelling and campaign planning.": [
    "Narrativa del proyecto y planificación de campañas.",
    "Презентация проекта и планирование кампаний."
  ],
  "Explore sales team management": [
    "Explorar la gestión de equipos de ventas",
    "Подробнее об управлении продажами"
  ],
  "Sample project presentation formats": [
    "Ejemplos de formatos de presentación de proyectos",
    "Примеры форматов презентации проектов"
  ],
  "Launch campaign": [
    "Campaña de lanzamiento",
    "Кампания запуска"
  ],
  "Sales team support": [
    "Apoyo al equipo de ventas",
    "Поддержка отдела продаж"
  ],
  "Sales collection": [
    "Materiales de ventas",
    "Материалы отдела продаж"
  ],
  "Sample project marketing materials": [
    "Ejemplos de materiales de marketing del proyecto",
    "Примеры маркетинговых материалов проекта"
  ],
  "Marketing": [
    "Marketing",
    "Маркетинг"
  ],
  "Digital property presentation": [
    "Presentación digital de propiedades",
    "Цифровая презентация недвижимости"
  ],
  "Sample listing presentation": [
    "Ejemplo de presentación de una propiedad",
    "Пример презентации объекта"
  ],
  "Sales workflow coordination": [
    "Coordinación de procesos de ventas",
    "Координация процессов продаж"
  ],
  "Lead follow-up": [
    "Seguimiento de prospectos",
    "Работа с потенциальными клиентами"
  ],
  "Reporting and team alignment": [
    "Informes y coordinación de equipos",
    "Отчётность и координация команды"
  ],
  "Broker networking": [
    "Red de contactos inmobiliarios",
    "Развитие брокерской сети"
  ],
  "Referral opportunities": [
    "Oportunidades de referidos",
    "Рекомендации клиентов"
  ],
  "Joint presentations": [
    "Presentaciones conjuntas",
    "Совместные презентации"
  ],
  "Discuss your partnership": [
    "Conversemos sobre su alianza",
    "Обсудим ваше партнёрство"
  ],
  "Co-branded campaigns": [
    "Campañas de marca compartida",
    "Совместные брендовые кампании"
  ],
  "Editorial collaborations": [
    "Colaboraciones editoriales",
    "Редакционные коллаборации"
  ],
  "Private client experiences": [
    "Experiencias para clientes privados",
    "Мероприятия для частных клиентов"
  ],
  "Breadcrumb": [
    "Ruta de navegación",
    "Навигационная цепочка"
  ],
  "Main navigation": [
    "Navegación principal",
    "Основная навигация"
  ],
  "Explore this direction": [
    "Explorar esta área",
    "Перейти к разделу"
  ],
  "Molina home": [
    "Inicio de Molina",
    "Главная Molina"
  ],
  "Editorial brand imagery": [
    "Imagen editorial de marca",
    "Иллюстративное изображение бренда"
  ],
  "Editorial reference": [
    "Imagen editorial de referencia",
    "Иллюстративное изображение"
  ],
  "Illustrative brand image": [
    "Imagen ilustrativa de marca",
    "Иллюстративное изображение бренда"
  ],
  "Contemporary waterfront architecture": [
    "Arquitectura contemporánea frente al agua",
    "Современная архитектура у воды"
  ],
  "Illustrative luxury yacht on Miami waters": [
    "Imagen ilustrativa de un yate de lujo en Miami",
    "Иллюстрация премиальной яхты в Майами"
  ],
  "Illustrative luxury motor yacht on Miami waters": [
    "Imagen ilustrativa de un yate a motor de lujo en Miami",
    "Иллюстрация премиальной моторной яхты в Майами"
  ],
  "Illustrative private jet at sunset": [
    "Imagen ilustrativa de un jet privado al atardecer",
    "Иллюстрация частного самолёта на закате"
  ],
  "Portrait from the supplied Molina brand materials": [
    "Retrato de los materiales de marca de Molina",
    "Портрет из бренд-материалов Molina"
  ],
  "Portrait from supplied materials": [
    "Retrato de los materiales proporcionados",
    "Портрет из предоставленных материалов"
  ],
  "Illustrative yacht drawing": [
    "Ilustración de un yate",
    "Иллюстрация яхты"
  ],
  "Editorial yachting imagery": [
    "Imagen editorial de yates",
    "Иллюстративное изображение яхт"
  ],
  "South Florida editorial waterfront imagery": [
    "Imagen editorial del sur de Florida frente al agua",
    "Иллюстративное изображение побережья Южной Флориды"
  ],
  "South Florida editorial architecture": [
    "Imagen editorial de arquitectura del sur de Florida",
    "Иллюстративное изображение архитектуры Южной Флориды"
  ],
  "Waterfront editorial reference": [
    "Imagen editorial frente al agua",
    "Иллюстративное изображение побережья"
  ],
  "Content format": [
    "Formato de contenido",
    "Формат контента"
  ],
  "Miami editorial image": [
    "Imagen editorial de Miami",
    "Иллюстративное изображение Майами"
  ],
  "Illustrative cover": [
    "Portada ilustrativa",
    "Иллюстративная обложка"
  ],
  "External YouTube video": [
    "Video externo de YouTube",
    "Стороннее видео YouTube"
  ],
  "Buy Real Estate": [
    "Comprar bienes raíces",
    "Купить недвижимость"
  ],
  "Rent Real Estate": [
    "Alquilar bienes raíces",
    "Арендовать недвижимость"
  ],
  "South Florida · Sample inventory only · Not connected to MLS": [
    "Sur de Florida · Inventario de muestra · Sin conexión a MLS",
    "Южная Флорида · Демо-каталог · Без подключения MLS"
  ],
  "♡ Save Search": [
    "♡ Guardar búsqueda",
    "♡ Сохранить поиск"
  ],
  "Price ▾": [
    "Precio ▾",
    "Цена ▾"
  ],
  "Beds ▾": [
    "Dormitorios ▾",
    "Спальни ▾"
  ],
  "Baths ▾": [
    "Baños ▾",
    "Ванные ▾"
  ],
  "Property Type ▾": [
    "Tipo de propiedad ▾",
    "Тип недвижимости ▾"
  ],
  "Filters ▾": [
    "Filtros ▾",
    "Фильтры ▾"
  ],
  "Default": [
    "Predeterminado",
    "По умолчанию"
  ],
  "Price: low to high": [
    "Precio: de menor a mayor",
    "Цена: по возрастанию"
  ],
  "Price: high to low": [
    "Precio: de mayor a menor",
    "Цена: по убыванию"
  ],
  "Newest": [
    "Más recientes",
    "Сначала новые"
  ],
  "Largest": [
    "Mayor superficie",
    "Сначала большие"
  ],
  "Map": [
    "Mapa",
    "Карта"
  ],
  "List": [
    "Lista",
    "Список"
  ],
  "Grid": [
    "Cuadrícula",
    "Плитка"
  ],
  "Illustrative map · Demo locations": [
    "Mapa ilustrativo · Ubicaciones de muestra",
    "Иллюстративная карта · Демо-локации"
  ],
  "Reset": [
    "Restablecer",
    "Сбросить"
  ],
  "Find your next home": [
    "Encuentre su próximo hogar",
    "Найдите свой новый дом"
  ],
  "Location or property preferences": [
    "Ubicación o preferencias de propiedad",
    "Район или пожелания к недвижимости"
  ],
  "Search properties": [
    "Buscar propiedades",
    "Поиск недвижимости"
  ],
  "City, neighborhood or property": [
    "Ciudad, zona o propiedad",
    "Город, район или объект"
  ],
  "Sort": [
    "Ordenar",
    "Сортировка"
  ],
  "Schematic South Florida map": [
    "Mapa esquemático del sur de Florida",
    "Схематическая карта Южной Флориды"
  ],
  "Zoom in": [
    "Acercar",
    "Увеличить"
  ],
  "Zoom out": [
    "Alejar",
    "Уменьшить"
  ],
  "Article · Real Estate · DEMO": [
    "Artículo · Bienes raíces · DEMO",
    "Статья · Недвижимость · ДЕМО"
  ],
  "Article · New Developments · DEMO": [
    "Artículo · Nuevos proyectos · DEMO",
    "Статья · Новостройки · ДЕМО"
  ],
  "Article · Yachting · DEMO": [
    "Artículo · Yates · DEMO",
    "Статья · Яхты · ДЕМО"
  ],
  "Article · Investments · DEMO": [
    "Artículo · Inversiones · DEMO",
    "Статья · Инвестиции · ДЕМО"
  ],
  "Video · Real Estate · DEMO": [
    "Video · Bienes raíces · DEMO",
    "Видео · Недвижимость · ДЕМО"
  ],
  "Start by defining the way you want to live: proximity to work, the waterfront, schools, and everyday amenities. Compare neighborhoods in person where possible.": [
    "Empiece por definir cómo quiere vivir: la cercanía al trabajo, al agua, a las escuelas y a los servicios cotidianos. Siempre que sea posible, visite y compare los distintos vecindarios.",
    "Начните с определения желаемого образа жизни: близость к работе, воде, школам и повседневной инфраструктуре. По возможности посетите и сравните районы лично."
  ],
  "Before making an offer, discuss financing, ownership costs, insurance and association requirements with qualified local professionals. Ask your advisor to explain the transaction process and the documents you will need.": [
    "Antes de presentar una oferta, consulte con profesionales locales calificados sobre financiamiento, costos de propiedad, seguros y requisitos de la asociación. Pida a su asesor que le explique el proceso de compraventa y los documentos necesarios.",
    "Перед тем как сделать предложение, обсудите финансирование, расходы на содержание, страхование и требования ассоциации собственников с квалифицированными местными специалистами. Попросите консультанта объяснить порядок сделки и необходимые документы."
  ],
  "Prototype content — editorial approval required before publication.": [
    "Contenido del prototipo: requiere aprobación editorial antes de publicarse.",
    "Материал прототипа — перед публикацией требуется редакционное согласование."
  ],
  "Discuss with our team": [
    "Converse con nuestro equipo",
    "Обсудить с нашей командой"
  ],
  "Related stories": [
    "Historias relacionadas",
    "Похожие материалы"
  ],
  "All stories": [
    "Todas las historias",
    "Все материалы"
  ],
  "Look beyond the brand name. Compare the floor plans, building services, developer track record and ongoing ownership costs.": [
    "Mire más allá de la marca. Compare los planos, los servicios del edificio, la trayectoria del desarrollador y los gastos recurrentes de propiedad.",
    "Не ограничивайтесь названием бренда. Сравните планировки, сервис здания, опыт девелопера и регулярные расходы на содержание недвижимости."
  ],
  "Ask for current availability, deposit terms, completion estimates and the applicable disclosures directly from the project representatives.": [
    "Solicite directamente a los representantes del proyecto información actualizada sobre disponibilidad, condiciones de depósito, plazos estimados de entrega y avisos legales aplicables.",
    "Запросите у представителей проекта актуальную доступность, условия внесения депозита, предполагаемые сроки завершения и необходимые юридические раскрытия."
  ],
  "Consider intended cruising areas, guest capacity, maintenance requirements and the support network before narrowing your selection.": [
    "Antes de reducir sus opciones, considere las zonas de navegación previstas, la capacidad de invitados, las necesidades de mantenimiento y la red de asistencia.",
    "Перед окончательным выбором оцените районы плавания, вместимость, требования к обслуживанию и доступность сервисной поддержки."
  ],
  "Arrange an independent survey and discuss operating costs, berthing and insurance with qualified specialists.": [
    "Organice una inspección náutica independiente y consulte con especialistas calificados sobre costos operativos, amarre y seguros.",
    "Организуйте независимый технический осмотр яхты и обсудите эксплуатационные расходы, стоянку и страхование с квалифицированными специалистами."
  ],
  "Define your objectives and risk tolerance before comparing opportunities. Consider your holding period, financing and potential operating costs.": [
    "Defina sus objetivos y tolerancia al riesgo antes de comparar oportunidades. Considere el plazo de tenencia, el financiamiento y los posibles costos operativos.",
    "Определите цели и допустимый риск, прежде чем сравнивать предложения. Учитывайте срок владения, финансирование и возможные эксплуатационные расходы."
  ],
  "Request independent legal, tax and financial advice before committing capital.": [
    "Solicite asesoría legal, fiscal y financiera independiente antes de comprometer capital.",
    "Перед вложением капитала получите независимые юридические, налоговые и финансовые консультации."
  ],
  "▶ Load external YouTube video": [
    "▶ Cargar video externo de YouTube",
    "▶ Загрузить стороннее видео YouTube"
  ],
  "Third-party content · David Siddons Group.": [
    "Contenido de terceros · David Siddons Group.",
    "Сторонний материал · David Siddons Group."
  ],
  "Watch on YouTube": [
    "Ver en YouTube",
    "Смотреть на YouTube"
  ],
  "This is a third-party video reference from David Siddons Group, included solely to demonstrate the video player. It is not a Molina Group or Katya Molina publication.": [
    "Este video de terceros, de David Siddons Group, se incluye únicamente para demostrar el reproductor. No es una publicación de Molina Group ni de Katya Molina.",
    "Это стороннее видео David Siddons Group, добавленное исключительно для демонстрации проигрывателя. Оно не является публикацией Molina Group или Кати Молиной."
  ],
  "New Developments · editorial placeholder": [
    "Nuevos proyectos · Contenido editorial provisional",
    "Новостройки · Демонстрационный материал"
  ],
  "Investments · editorial placeholder": [
    "Inversiones · Contenido editorial provisional",
    "Инвестиции · Демонстрационный материал"
  ],
  "Market Insights · editorial placeholder": [
    "Análisis del mercado · Contenido editorial provisional",
    "Обзоры рынка · Демонстрационный материал"
  ],
  "Property Tours · editorial placeholder": [
    "Recorridos de propiedades · Contenido editorial provisional",
    "Обзоры объектов · Демонстрационный материал"
  ],
  "Yachting · editorial placeholder": [
    "Yates · Contenido editorial provisional",
    "Яхты · Демонстрационный материал"
  ],
  "Real Estate · external reference": [
    "Bienes raíces · Referencia externa",
    "Недвижимость · Сторонний материал"
  ],
  "Illustrative editorial concept; not a published video.": [
    "Concepto editorial ilustrativo; no es un video publicado.",
    "Иллюстративная концепция, не опубликованное видео."
  ],
  "Copy page link": [
    "Copiar enlace de la página",
    "Копировать ссылку"
  ],
  "Editorial preview · no video attached": [
    "Vista previa editorial · Sin video adjunto",
    "Предварительный материал · Видео не добавлено"
  ],
  "No media connected.": [
    "No hay contenido multimedia conectado.",
    "Медиаматериал не подключён."
  ],
  "Video chapters": [
    "Capítulos del video",
    "Главы видео"
  ],
  "Sample chapter layout only.": [
    "Solo un ejemplo de estructura de capítulos.",
    "Только пример структуры глав."
  ],
  "Introduction": [
    "Introducción",
    "Введение"
  ],
  "Topic overview": [
    "Resumen del tema",
    "Обзор темы"
  ],
  "Closing notes": [
    "Comentarios finales",
    "Заключение"
  ],
  "About this video": [
    "Acerca de este video",
    "Об этом видео"
  ],
  "Editorial preview for the MOLINA video library. Original descriptions and transcripts will be imported or reviewed before publication.": [
    "Vista previa editorial de la videoteca de MOLINA. Las descripciones y transcripciones originales se importarán o revisarán antes de la publicación.",
    "Предварительный материал видеотеки MOLINA. Оригинальные описания и расшифровки будут импортированы или проверены до публикации."
  ],
  "Read transcript": [
    "Leer transcripción",
    "Читать расшифровку"
  ],
  "No verified transcript available. These are sample navigation cues, not spoken words.": [
    "No hay una transcripción verificada. Estas son referencias de navegación de muestra, no palabras pronunciadas.",
    "Проверенная расшифровка отсутствует. Это демонстрационные навигационные отметки, а не произнесённые слова."
  ],
  "Explore related content": [
    "Explorar contenido relacionado",
    "Похожие материалы"
  ],
  "Suggested editorial links; not verified subjects of the video.": [
    "Enlaces editoriales sugeridos; no son temas verificados del video.",
    "Рекомендуемые ссылки, а не подтверждённые темы видео."
  ],
  "Explore related development": [
    "Explorar proyecto relacionado",
    "Посмотреть связанный проект"
  ],
  "Explore related demo property": [
    "Explorar propiedad de muestra relacionada",
    "Посмотреть связанный демо-объект"
  ],
  "Related videos": [
    "Videos relacionados",
    "Похожие видео"
  ],
  "Third-party reference from David Siddons Group; not a Katya Molina publication.": [
    "Referencia de terceros de David Siddons Group; no es una publicación de Katya Molina.",
    "Сторонний материал David Siddons Group, не публикация Кати Молиной."
  ],
  "▶ Load YouTube video": [
    "▶ Cargar video de YouTube",
    "▶ Загрузить видео YouTube"
  ],
  "Open on YouTube": [
    "Abrir en YouTube",
    "Открыть на YouTube"
  ],
  "Technical seek markers, not verified chapters.": [
    "Marcadores técnicos de reproducción, no capítulos verificados.",
    "Технические отметки перемотки, не подтверждённые главы."
  ],
  "Start": [
    "Inicio",
    "Начало"
  ],
  "Seek test A": [
    "Prueba de reproducción A",
    "Тест перемотки A"
  ],
  "Seek test B": [
    "Prueba de reproducción B",
    "Тест перемотки B"
  ],
  "← Back to yachts": [
    "← Volver a yates",
    "← Вернуться к яхтам"
  ],
  "Fictional concept · Not actual yacht inventory": [
    "Concepto ficticio · No es inventario real de yates",
    "Вымышленная концепция · Не реальный каталог яхт"
  ],
  "Price on request": [
    "Precio a consultar",
    "Цена по запросу"
  ],
  "85 ft": [
    "85 pies",
    "85 футов"
  ],
  "72 ft": [
    "72 pies",
    "72 фута"
  ],
  "58 ft": [
    "58 pies",
    "58 футов"
  ],
  "Length": [
    "Eslora",
    "Длина"
  ],
  "Cabins": [
    "Camarotes",
    "Каюты"
  ],
  "Sample yacht profile for private brokerage consultations. Dimensions and specifications are fictional.": [
    "Ficha de muestra de un yate para consultas privadas de intermediación. Las dimensiones y especificaciones son ficticias.",
    "Демонстрационная карточка яхты для частных брокерских консультаций. Размеры и характеристики вымышлены."
  ],
  "Tell us what you are interested in": [
    "Cuéntenos qué le interesa",
    "Расскажите, что вас интересует"
  ],
  "Link copied": [
    "Enlace copiado",
    "Ссылка скопирована"
  ],
  "Link copied!": [
    "¡Enlace copiado!",
    "Ссылка скопирована!"
  ],
  "Copied!": [
    "¡Copiado!",
    "Скопировано!"
  ],
  "Copy link": [
    "Copiar enlace",
    "Копировать ссылку"
  ],
  "Video Library": [
    "Videos de YouTube",
    "Видео на YouTube"
  ],
  "Insights & Media": [
    "Blog",
    "Блог"
  ]
};
Object.assign(translations, {
  "Yachts for Sale": [
    "Yates en venta",
    "Яхты на продажу"
  ],
  "Property type": [
    "Tipo de propiedad",
    "Тип недвижимости"
  ],
  "All property types": [
    "Todos los tipos",
    "Все типы недвижимости"
  ],
  "Contact broker": [
    "Contactar al bróker",
    "Связаться с брокером"
  ],
  "Check availability": [
    "Consultar disponibilidad",
    "Уточнить доступность"
  ],
  "Request a viewing": [
    "Solicitar una visita",
    "Запросить просмотр"
  ],
  "Sale information": [
    "Información de venta",
    "Информация о продаже"
  ],
  "Charter information": [
    "Información de alquiler",
    "Информация об аренде"
  ],
  "Save": [
    "Guardar",
    "Сохранить"
  ],
  "Saved": [
    "Guardado",
    "Сохранено"
  ],
  "Share": [
    "Compartir",
    "Поделиться"
  ],
  "Weekly rate from": [
    "Tarifa semanal desde",
    "Стоимость недели от"
  ],
  "Asking price": [
    "Precio de venta",
    "Цена продажи"
  ],
  "Guests": [
    "Invitados",
    "Гости"
  ],
  "Yacht Type": [
    "Tipo de yate",
    "Тип яхты"
  ],
  "Asking Price": [
    "Precio de venta",
    "Цена продажи"
  ],
  "Weekly Rate": [
    "Tarifa semanal",
    "Стоимость недели"
  ],
  "Any": [
    "Cualquiera",
    "Любой"
  ],
  "Under 50 m": [
    "Menos de 50 m",
    "До 50 м"
  ],
  "50 m and above": [
    "50 m o más",
    "От 50 м"
  ],
  "Up to 12": [
    "Hasta 12",
    "До 12"
  ],
  "13 or more": [
    "13 o más",
    "От 13"
  ],
  "Motor yacht": [
    "Yate a motor",
    "Моторная яхта"
  ],
  "Sailing yacht": [
    "Velero",
    "Парусная яхта"
  ],
  "No matching yachts.": [
    "No se encontraron yates.",
    "Яхты не найдены."
  ],
  "Yacht name, builder or location": [
    "Nombre, astillero o ubicación",
    "Название, верфь или локация"
  ],
  "About the yacht": [
    "Acerca del yate",
    "О яхте"
  ],
  "Life on board": [
    "Vida a bordo",
    "Жизнь на борту"
  ],
  "Charter seasons": [
    "Temporadas de alquiler",
    "Сезоны аренды"
  ],
  "Specifications": [
    "Especificaciones",
    "Характеристики"
  ],
  "Summer": [
    "Verano",
    "Лето"
  ],
  "Winter": [
    "Invierno",
    "Зима"
  ],
  "Outdoor living": [
    "Espacios al aire libre",
    "Открытые пространства"
  ],
  "Private accommodation": [
    "Alojamiento privado",
    "Гостевые каюты"
  ],
  "Wellness": [
    "Bienestar",
    "Оздоровление"
  ],
  "On the water": [
    "En el agua",
    "На воде"
  ],
  "Onboard access": [
    "Acceso a bordo",
    "Доступ на борту"
  ],
  "Deck spaces": [
    "Espacios de cubierta",
    "Пространства палубы"
  ],
  "Our yacht services": [
    "Nuestros servicios de yates",
    "Наши услуги в сфере яхтинга"
  ],
  "Featured yacht references": [
    "Yates de referencia destacados",
    "Примеры яхт"
  ],
  "Yacht acquisition and private charter.": [
    "Compra de yates y alquiler privado.",
    "Покупка и частная аренда яхт."
  ],
  "Explore yacht acquisition": [
    "Explorar opciones de compra",
    "Подобрать яхту для покупки"
  ],
  "Plan a private experience": [
    "Planificar una experiencia privada",
    "Спланировать частный чартер"
  ],
  "External reference inventory · Design preview only · Not offered by MOLINA": [
    "Catálogo externo de referencia · Solo demostración · No es una oferta de MOLINA",
    "Внешний демонстрационный каталог · Не является предложением MOLINA"
  ],
  "Demonstration catalog — not live inventory.": [
    "Catálogo de demostración, sin inventario en tiempo real.",
    "Демонстрационный каталог, не реальные предложения."
  ],
  "Homes, condominiums and townhouses for sale or rent.": [
    "Casas, condominios y casas adosadas en venta o alquiler.",
    "Дома, квартиры и таунхаусы для покупки или аренды."
  ],
  "Office and retail property examples for sale or lease.": [
    "Ejemplos de oficinas y locales comerciales en venta o alquiler.",
    "Примеры офисных и торговых помещений для покупки или аренды."
  ],
  "Demo listing · Buy · Residential": [
    "Ejemplo · Compra · Residencial",
    "Демо · Покупка · Жилая недвижимость"
  ],
  "Demo listing · Rent · Residential": [
    "Ejemplo · Alquiler · Residencial",
    "Демо · Аренда · Жилая недвижимость"
  ],
  "Demo listing · Buy · Commercial": [
    "Ejemplo · Compra · Comercial",
    "Демо · Покупка · Коммерческая недвижимость"
  ],
  "Demo listing · Rent · Commercial": [
    "Ejemplo · Alquiler · Comercial",
    "Демо · Аренда · Коммерческая недвижимость"
  ],
  "Illustrative image": [
    "Imagen ilustrativa",
    "Иллюстративное изображение"
  ],
  "Yacht sales & charter": [
    "Venta y alquiler de yates",
    "Продажа и аренда яхт"
  ],
  "Discuss your next yacht.": [
    "Hablemos de su próximo yate.",
    "Обсудим вашу следующую яхту."
  ]
});
translations.Overview = ['Descripción general','Обзор'];
// L10N-001-A pilot copy. This shared source dictionary feeds both the legacy
// query-string translator and the deterministic static HTML pilot generator.
Object.assign(translations, {
  "Your Partner in Luxury & Business.": ["Su aliado en lujo y negocios.", "Ваш партнёр в сфере роскоши и бизнеса."],
  "MOLINA Group | Luxury & Business Advisory in Miami": ["MOLINA Group | Asesoría de lujo y negocios en Miami", "MOLINA Group | Консалтинг в сфере роскоши и бизнеса в Майами"],
  "Investments | Molina Group": ["Inversiones inmobiliarias | Molina Group", "Инвестиции в недвижимость | Molina Group"],
  "Contact | Molina Group": ["Contacto | Molina Group", "Контакты | Molina Group"],
  "Personal advisory for private clients, investors, developers and business partners.": ["Asesoría personalizada para clientes privados, inversionistas, desarrolladores y socios comerciales.", "Персональное консультирование частных клиентов, инвесторов, девелоперов и деловых партнёров."],
  "Explore our services": ["Explora nuestros servicios", "Наши направления"],
  "Explore Our Services": ["Explora nuestros servicios", "Наши направления"],
  "Buy · Rent · Sell": ["Comprar · Alquilar · Vender", "Покупка · Аренда · Продажа"],
  "Sales · Charter": ["Venta · Chárter", "Продажа · Чартер"],
  "Future direction": ["Dirección futura", "Перспективное направление"],
  "Discover projects": ["Descubre proyectos", "О проектах"],
  "Explore opportunities": ["Explora oportunidades", "Возможности"],
  "Personal advisory": ["Asesoría personalizada", "Персональное консультирование"],
  "Aviation is a future direction shown for concept approval. No live bookings.": ["La aviación se presenta como una posible dirección futura para evaluación conceptual. No se aceptan reservas.", "Авиация представлена как перспективное направление для обсуждения концепции. Бронирование недоступно."],
  "Business & Partnerships": ["Negocios y alianzas", "Бизнес и партнёрства"],
  "Working with developers, real estate professionals and luxury brands.": ["Colaboramos con desarrolladores, profesionales inmobiliarios y marcas de lujo.", "Сотрудничаем с девелоперами, специалистами по недвижимости и люксовыми брендами."],
  "For Developers": ["Para desarrolladores", "Для девелоперов"],
  "Project representation, marketing and sales support.": ["Representación de proyectos, marketing y apoyo a las ventas.", "Представление проектов, маркетинг и поддержка продаж."],
  "For Real Estate Professionals": ["Para profesionales inmobiliarios", "Для специалистов по недвижимости"],
  "Professional collaboration and business relationships.": ["Colaboración profesional y relaciones comerciales.", "Профессиональное сотрудничество и деловые отношения."],
  "For Brands & Media": ["Para marcas y medios", "Для брендов и медиа"],
  "Brand collaborations and media partnerships.": ["Colaboraciones con marcas y alianzas con medios.", "Сотрудничество с брендами и медиапартнёрами."],
  "About MOLINA Group": ["Acerca de MOLINA Group", "О MOLINA Group"],
  "About MOLINA ↗": ["Acerca de MOLINA ↗", "О MOLINA ↗"],
  "Meet Katya ↗": ["Conoce a Katya ↗", "Познакомьтесь с Катей ↗"],
  "Let's explore your next opportunity.": ["Exploremos su próxima oportunidad.", "Обсудим ваши следующие возможности."],
  "Leave your contact details and tell us what interests you.": ["Déjenos sus datos de contacto y cuéntenos qué le interesa.", "Оставьте контактные данные и расскажите, что вас интересует."],
  "Let's find your next opportunity.": ["Encontremos su próxima oportunidad.", "Найдём для вас подходящую возможность."],
  "Leave your contact details and discover opportunities tailored to your needs.": ["Déjenos sus datos de contacto para conocer oportunidades acordes con sus objetivos.", "Оставьте контактные данные, чтобы обсудить возможности с учётом ваших целей."],
  "A considered approach to real estate investment.": ["Un enfoque reflexivo para invertir en bienes raíces.", "Взвешенный подход к инвестициям в недвижимость."],
  "Real estate opportunities shaped around your objectives in South Florida.": ["Oportunidades inmobiliarias alineadas con sus objetivos en el sur de Florida.", "Возможности на рынке недвижимости Южной Флориды с учётом ваших целей."],
  "Discuss your objectives": ["Conversemos sobre sus objetivos", "Обсудить ваши цели"],
  "Whether you are exploring a site for development, a discreet acquisition or a potential partnership, we begin with your objectives and help you identify the appropriate next steps.": ["Ya sea que esté evaluando un terreno para desarrollar, una adquisición discreta o una posible alianza, comenzamos por sus objetivos y le ayudamos a definir los siguientes pasos.", "Если вы рассматриваете участок под застройку, закрытую сделку или потенциальное партнёрство, мы начинаем с ваших целей и помогаем определить дальнейшие шаги."],
  "Explore land acquisition and development opportunities with attention to location, intended use and the feasibility of your plans.": ["Explore oportunidades para adquirir terrenos y desarrollar proyectos, teniendo en cuenta la ubicación, el uso previsto y la viabilidad de sus planes.", "Рассматривайте возможности приобретения земли и реализации проектов с учётом расположения, назначения и реализуемости планов."],
  "Site search and acquisition criteria": ["Búsqueda de terrenos y criterios de adquisición", "Подбор участка и критерии приобретения"],
  "Location, market and development considerations": ["Ubicación, mercado y aspectos del desarrollo", "Расположение, рынок и параметры проекта"],
  "Coordination with independent zoning and due diligence specialists where needed": ["Coordinación con especialistas independientes en zonificación y debida diligencia cuando sea necesario", "При необходимости — координация с независимыми специалистами по зонированию и комплексной проверке"],
  "A discreet approach to sourcing or presenting real estate beyond conventional public listings, subject to availability and owner authorization.": ["Un enfoque discreto para buscar o presentar propiedades fuera de los canales públicos habituales, sujeto a disponibilidad y autorización del propietario.", "Конфиденциальный поиск или представление недвижимости вне общедоступных предложений — при наличии и с разрешения владельца."],
  "Private acquisition and disposition inquiries": ["Consultas sobre adquisiciones y ventas privadas", "Запросы по закрытым приобретениям и продажам"],
  "Property criteria and opportunity screening": ["Criterios inmobiliarios y evaluación inicial de oportunidades", "Критерии поиска и предварительная оценка возможностей"],
  "Introductions and transaction coordination where appropriate": ["Presentaciones y coordinación de operaciones cuando corresponda", "Знакомство сторон и координация сделки, если это уместно"],
  "Explore potential collaboration between landowners, developers and investors, starting with a clear understanding of each party’s objectives.": ["Explore posibles colaboraciones entre propietarios de terrenos, desarrolladores e inversionistas, partiendo de una comprensión clara de los objetivos de cada parte.", "Рассматривайте возможности сотрудничества владельцев земли, девелоперов и инвесторов, исходя из чёткого понимания целей каждой стороны."],
  "Project and partner objectives": ["Objetivos del proyecto y de los socios", "Цели проекта и партнёров"],
  "Potential real estate collaboration opportunities": ["Posibles oportunidades de colaboración inmobiliaria", "Возможности сотрудничества в сфере недвижимости"],
  "Introductions and coordination with independent legal and financial advisors": ["Presentaciones y coordinación con asesores legales y financieros independientes", "Знакомство с независимыми юридическими и финансовыми консультантами и координация взаимодействия"],
  "How we work": ["Cómo trabajamos", "Как мы работаем"],
  "THE FOUNDER": ["LA FUNDADORA", "ОСНОВАТЕЛЬ"],
  "Understand your objectives": ["Comprender sus objetivos", "Понять ваши цели"],
  "Clarify the asset type, location, budget and timing.": ["Precisar el tipo de activo, la ubicación, el presupuesto y los plazos.", "Уточнить тип актива, расположение, бюджет и сроки."],
  "Review the opportunity": ["Analizar la oportunidad", "Оценить возможность"],
  "Discuss relevant opportunities and information gaps.": ["Analizar las oportunidades pertinentes y la información que aún hace falta.", "Обсудить подходящие возможности и недостающую информацию."],
  "Coordinate next steps": ["Coordinar los siguientes pasos", "Согласовать дальнейшие шаги"],
  "Identify the appropriate parties and independent specialists.": ["Identificar a las partes y a los especialistas independientes adecuados.", "Определить подходящих участников и независимых специалистов."],
  "Real estate advisory and introductions only. Availability and terms are subject to confirmation. No offer of securities, guarantee of returns or legal, tax or investment advice.": ["Servicios limitados a asesoría inmobiliaria y presentaciones. La disponibilidad y las condiciones deben confirmarse. No constituye una oferta de valores, una garantía de rendimiento ni asesoría legal, fiscal o de inversión.", "Только консультации по недвижимости и представление сторон. Наличие и условия требуют подтверждения. Не является предложением ценных бумаг, гарантией доходности или юридической, налоговой либо инвестиционной консультацией."],
  "Please": ["Por favor,", "Пожалуйста,"],
  "contact MOLINA Group": ["contacte a MOLINA Group", "свяжитесь с MOLINA Group"],
  "to discuss your requirements.": ["para conversar sobre sus necesidades.", "чтобы обсудить ваши требования."],
  "Discuss an investment opportunity.": ["Conversemos sobre una oportunidad de inversión.", "Обсудим инвестиционную возможность."],
  "Get in touch": ["Contáctenos", "Связаться с нами"],
  "Our team": ["Nuestro equipo", "Наша команда"],
  "Real Estate Advisor": ["Asesora inmobiliaria", "Консультант по недвижимости"],
  "Full name *": ["Nombre completo *", "ФИО *"],
  "Email *": ["Correo electrónico *", "Электронная почта *"],
  "Interest *": ["Interés *", "Что вас интересует *"],
  "I'm interested in *": ["Me interesa *", "Меня интересует *"],
  "Select an option": ["Seleccione una opción", "Выберите вариант"],
  "Developer services": ["Servicios para desarrolladores", "Услуги для девелоперов"],
  "Investment budget": ["Presupuesto de inversión", "Инвестиционный бюджет"],
  "Buy real estate": ["Comprar una propiedad", "Покупка недвижимости"],
  "Rent real estate": ["Alquilar una propiedad", "Аренда недвижимости"],
  "Sell a property": ["Vender una propiedad", "Продажа недвижимости"],
  "New developments": ["Nuevos proyectos", "Новостройки"],
  "Business partnerships": ["Alianzas comerciales", "Деловое партнёрство"],
  "Other": ["Otro", "Другое"],
  "I agree to the Privacy Policy (preview only).": ["Acepto la Política de privacidad (solo vista previa).", "Я согласен(-на) с Политикой конфиденциальности (предварительный просмотр)."],
  "Submit request": ["Enviar solicitud", "Отправить запрос"],
  "Design preview only. No information is collected or sent.": ["Vista previa del diseño. No se recopila ni se envía información.", "Предварительный просмотр дизайна. Данные не собираются и не отправляются."],
  "Preview complete. No information was collected or sent.": ["Vista previa completada. No se recopiló ni se envió información.", "Предварительный просмотр завершён. Данные не собирались и не отправлялись."],
  "Continue with your contact details below.": ["Continúe con sus datos de contacto a continuación.", "Продолжите, указав контактные данные ниже."],
  "End date must be on or after start date.": ["La fecha de finalización debe ser igual o posterior a la fecha de inicio.", "Дата окончания должна совпадать с датой начала или быть позднее."],
  "Please fill out this field.": ["Complete este campo.", "Заполните это поле."],
  "Please enter a valid email address.": ["Ingrese una dirección de correo electrónico válida.", "Введите корректный адрес электронной почты."],
  "Your name": ["Su nombre", "Ваше имя"],
  "Email address": ["Correo electrónico", "Электронная почта"],
  "Tell us about your requirements": ["Cuéntenos qué necesita", "Расскажите, что вам нужно"],
  "Preferred price range": ["Rango de precio preferido", "Предпочтительный диапазон цены"]
});
Object.assign(translations, {
  "Real Estate | Molina Group": ["Bienes raíces | Molina Group", "Недвижимость | Molina Group"],
  "Buy Real Estate | Molina Group": ["Comprar una propiedad | Molina Group", "Покупка недвижимости | Molina Group"],
  "Rent Real Estate | Molina Group": ["Alquilar una propiedad | Molina Group", "Аренда недвижимости | Molina Group"],
  "Sell | Molina Group": ["Vender | Molina Group", "Продажа недвижимости | Molina Group"],
  "About | Molina Group": ["Nosotros | Molina Group", "О компании | Molina Group"],
  "Yachts | Molina Group": ["Yates | Molina Group", "Яхты | Molina Group"],
  "Aviation | Molina Group": ["Aviación | Molina Group", "Авиация | Molina Group"],
  "Academy | Molina Group": ["Academia | Molina Group", "Академия | Molina Group"],
  "Overview ↗": ["Resumen ↗", "Обзор ↗"],
  "St Regis Sunny Isles": ["St Regis Sunny Isles", "St Regis Sunny Isles"],
  "The Well Bay Harbour Islands": ["The Well Bay Harbour Islands", "The Well Bay Harbour Islands"],
  "About Molina ↗": ["Acerca de Molina ↗", "О Molina ↗"],
  "Get in touch ↗": ["Contáctenos ↗", "Связаться с нами ↗"],
  "View details ↗": ["Ver detalles ↗", "Подробнее ↗"],
  "Garden residence": ["Residencia con jardín", "Резиденция с садом"],
  "Oceanfront condominium": ["Condominio frente al mar", "Кондоминиум у океана"],
  "Bayview penthouse": ["Penthouse con vista a la bahía", "Пентхаус с видом на залив"],
  "Bayfront apartment": ["Apartamento frente a la bahía", "Апартаменты у залива"],
  "City studio": ["Estudio urbano", "Городская студия"],
  "Modern townhouse": ["Casa adosada moderna", "Современный таунхаус"],
  "Streetfront retail concept": ["Concepto comercial a pie de calle", "Торговое помещение с отдельным входом"],
  "Executive office concept": ["Concepto de oficina ejecutiva", "Офисное пространство представительского класса"],
  "Request a consultation ↗": ["Solicitar una consulta ↗", "Запросить консультацию ↗"],
  "Our team ↗": ["Nuestro equipo ↗", "Наша команда ↗"],
  "Contact us ↗": ["Contáctenos ↗", "Связаться с нами ↗"],
  "Request consultation ↗": ["Solicitar una consulta ↗", "Запросить консультацию ↗"],
  "Request current information about MOLINA Group, available content formats and partnership opportunities. Audience data and commercial terms will be provided when confirmed.": [
    "Solicite información actualizada sobre MOLINA Group, los formatos de contenido disponibles y las oportunidades de colaboración. Los datos de audiencia y las condiciones comerciales se facilitarán una vez confirmados.",
    "Запросите актуальную информацию о MOLINA Group, доступных форматах контента и возможностях сотрудничества. Данные об аудитории и коммерческие условия будут предоставлены после подтверждения."
  ],
  "Real estate representation, marketing and strategic collaboration for developers, professionals and luxury brands.": [
    "Representación inmobiliaria, marketing y colaboración estratégica para desarrolladores, profesionales y marcas de lujo.",
    "Представительство в сфере недвижимости, маркетинг и стратегическое сотрудничество для девелоперов, специалистов и премиальных брендов."
  ],
  "Built around your business objectives.": ["Diseñado en torno a sus objetivos comerciales.", "Работа строится вокруг целей вашего бизнеса."],
  "MOLINA Group brings together real estate, communication and relationship development. Explore the areas in which we can discuss a tailored scope of collaboration.": [
    "MOLINA Group combina experiencia inmobiliaria, comunicación y desarrollo de relaciones. Conozca las áreas en las que podemos conversar sobre una colaboración adaptada a sus objetivos.",
    "MOLINA Group объединяет экспертизу в недвижимости, коммуникации и развитии деловых отношений. Ознакомьтесь с направлениями, в которых мы можем обсудить формат сотрудничества под ваши задачи."
  ],
  "FOR DEVELOPERS": ["PARA DESARROLLADORES", "ДЛЯ ДЕВЕЛОПЕРОВ"],
  "FOR PROFESSIONALS": ["PARA PROFESIONALES", "ДЛЯ СПЕЦИАЛИСТОВ"],
  "FOR BRANDS & MEDIA": ["PARA MARCAS Y MEDIOS", "ДЛЯ БРЕНДОВ И СМИ"],
  "A coordinated approach to positioning a development and communicating its value to prospective buyers and real estate professionals.": [
    "Un enfoque coordinado para posicionar un proyecto y comunicar su valor a posibles compradores y profesionales inmobiliarios.",
    "Комплексный подход к позиционированию проекта и представлению его ценности потенциальным покупателям и специалистам по недвижимости."
  ],
  "Project positioning and buyer communication": ["Posicionamiento del proyecto y comunicación con compradores", "Позиционирование проекта и коммуникация с покупателями"],
  "Developer liaison and broker outreach": ["Enlace con el desarrollador y comunicación con corredores", "Взаимодействие с девелопером и брокерским сообществом"],
  "Market-facing presentation and feedback": ["Presentación al mercado y recopilación de comentarios", "Представление проекта рынку и сбор обратной связи"],
  "Translate a project’s identity into a consistent story across its launch, sales materials and digital presence.": [
    "Convierta la identidad de un proyecto en un relato coherente para su lanzamiento, sus materiales de venta y su presencia digital.",
    "Помогаем последовательно раскрыть идентичность проекта — от запуска и материалов для продаж до цифрового присутствия."
  ],
  "Messaging and launch planning": ["Estrategia de mensajes y planificación del lanzamiento", "Разработка сообщений и планирование запуска"],
  "Digital content and property presentation": ["Contenido digital y presentación inmobiliaria", "Цифровой контент и презентация недвижимости"],
  "Coordination of campaign materials": ["Coordinación de materiales de campaña", "Координация материалов кампании"],
  "Support organized sales activity by aligning communication, inquiry handling and team workflows with project objectives.": [
    "Apoye una actividad comercial organizada alineando la comunicación, la atención de consultas y los flujos de trabajo del equipo con los objetivos del proyecto.",
    "Помогаем выстроить продажи, согласуя коммуникацию, обработку обращений и рабочие процессы команды с целями проекта."
  ],
  "Sales process and lead follow-up": ["Proceso de ventas y seguimiento de prospectos", "Процесс продаж и сопровождение обращений"],
  "Team communication and coordination": ["Comunicación y coordinación del equipo", "Коммуникация и координация команды"],
  "Activity review and reporting priorities": ["Revisión de la actividad y prioridades de informes", "Анализ активности и приоритеты отчётности"],
  "Develop professional relationships around client referrals, property opportunities and shared market knowledge.": [
    "Desarrolle relaciones profesionales mediante referencias de clientes, oportunidades inmobiliarias y conocimiento compartido del mercado.",
    "Развивайте профессиональные связи через рекомендации клиентов, возможности в сфере недвижимости и обмен знаниями о рынке."
  ],
  "Broker and agent introductions": ["Presentaciones entre corredores y agentes", "Знакомство брокеров и агентов"],
  "Referral and cooperation discussions": ["Conversaciones sobre referencias y colaboración", "Обсуждение рекомендаций и сотрудничества"],
  "Joint property presentations where appropriate": ["Presentaciones conjuntas de propiedades cuando corresponda", "Совместные презентации объектов, если это уместно"],
  "Explore partnerships that connect real estate with complementary luxury and lifestyle brands.": [
    "Explore colaboraciones que vinculen el sector inmobiliario con marcas complementarias de lujo y estilo de vida.",
    "Рассмотрите сотрудничество, объединяющее недвижимость с близкими по ценностям премиальными брендами и брендами образа жизни."
  ],
  "Brand alignment and collaboration concepts": ["Afinidad de marca y conceptos de colaboración", "Соответствие брендов и концепции сотрудничества"],
  "Coordinated editorial and promotional formats": ["Formatos editoriales y promocionales coordinados", "Согласованные редакционные и рекламные форматы"],
  "Relationship development": ["Desarrollo de relaciones", "Развитие партнёрских отношений"],
  "Discuss editorial and digital content that communicates a property, project or brand to its intended audience.": [
    "Conversemos sobre contenido editorial y digital que presente una propiedad, un proyecto o una marca a su público objetivo.",
    "Обсудим редакционный и цифровой контент, который помогает представить объект, проект или бренд целевой аудитории."
  ],
  "Property and project storytelling": ["Narrativa de propiedades y proyectos", "Истории об объектах и проектах"],
  "Video, interviews and editorial formats": ["Videos, entrevistas y formatos editoriales", "Видео, интервью и редакционные форматы"],
  "Content planning and distribution discussions": ["Planificación de contenido y conversaciones sobre su distribución", "Планирование контента и обсуждение каналов распространения"],
  "Request media kit": ["Solicitar el kit de prensa", "Запросить медиакит"],
  "Request media kit ": ["Solicitar el kit de prensa ", "Запросить медиакит "],
  "Start a collaboration": ["Inicie una colaboración", "Начать сотрудничество"],
  "Share your brief": ["Comparta su propuesta", "Расскажите о своей задаче"],
  "Tell us about your project, audience and objectives.": ["Cuéntenos sobre su proyecto, su público y sus objetivos.", "Расскажите о проекте, аудитории и целях."],
  "Define the scope": ["Defina el alcance", "Определите формат"],
  "Discuss relevant services, responsibilities and expectations.": ["Conversemos sobre los servicios pertinentes, las responsabilidades y las expectativas.", "Обсудим подходящие услуги, обязанности и ожидания."],
  "Agree the next steps": ["Acuerde los próximos pasos", "Согласуйте следующие шаги"],
  "Confirm the proposed collaboration and commercial terms.": ["Confirme la colaboración propuesta y las condiciones comerciales.", "Подтвердите предложенный формат сотрудничества и коммерческие условия."],
  "Personal guidance for important real estate and lifestyle decisions.": ["Asesoría personal para decisiones importantes sobre bienes raíces y estilo de vida.", "Персональная поддержка при принятии важных решений о недвижимости и образе жизни."],
  "Your priorities come first.": ["Sus prioridades son lo primero.", "Ваши приоритеты — на первом месте."],
  "A personal conversation is the starting point. We take time to understand your preferences, circumstances and plans before discussing relevant opportunities in South Florida.": [
    "Todo comienza con una conversación personal. Antes de hablar sobre oportunidades relevantes en el sur de Florida, nos tomamos el tiempo para conocer sus preferencias, circunstancias y planes.",
    "Начинаем с личной беседы: сначала узнаём ваши предпочтения, обстоятельства и планы, а затем обсуждаем подходящие возможности в Южной Флориде."
  ],
  "Discuss your goals in a one-to-one conversation, whether you are considering a property, a move to South Florida or a new lifestyle direction.": [
    "Conversemos individualmente sobre sus objetivos, ya sea que esté considerando una propiedad, una mudanza al sur de Florida o un nuevo estilo de vida.",
    "Обсудите свои цели лично — будь то покупка недвижимости, переезд в Южную Флориду или новый образ жизни."
  ],
  "Your priorities, preferences and timing": ["Sus prioridades, preferencias y plazos", "Ваши приоритеты, предпочтения и сроки"],
  "Guidance on relevant MOLINA services": ["Orientación sobre los servicios pertinentes de MOLINA", "Рекомендации по подходящим услугам MOLINA"],
  "Coordination with appropriate specialists when required": ["Coordinación con los especialistas adecuados cuando sea necesario", "При необходимости — координация работы с профильными специалистами"],
  "A selective approach to exploring real estate, new developments, yachts and property investment opportunities according to your individual brief.": [
    "Un enfoque selectivo para explorar bienes raíces, nuevos proyectos, yates y oportunidades de inversión inmobiliaria según sus necesidades.",
    "Избирательный подход к поиску недвижимости, новостроек, яхт и инвестиционных возможностей с учётом вашего запроса."
  ],
  "Relevant opportunities based on your requirements": ["Oportunidades pertinentes según sus necesidades", "Возможности, соответствующие вашим требованиям"],
  "Consideration of lifestyle, location and practical needs": ["Consideración de su estilo de vida, ubicación y necesidades prácticas", "Учёт образа жизни, локации и практических потребностей"],
  "Discreet introductions and coordinated next steps": ["Presentaciones discretas y coordinación de los próximos pasos", "Деликатное знакомство с нужными специалистами и координация следующих шагов"],
  "A personal approach": ["Un enfoque personal", "Персональный подход"],
  "Listen": ["Escuchar", "Выслушать"],
  "Understand what matters to you.": ["Comprender qué es importante para usted.", "Понять, что важно именно вам."],
  "Curate": ["Seleccionar", "Подобрать"],
  "Discuss relevant options without unnecessary information.": ["Conversar sobre opciones pertinentes, sin información innecesaria.", "Обсудить подходящие варианты без лишней информации."],
  "Accompany": ["Acompañar", "Сопровождать"],
  "Help coordinate the next steps at your pace.": ["Ayudar a coordinar los próximos pasos a su ritmo.", "Помочь скоординировать следующие шаги в удобном для вас темпе."],
  "A personal approach.": ["Un enfoque personal.", "Персональный подход."],
  "External reference": ["Referencia externa", "Внешний источник"],
  "Confirmed partner information will be added when available.": ["La información confirmada de los socios se añadirá cuando esté disponible.", "Подтверждённая информация о партнёрах будет добавлена по мере её получения."],
  "Property valuation": ["Valoración de la propiedad", "Оценка недвижимости"],
  "Sell my property": ["Vender mi propiedad", "Продать недвижимость"],
  "Property address": ["Dirección de la propiedad", "Адрес объекта"],
  "Property Address": ["Dirección de la propiedad", "Адрес объекта"],
  "Selling timeline": ["Plazo de venta", "Сроки продажи"],
  "As soon as possible": ["Lo antes posible", "Как можно скорее"],
  "Within 3 months": ["En los próximos 3 meses", "В течение 3 месяцев"],
  "Within 6 months": ["En los próximos 6 meses", "В течение 6 месяцев"],
  "Just exploring": ["Solo estoy explorando", "Пока изучаю варианты"],
  "Condo": ["Condominio", "Кондоминиум"],
  "Single Family Home": ["Casa unifamiliar", "Отдельный дом"],
  "Townhouse": ["Casa adosada", "Таунхаус"],
  "Explore Private Jet Charter ↗": ["Explorar el alquiler de jets privados ↗", "Подробнее об аренде частных самолётов ↗"],
  "A personal approach.": ["Un enfoque personal.", "Персональный подход."],
  "Request a consultation": ["Solicitar una consulta", "Запросить консультацию"]
});
// L10N-001-C shared content: catalog, property, development and yacht routes.
Object.assign(translations, {
  'Buy Real Estate':['Comprar propiedades','Покупка недвижимости'],
  'Rent Real Estate':['Alquilar propiedades','Аренда недвижимости'],
  'South Florida · Sample inventory only · Not connected to MLS':['Sur de Florida · Inventario de muestra · No conectado al MLS','Южная Флорида · Только демонстрационные объекты · MLS не подключена'],
  'Search properties':['Buscar propiedades','Искать недвижимость'],
  'City, neighborhood or property':['Ciudad, barrio o propiedad','Город, район или объект'],
  'Search':['Buscar','Поиск'],
  '♡ Save Search':['♡ Guardar búsqueda','♡ Сохранить поиск'],
  'Price ▾':['Precio ▾','Цена ▾'],
  'Beds ▾':['Dormitorios ▾','Спальни ▾'],
  'Baths ▾':['Baños ▾','Ванные ▾'],
  'Property Type ▾':['Tipo de propiedad ▾','Тип недвижимости ▾'],
  'Filters ▾':['Filtros ▾','Фильтры ▾'],
  'Sort':['Ordenar','Сортировка'],
  'Default':['Predeterminado','По умолчанию'],
  'Price: low to high':['Precio: de menor a mayor','Цена: по возрастанию'],
  'Price: high to low':['Precio: de mayor a menor','Цена: по убыванию'],
  'Newest':['Más recientes','Сначала новые'],
  'Largest':['Mayor superficie','Наибольшая площадь'],
  'Grid':['Cuadrícula','Сетка'],
  'List':['Lista','Список'],
  'Map':['Mapa','Карта'],
  'Reset':['Restablecer','Сбросить'],
  'Reset all':['Restablecer todo','Сбросить всё'],
  'Any':['Cualquiera','Любой вариант'],
  'Apply':['Aplicar','Применить'],
  'Min':['Mín.','Мин.'],
  'Max':['Máx.','Макс.'],
  'Property type':['Tipo de propiedad','Тип недвижимости'],
  'Listing status':['Estado del anuncio','Статус объявления'],
  'Active':['Activo','Активно'],
  'Back on Market':['De nuevo en el mercado','Снова на рынке'],
  'Coming Soon':['Próximamente','Скоро в продаже'],
  'Basic Info':['Información básica','Основные сведения'],
  'Property Details':['Detalles de la propiedad','Характеристики объекта'],
  'Exterior & Property Features':['Exterior y características','Внешний вид и особенности'],
  'Furnished':['Amueblado','С мебелью'],
  'Pets allowed':['Se admiten mascotas','Можно с животными'],
  'Waterfront':['Frente al agua','У воды'],
  'Pool':['Piscina','Бассейн'],
  'Additional MLS-specific fields depend on the authorized provider and are not simulated.':['Los campos adicionales específicos del MLS dependen del proveedor autorizado y no se simulan.','Дополнительные поля MLS зависят от авторизованного провайдера и здесь не симулируются.'],
  'Price':['Precio','Цена'],
  'Beds':['Dormitorios','Спальни'],
  'Baths':['Baños','Ванные'],
  'Square feet':['Superficie (pies cuadrados)','Площадь (кв. футы)'],
  'Lot size (sqft)':['Superficie del terreno (pies²)','Площадь участка (кв. футы)'],
  'Year built':['Año de construcción','Год постройки'],
  'Monthly HOA ($)':['Cuota mensual de HOA ($)','Ежемесячный взнос HOA ($)'],
  'Unit level':['Planta de la unidad','Этаж объекта'],
  'Parking spaces':['Plazas de estacionamiento','Парковочные места'],
  'Days on site':['Días publicado','Дней на сайте'],
  'No matching sample properties. Try resetting filters.':['No hay propiedades de muestra que coincidan. Prueba a restablecer los filtros.','Подходящих демонстрационных объектов нет. Попробуйте сбросить фильтры.'],
  'sample properties':['propiedades de muestra','демонстрационных объектов'],
  'sample results':['resultados de muestra','демонстрационных результатов'],
  'Toggle favorite':['Alternar favorito','Добавить или убрать из избранного'],
  'Illustrative brand photograph':['Fotografía ilustrativa de marca','Иллюстративная фотография бренда'],
  'Illustrative map · Demo locations':['Mapa ilustrativo · Ubicaciones de demostración','Иллюстративная карта · Демонстрационные локации'],
  'Schematic South Florida map':['Mapa esquemático del sur de Florida','Схематичная карта Южной Флориды'],
  'Zoom in':['Acercar','Увеличить'],
  'Zoom out':['Alejar','Уменьшить'],
  'Find your next home':['Encuentra tu próximo hogar','Найдите свой следующий дом'],
  'Find your next home.':['Encuentra tu próximo hogar.','Найдите свой следующий дом.'],
  'Location or property preferences':['Ubicación o preferencias de propiedad','Местоположение или пожелания к объекту'],
  'Project or preferred location':['Proyecto o ubicación preferida','Проект или предпочтительное место'],
  'Demo only · No data is sent.':['Solo demostración · No se envían datos.','Демонстрация · Данные не отправляются.'],
  'Search saved in this browser.':['Búsqueda guardada en este navegador.','Поиск сохранён в этом браузере.'],
  'Search cannot be stored by this browser.':['Este navegador no puede guardar la búsqueda.','Этот браузер не может сохранить поиск.'],
  ' sample properties':[' propiedades de muestra',' демонстрационных объектов'],
  ' · demo':[' · demostración',' · демо'],
  ' beds · ':[' dormitorios · ',' спальни · '],
  ' baths · ':[' baños · ',' ванные · '],
  ' sqft':[' pies²',' кв. футов'],
  'Sample listing · Not MLS inventory':['Anuncio de muestra · No forma parte del inventario MLS','Демонстрационное объявление · Не из MLS'],
  'No matching sample properties. Try resetting filters.':['No hay propiedades de muestra que coincidan. Prueba a restablecer los filtros.','Подходящих демонстрационных объектов нет. Попробуйте сбросить фильтры.'],
  'View details ↗':['Ver detalles ↗','Подробнее ↗'],
  'New Developments':['Nuevos desarrollos','Новостройки'],
  'All New Developments':['Todos los nuevos desarrollos','Все новостройки'],
  'Curated projects and developer representation.':['Proyectos seleccionados y representación de promotores.','Подбор проектов и представление интересов застройщиков.'],
  'Explore 20 projects from the previous Molina website. Project status, prices and availability require confirmation.':['Explora 20 proyectos del sitio anterior de Molina. Es necesario confirmar el estado, los precios y la disponibilidad.','Ознакомьтесь с 20 проектами с предыдущего сайта Molina. Статус, цены и доступность необходимо подтвердить.'],
  'Search projects':['Buscar proyectos','Искать проекты'],
  'Enter project name':['Introduce el nombre del proyecto','Введите название проекта'],
  'Location':['Ubicación','Местоположение'],
  'All locations':['Todas las ubicaciones','Все локации'],
  'Search ↗':['Buscar ↗','Поиск ↗'],
  'Explore project ↗':['Ver proyecto ↗','Смотреть проект ↗'],
  'View all developments':['Ver todos los desarrollos','Все новостройки'],
  'Illustrative image':['Imagen ilustrativa','Иллюстративное изображение'],
  'Illustrative architecture image':['Imagen arquitectónica ilustrativa','Иллюстрация архитектуры'],
  'Project reference image — ':['Imagen de referencia del proyecto — ','Изображение проекта для справки — '],
  'Historical concept':['Concepto histórico','Историческая концепция'],
  'Illustrative image ·':['Imagen ilustrativa ·','Иллюстративное изображение ·'],
  'Location:':['Ubicación:','Местоположение:'],
  'MOLINA GROUP · SOUTH FLORIDA':['MOLINA GROUP · SUR DE FLORIDA','MOLINA GROUP · ЮЖНАЯ ФЛОРИДА'],
  'Project facts':['Datos del proyecto','Факты о проекте'],
  'Stories':['Pisos','Этажей'],
  'Residence sizes':['Superficie de las residencias','Площадь резиденций'],
  'Residence layouts':['Distribución de las residencias','Планировки резиденций'],
  'Built Form':['Tipología arquitectónica','Тип застройки'],
  'Proposed stories':['Pisos propuestos','Предполагаемая этажность'],
  'Proposed residences':['Residencias propuestas','Предполагаемое число резиденций'],
  'Additional source detail':['Información adicional de la fuente','Дополнительные сведения из источника'],
  'Amenities':['Servicios y amenidades','Удобства и инфраструктура'],
  'Features & amenities':['Características y amenidades','Особенности и удобства'],
  'Residence features':['Características de las residencias','Особенности резиденций'],
  'Developer & design':['Promotor y diseño','Застройщик и проектирование'],
  'Architecture':['Arquitectura','Архитектура'],
  'Interiors':['Interiores','Интерьеры'],
  'Builder':['Constructor','Застройщик'],
  'Gallery':['Galería','Галерея'],
  'Property gallery':['Galería de la propiedad','Галерея объекта'],
  'Gallery images are not available yet.':['Las imágenes de la galería aún no están disponibles.','Изображения галереи пока недоступны.'],
  'A closer look':['Más de cerca','Ближе к деталям'],
  'Previous website information. Current details require confirmation.':['Información del sitio anterior. Los datos actuales deben confirmarse.','Информация с предыдущего сайта. Актуальные сведения необходимо подтвердить.'],
  'Information from the previous Molina website. Current commercial terms and construction status require confirmation.':['Información del sitio anterior de Molina. Es necesario confirmar las condiciones comerciales actuales y el estado de construcción.','Информация с предыдущего сайта Molina. Текущие коммерческие условия и статус строительства необходимо подтвердить.'],
  'Historical project concept, not a current offer. The development site subsequently changed plans and ownership.':['Concepto histórico del proyecto; no es una oferta vigente. Posteriormente cambiaron los planes y la propiedad del terreno.','Историческая концепция проекта, не актуальное предложение. Позже планы и собственник участка изменились.'],
  'Features and team describe the original concept, not the replacement development.':['Las características y el equipo corresponden al concepto original, no al proyecto que lo reemplazó.','Характеристики и команда относятся к исходной концепции, а не к заменившему её проекту.'],
  'Map identifies the original development site, not a completed Viceroy building.':['El mapa señala el emplazamiento original del proyecto, no un edificio Viceroy terminado.','На карте показан исходный участок проекта, а не построенное здание Viceroy.'],
  'Area only; no street address was verified, so a map is not shown.':['Solo se conoce la zona; no se verificó una dirección postal, por lo que no se muestra el mapa.','Известен только район; точный адрес не подтверждён, поэтому карта не показана.'],
  'Verified building amenities, floor plans and availability are not supplied for this demonstration.':['Esta demostración no incluye amenidades verificadas del edificio, planos ni disponibilidad.','В этой демонстрации нет проверенных удобств здания, планировок и данных о доступности.'],
  'Original concept imagery; media rights and accuracy require approval before publication.':['Imágenes del concepto original; los derechos y la exactitud del material deben aprobarse antes de su publicación.','Изображения исходной концепции; права на материалы и их достоверность требуют согласования до публикации.'],
  'Original concept imagery; media permissions and accuracy require confirmation before publication.':['Imágenes del concepto original; es necesario confirmar los permisos y la exactitud antes de su publicación.','Изображения исходной концепции; разрешения на использование и достоверность необходимо подтвердить до публикации.'],
  'Project imagery is unavailable from its current source. The gallery will return when verified images are supplied.':['La fuente actual no ofrece imágenes del proyecto. La galería volverá cuando se proporcionen imágenes verificadas.','В текущем источнике нет изображений проекта. Галерея появится после получения проверенных изображений.'],
  'Project image unavailable':['Imagen del proyecto no disponible','Изображение проекта недоступно'],
  'This project image is unavailable from its current source.':['La fuente actual no ofrece esta imagen del proyecto.','В текущем источнике это изображение проекта недоступно.'],
  'Property overview':['Descripción de la propiedad','Об объекте'],
  'General information':['Información general','Общие сведения'],
  'Property facts':['Datos de la propiedad','Характеристики объекта'],
  'Transaction':['Tipo de operación','Тип сделки'],
  'Sale information':['Información de venta','Информация о продаже'],
  'Rental information':['Información de alquiler','Информация об аренде'],
  'Asking Price':['Precio solicitado','Запрашиваемая цена'],
  'Asking price':['Precio solicitado','Запрашиваемая цена'],
  'Illustrative asking price':['Precio solicitado ilustrativo','Пример запрашиваемой цены'],
  'Illustrative monthly rent':['Alquiler mensual ilustrativo','Пример ежемесячной аренды'],
  'Illustrative listing characteristic.':['Característica ilustrativa del anuncio.','Иллюстративная характеристика объекта.'],
  'Property information':['Información de la propiedad','Сведения об объекте'],
  'Property features':['Características de la propiedad','Особенности объекта'],
  'Features':['Características','Особенности'],
  'Neighborhood map only; no exact property location is represented.':['Solo se muestra un mapa del vecindario; no representa la ubicación exacta de la propiedad.','Показана только карта района; точное местоположение объекта не обозначено.'],
  'Explore the surrounding neighborhood. This sample listing has no verified street address.':['Explora el vecindario. Este anuncio de muestra no tiene una dirección postal verificada.','Изучите окрестности. У этого демонстрационного объекта нет подтверждённого адреса.'],
  'Similar homes':['Propiedades similares','Похожие дома'],
  'Similar properties':['Propiedades similares','Похожие объекты'],
  'Similar commercial properties':['Propiedades comerciales similares','Похожие коммерческие объекты'],
  'View all properties ↗':['Ver todas las propiedades ↗','Все объекты ↗'],
  'Illustrative listings selected by transaction type, property type, price, bedrooms and approximate area. Not live MLS data.':['Anuncios ilustrativos seleccionados por tipo de operación, tipo de propiedad, precio, dormitorios y zona aproximada. No son datos MLS en tiempo real.','Демонстрационные объявления отобраны по типу сделки, недвижимости, цене, спальням и примерному району. Это не актуальные данные MLS.'],
  'Request property information':['Solicitar información sobre la propiedad','Запросить информацию об объекте'],
  'Request information':['Solicitar información','Запросить информацию'],
  'Request information ↗':['Solicitar información ↗','Запросить информацию ↗'],
  'Contact us ↗':['Contáctanos ↗','Связаться с нами ↗'],
  'Request a viewing':['Solicitar una visita','Запросить просмотр'],
  'Schedule a tour':['Programar una visita','Запланировать показ'],
  'Let’s discuss your property needs':['Hablemos de lo que buscas en una propiedad','Обсудим ваши требования к недвижимости'],
  'Let’s explore your next opportunity.':['Exploremos tu próxima oportunidad.','Давайте рассмотрим вашу следующую возможность.'],
  'Personal guidance at every step.':['Acompañamiento personal en cada etapa.','Персональное сопровождение на каждом этапе.'],
  'Demo listing · ':['Anuncio de muestra · ','Демонстрационный объект · '],
  'Demo listing — not actual inventory. Concept imagery, price and specifications are fictional examples. Photos are not verified photographs of this property.':['Anuncio de muestra; no es una propiedad disponible. Las imágenes, el precio y las características son ejemplos ficticios. Las fotos no son imágenes verificadas de esta propiedad.','Демонстрационный объект, не реальный лот. Изображения, цена и характеристики приведены как вымышленные примеры. Фотографии не подтверждены как изображения этого объекта.'],
  'Demonstration listing information only.':['Solo información de demostración.','Только демонстрационная информация об объекте.'],
  'Sample ID: ':['ID de muestra: ','Демонстрационный ID: '],
  ' · Listing courtesy: verified listing brokerage required before publication.':[' · Cortesía de: se debe confirmar la agencia inmobiliaria antes de publicar.',' · Источник объявления: перед публикацией необходимо подтвердить брокерскую компанию.'],
  ' · Demo listing':[' · Anuncio de muestra',' · Демонстрационный объект'],
  ' · Historical concept':[' · Concepto histórico',' · Историческая концепция'],
  ' · Florida':[' · Florida',' · Флорида'],
  'Demo only. No information is collected or sent.':['Solo demostración. No se recopila ni se envía información.','Демонстрация. Информация не собирается и не отправляется.'],
  'I understand this is a design preview and no information is collected or sent.':['Entiendo que esto es una vista previa de diseño y que no se recopila ni se envía información.','Я понимаю, что это предварительный просмотр дизайна и информация не собирается и не отправляется.'],
  'Submission is disabled without JavaScript.':['El envío está desactivado sin JavaScript.','Отправка отключена без JavaScript.'],
  'Not offered in this preview':['No se ofrece en esta vista previa','Не предлагается в этом предварительном просмотре'],
  'External reference inventory · Design preview only · Not offered by MOLINA':['Inventario de referencia externo · Solo vista previa de diseño · No ofrecido por MOLINA','Внешние справочные объекты · Только предварительный просмотр дизайна · Не предлагается MOLINA'],
  'Original project concept':['Concepto original del proyecto','Исходная концепция проекта'],
  'Original launch partners':['Socios del lanzamiento original','Первоначальные партнёры запуска'],
  'Other South Florida developments':['Otros desarrollos del sur de Florida','Другие новостройки Южной Флориды'],
  'Pricing and completion':['Precios y finalización','Цены и сроки завершения'],
  'Contact a Molina Group representative to discuss your property requirements or request a private consultation.':['Contacta con un representante de Molina Group para hablar de tus necesidades inmobiliarias o solicitar una consulta privada.','Свяжитесь с представителем Molina Group, чтобы обсудить ваши требования к недвижимости или запросить частную консультацию.'],
  'A condo concept in Brickell, created to demonstrate the Molina property presentation and consultation journey. Explore the sample specifications and imagine how verified listing data will appear after integration.':['Concepto de condominio en Brickell creado para mostrar la presentación inmobiliaria de Molina y el proceso de consulta. Revisa las características de muestra y descubre cómo se presentarán los datos verificados tras la integración.','Концепция кондоминиума в Brickell, созданная для демонстрации презентации недвижимости Molina и процесса консультации. Ознакомьтесь с примерами характеристик и тем, как будут выглядеть проверенные данные после интеграции.'],
  'A commercial concept in Brickell, created to demonstrate the Molina property presentation and consultation journey. Explore the sample specifications and imagine how verified listing data will appear after integration.':['Concepto comercial en Brickell creado para mostrar la presentación inmobiliaria de Molina y el proceso de consulta. Revisa las características de muestra y descubre cómo se presentarán los datos verificados tras la integración.','Коммерческая концепция в Brickell, созданная для демонстрации презентации недвижимости Molina и процесса консультации. Ознакомьтесь с примерами характеристик и тем, как будут выглядеть проверенные данные после интеграции.'],
  'A commercial concept in Design District, created to demonstrate the Molina property presentation and consultation journey. Explore the sample specifications and imagine how verified listing data will appear after integration.':['Concepto comercial en Design District creado para mostrar la presentación inmobiliaria de Molina y el proceso de consulta. Revisa las características de muestra y descubre cómo se presentarán los datos verificados tras la integración.','Коммерческая концепция в Design District, созданная для демонстрации презентации недвижимости Molina и процесса консультации. Ознакомьтесь с примерами характеристик и тем, как будут выглядеть проверенные данные после интеграции.'],
  'A commercial concept in Wynwood, created to demonstrate the Molina property presentation and consultation journey. Explore the sample specifications and imagine how verified listing data will appear after integration.':['Concepto comercial en Wynwood creado para mostrar la presentación inmobiliaria de Molina y el proceso de consulta. Revisa las características de muestra y descubre cómo se presentarán los datos verificados tras la integración.','Коммерческая концепция в Wynwood, созданная для демонстрации презентации недвижимости Molina и процесса консультации. Ознакомьтесь с примерами характеристик и тем, как будут выглядеть проверенные данные после интеграции.'],
  'A condo concept in Downtown Miami, created to demonstrate the Molina property presentation and consultation journey. Explore the sample specifications and imagine how verified listing data will appear after integration.':['Concepto de condominio en el centro de Miami creado para mostrar la presentación inmobiliaria de Molina y el proceso de consulta. Revisa las características de muestra y descubre cómo se presentarán los datos verificados tras la integración.','Концепция кондоминиума в центре Майами, созданная для демонстрации презентации недвижимости Molina и процесса консультации. Ознакомьтесь с примерами характеристик и тем, как будут выглядеть проверенные данные после интеграции.'],
  'A condo concept in Miami Beach, created to demonstrate the Molina property presentation and consultation journey. Explore the sample specifications and imagine how verified listing data will appear after integration.':['Concepto de condominio en Miami Beach creado para mostrar la presentación inmobiliaria de Molina y el proceso de consulta. Revisa las características de muestra y descubre cómo se presentarán los datos verificados tras la integración.','Концепция кондоминиума в Miami Beach, созданная для демонстрации презентации недвижимости Molina и процесса консультации. Ознакомьтесь с примерами характеристик и тем, как будут выглядеть проверенные данные после интеграции.'],
  'A condo concept in Sunny Isles Beach, created to demonstrate the Molina property presentation and consultation journey. Explore the sample specifications and imagine how verified listing data will appear after integration.':['Concepto de condominio en Sunny Isles Beach creado para mostrar la presentación inmobiliaria de Molina y el proceso de consulta. Revisa las características de muestra y descubre cómo se presentarán los datos verificados tras la integración.','Концепция кондоминиума в Sunny Isles Beach, созданная для демонстрации презентации недвижимости Molina и процесса консультации. Ознакомьтесь с примерами характеристик и тем, как будут выглядеть проверенные данные после интеграции.'],
  'A single family home concept in Coral Gables, created to demonstrate the Molina property presentation and consultation journey. Explore the sample specifications and imagine how verified listing data will appear after integration.':['Concepto de vivienda unifamiliar en Coral Gables creado para mostrar la presentación inmobiliaria de Molina y el proceso de consulta. Revisa las características de muestra y descubre cómo se presentarán los datos verificados tras la integración.','Концепция частного дома в Coral Gables, созданная для демонстрации презентации недвижимости Molina и процесса консультации. Ознакомьтесь с примерами характеристик и тем, как будут выглядеть проверенные данные после интеграции.'],
  'A townhouse concept in Coconut Grove, created to demonstrate the Molina property presentation and consultation journey. Explore the sample specifications and imagine how verified listing data will appear after integration.':['Concepto de casa adosada en Coconut Grove creado para mostrar la presentación inmobiliaria de Molina y el proceso de consulta. Revisa las características de muestra y descubre cómo se presentarán los datos verificados tras la integración.','Концепция таунхауса в Coconut Grove, созданная для демонстрации презентации недвижимости Molina и процесса консультации. Ознакомьтесь с примерами характеристик и тем, как будут выглядеть проверенные данные после интеграции.'],
  'Waterfront residence in Brickell':['Residencia frente al agua en Brickell','Резиденция у воды в Brickell'],
  'A waterfront residential concept with architecture by KPF and residential interiors by Tristan Auer.':['Concepto residencial frente al agua con arquitectura de KPF e interiores residenciales de Tristan Auer.','Концепция жилого комплекса у воды с архитектурой KPF и интерьерами Tristan Auer.'],
  'An oceanfront ARMANI/CASA project at 1550 N Ocean Blvd with single-residence-per-floor layouts.':['Proyecto frente al mar ARMANI/CASA en 1550 N Ocean Blvd, con una residencia por planta.','Проект ARMANI/CASA на берегу океана по адресу 1550 N Ocean Blvd с одной резиденцией на этаже.'],
  'Dolce & Gabbana-branded residences with furnished interiors and private outdoor loggias.':['Residencias de Dolce & Gabbana con interiores amueblados y logias privadas al aire libre.','Резиденции под брендом Dolce & Gabbana с меблированными интерьерами и частными открытыми лоджиями.'],
  'Furnished residences designed around flexible stays in Miami’s creative district.':['Residencias amuebladas concebidas para estancias flexibles en el distrito creativo de Miami.','Меблированные резиденции для гибкого проживания в творческом районе Майами.'],
  'Two boutique residential concepts: Domus Brickell Park and Domus Brickell Center, both presented with hospitality-oriented flexible stays.':['Dos conceptos residenciales boutique: Domus Brickell Park y Domus Brickell Center, ambos con estancias flexibles y servicios de hospitalidad.','Две концепции бутик-резиденций — Domus Brickell Park и Domus Brickell Center — с гибким проживанием и гостиничными услугами.'],
  'The source presents a residential project with bay views and rental reservation technology.':['La fuente presenta un proyecto residencial con vistas a la bahía y tecnología para reservar alquileres.','Источник описывает жилой проект с видом на залив и технологией бронирования аренды.'],
  'Naftali Group’s residential tower in the downtown Miami Worldcenter district.':['Torre residencial de Naftali Group en el distrito Miami Worldcenter, en el centro de la ciudad.','Жилая башня Naftali Group в районе Miami Worldcenter в центре города.'],
  'Pagani-branded waterfront residences with design involvement from Pagani Arte.':['Residencias frente al agua de la marca Pagani, con participación de diseño de Pagani Arte.','Резиденции у воды под брендом Pagani с участием Pagani Arte в разработке дизайна.'],
  'A Casa Tua residential concept integrating dining, social spaces and landscaped environments.':['Concepto residencial de Casa Tua que integra gastronomía, espacios sociales y jardines.','Жилая концепция Casa Tua с ресторанами, общественными пространствами и озеленёнными территориями.'],
  'The William and Astor towers combine residential living with St. Regis hospitality.':['Las torres William y Astor combinan residencias con servicios de hospitalidad de St. Regis.','Башни William и Astor объединяют жилые резиденции и сервис St. Regis.'],
  'Two residential towers on the oceanfront with St. Regis services.':['Dos torres residenciales frente al mar con servicios de St. Regis.','Две жилые башни у океана с сервисом St. Regis.'],
  'Mercedes-Benz-branded residential living with integrated technology and wellness spaces.':['Residencias de la marca Mercedes-Benz con tecnología integrada y espacios de bienestar.','Резиденции под брендом Mercedes-Benz с интегрированными технологиями и пространствами для wellness.'],
  'Oceanfront homes with architecture by SOM and interiors by Rottet Studio.':['Residencias frente al mar con arquitectura de SOM e interiores de Rottet Studio.','Резиденции у океана с архитектурой SOM и интерьерами Rottet Studio.'],
  'Waterfront residences with a hospitality concept associated with Major Food Group.':['Residencias frente al agua con un concepto de hospitalidad asociado a Major Food Group.','Резиденции у воды с концепцией гостеприимства от Major Food Group.'],
  'Waterfront residences with Meyer Davis kitchen design and extensive outdoor amenity space.':['Residencias frente al agua con cocinas diseñadas por Meyer Davis y amplias amenidades al aire libre.','Резиденции у воды с кухнями от Meyer Davis и просторной инфраструктурой на открытом воздухе.'],
  'Wellness-oriented residences with light-filled layouts and a focus on everyday health rituals.':['Residencias centradas en el bienestar, con espacios luminosos y atención a los hábitos saludables cotidianos.','Резиденции с акцентом на wellness, светлыми планировками и повседневными практиками для здоровья.'],
  'Furnished condominiums in the arts district, with NoMad hospitality and Casa Tua dining.':['Condominios amueblados en el distrito artístico, con hospitalidad de NoMad y gastronomía de Casa Tua.','Меблированные кондоминиумы в арт-районе с сервисом NoMad и ресторанами Casa Tua.'],
  'Hospitality-inspired condominium living with interiors by DesignAgency.':['Жизнь в кондоминиуме с гостиничным сервисом и интерьерами DesignAgency.','Кондоминиум с гостиничным сервисом и интерьерами DesignAgency.'],
  '1–4 bedrooms':['1–4 dormitorios','1–4 спальни'],
  'Junior 1–3 bedrooms':['Distribuciones Junior de 1–3 dormitorios','Планировки Junior с 1–3 спальнями'],
  'Studio–2 bedrooms':['Студии и планировки с 1–2 спальнями','Студии и планировки с 1–2 спальнями'],
  'Studio–3 bedrooms':['Студии и планировки с 1–3 спальнями','Студии и планировки с 1–3 спальнями'],
  'Aventura · Historical concept':['Aventura · Concepto histórico','Aventura · Историческая концепция'],
  'Built Form':['Forma edificada','Тип застройки'],
  'Yachts for Sale':['Yates en venta','Яхты на продажу'],
  'Yacht Charter':['Alquiler de yates','Чартер яхт'],
  'Yacht Type':['Tipo de yate','Тип яхты'],
  '1 reference yacht':['1 yate de referencia','1 яхта для ознакомления'],
  'No matching yachts.':['No hay yates que coincidan.','Подходящих яхт нет.'],
  'Under €100m':['Menos de €100m','До €100m'],
  '€100m and above':['€100m o más','€100m и выше'],
  'Under €500k':['Menos de €500k','До €500k'],
  '€500k and above':['€500k o más','€500k и выше'],
  '50 m and above':['50 m o más','50 м и более'],
  'Under 50 m':['Menos de 50 m','Менее 50 м'],
  'Illustrative image ·':['Imagen ilustrativa ·','Иллюстративное изображение ·'],
  'About the yacht':['Acerca del yate','О яхте'],
  'Life on board':['Vida a bordo','Жизнь на борту'],
  'Charter information':['Información del chárter','Информация о чартере'],
  'Charter seasons':['Temporadas de chárter','Сезоны чартера'],
  'Weekly Rate':['Tarifa semanal','Стоимость за неделю'],
  'Weekly rate from':['Tarifa semanal desde','Стоимость за неделю от'],
  'Rate and availability subject to confirmation.':['La tarifa y la disponibilidad deben confirmarse.','Стоимость и доступность необходимо подтвердить.'],
  'Published reference range: €490,000–€580,000 per week. Seasonal rates, expenses and availability subject to confirmation.':['Rango de referencia publicado: €490,000–€580,000 por semana. Las tarifas de temporada, los gastos y la disponibilidad deben confirmarse.','Опубликованный справочный диапазон: €490,000–€580,000 в неделю. Сезонные тарифы, расходы и доступность требуют подтверждения.'],
  'Reference price and availability subject to confirmation with the original broker.':['El precio de referencia y la disponibilidad deben confirmarse con el corredor original.','Справочную цену и доступность необходимо подтвердить у исходного брокера.'],
  'Full original gallery':['Galería original completa','Полная исходная галерея'],
  'Full original gallery at Burgess':['Galería original completa en Burgess','Полная исходная галерея на сайте Burgess'],
  'Confirm arrangements with the operator':['Confirma los detalles con el operador','Согласуйте детали с оператором'],
  'Open-air dining and deck lounges, with outdoor cinema.':['Comedor al aire libre y salones en cubierta, con cine exterior.','Обеденная зона и лаунжи на палубе, кинотеатр под открытым небом.'],
  'Six double cabins, including a master suite with adjoining gym.':['Seis camarotes dobles, incluida una suite principal con gimnasio privado.','Шесть двухместных кают, включая мастер-каюту с отдельным спортзалом.'],
  'An 88-metre sailing yacht built by Perini Navi and refitted in 2023. Six double cabins accommodate 12 guests, with generous outdoor spaces and facilities for relaxation and entertainment.':['Yate de vela de 88 metros construido por Perini Navi y reacondicionado en 2023. Sus seis camarotes dobles alojan a 12 huéspedes y ofrece amplias zonas exteriores para descansar y disfrutar del entretenimiento.','88-метровая парусная яхта, построенная Perini Navi и обновлённая в 2023 году. Шесть двухместных кают рассчитаны на 12 гостей; предусмотрены просторные открытые зоны для отдыха и развлечений.'],
  'Delivered in 2021 by Feadship, VANISH is a large steel-hulled motor yacht with aluminium superstructure and design by Harrison Eidsgaard. Guest accommodation spans seven cabins.':['VANISH, entregado por Feadship en 2021, es un gran yate a motor con casco de acero, superestructura de aluminio y diseño de Harrison Eidsgaard. El alojamiento para huéspedes se distribuye en siete camarotes.','VANISH, построенная Feadship и переданная владельцу в 2021 году, — крупная моторная яхта со стальным корпусом, алюминиевой надстройкой и дизайном Harrison Eidsgaard. Для гостей предусмотрено семь кают.'],
  'An 88-metre sailing yacht built by Perini Navi and refitted in 2023.':['Парусная яхта длиной 88 метров, построенная Perini Navi и обновлённая в 2023 году.','88-метровая парусная яхта, построенная Perini Navi и обновлённая в 2023 году.'],
  'Full-beam owner suite and six additional guest cabins.':['Suite del propietario de manga completa y seis camarotes adicionales para huéspedes.','Мастер-каюта на всю ширину корпуса и ещё шесть гостевых кают.'],
  'Six double cabins accommodate 12 guests.':['Seis camarotes dobles con capacidad para 12 huéspedes.','Шесть двухместных кают рассчитаны на 12 гостей.'],
  'Gym and beach club.':['Gimnasio y club de playa.','Спортзал и пляжный клуб.'],
  'Gym and massage room.':['Gimnasio y sala de masajes.','Спортзал и массажная комната.'],
  'Two helicopter decks.':['Dos heliplataformas.','Две вертолётные площадки.'],
  'Two tenders.':['Dos embarcaciones auxiliares.','Два тендера.'],
  'Elevator connecting guest areas.':['Ascensor que conecta las zonas de huéspedes.','Лифт, соединяющий гостевые зоны.'],
  'Bahamas, Caribbean and other published cruising regions.':['Bahamas, el Caribe y otras zonas de navegación publicadas.','Багамы, Карибский бассейн и другие указанные районы плавания.'],
  'Mediterranean · Greece, Croatia, Italy, France and Turkey.':['Mediterráneo · Grecia, Croacia, Italia, Francia y Turquía.','Средиземное море · Греция, Хорватия, Италия, Франция и Турция.'],
  'How it works':['Cómo funciona','Как это работает'],
  'Summer':['Verano','Лето'],
  'Winter':['Invierno','Зима'],
  'Under 50 m':['Menos de 50 m','Менее 50 м'],
  'Yachts':['Yates','Яхты'],
  'Sale (demo)':['Venta (demostración)','Продажа (демо)'],
  'Lease (demo)':['Alquiler (demostración)','Аренда (демо)'],
  'Contact broker':['Contactar con el corredor','Связаться с брокером'],
  'External reference':['Referencia externa','Внешний источник'],
  'Illustrative listing characteristic.':['Característica ilustrativa del anuncio.','Иллюстративная характеристика объекта.'],
  'Original concept imagery; media rights and accuracy require approval before publication.':['Imágenes del concepto original; los derechos y la exactitud del material deben aprobarse antes de su publicación.','Изображения исходной концепции; права на материалы и их достоверность требуют согласования до публикации.'],
  'Demo listing · Brickell, Florida':['Anuncio de muestra · Brickell, Florida','Демонстрационный объект · Brickell, Флорида'],
  'Condominium · 3 bedrooms · 4 bathrooms · 2,450 sq ft':['Condominio · 3 dormitorios · 4 baños · 2,450 sq ft','Кондоминиум · 3 спальни · 4 ванные · 2,450 sq ft'],
  'City studio':['Estudio urbano','Городская студия'],
  'Contemporary residence':['Residencia contemporánea','Современная резиденция'],
  'Coastal apartment':['Apartamento costero','Апартаменты у побережья'],
  'Bayfront apartment':['Apartamento frente a la bahía','Апартаменты у залива'],
  'Bayview penthouse':['Penthouse con vistas a la bahía','Пентхаус с видом на залив'],
  'Waterfront residence':['Residencia frente al agua','Резиденция у воды'],
  'Modern townhouse':['Casa adosada moderna','Современный таунхаус'],
  'Modern private villa':['Villa privada moderna','Современная частная вилла'],
  'Garden residence':['Residencia con jardín','Резиденция с садом'],
  'Private garden home':['Casa privada con jardín','Частный дом с садом'],
  'Oceanfront condominium':['Condominio frente al mar','Кондоминиум у океана'],
  'Streetfront retail concept':['Concepto de local comercial a pie de calle','Концепция торгового помещения с выходом на улицу'],
  'Executive office concept':['Concepto de oficina ejecutiva','Концепция представительского офиса'],
  'Boutique office concept':['Concepto de oficina boutique','Концепция бутик-офиса'],
  'Creative workspace':['Espacio de trabajo creativo','Креативное рабочее пространство'],
  'Flexible office layout':['Distribución flexible de oficina','Гибкая планировка офиса'],
  'Open retail floor plan':['Planta diáfana para comercio','Открытая планировка торгового помещения'],
  'Street-facing storefront':['Escaparate orientado a la calle','Витрина со стороны улицы'],
  'Similar homes':['Propiedades similares','Похожие дома'],
  'Share your requirements':['Cuéntanos qué buscas','Расскажите о ваших пожеланиях'],
  'Check availability':['Consultar disponibilidad','Уточнить доступность'],
  'Personal advisory':['Asesoramiento personal','Персональная консультация'],
  'Private advisory':['Asesoramiento privado','Персональное сопровождение'],
  'Personal real estate consultation.':['Consulta inmobiliaria personal.','Персональная консультация по недвижимости.'],
  'Waterfront concept':['Concepto frente al agua','Концепция у воды'],
  'Premium kitchen finishes':['Acabados de cocina de alta calidad','Премиальная отделка кухни'],
  'Floor-to-ceiling glazing':['Ventanas de suelo a techo','Панорамное остекление от пола до потолка'],
  'Expansive terraces':['Amplias terrazas','Просторные террасы'],
  'Private elevator entry':['Acceso privado en ascensor','Отдельный вход с лифтовой площадки'],
  'Two-car garages':['Garajes para dos vehículos','Гаражи на два автомобиля'],
  'Dedicated parking':['Estacionamiento asignado','Закреплённые парковочные места'],
  'Building access':['Acceso al edificio','Доступ в здание'],
  'Concierge':['Conserjería','Консьерж-сервис'],
  'Valet':['Servicio de valet','Услуги парковщика'],
  'Butler service':['Servicio de mayordomo','Услуги дворецкого'],
  'Beach club':['Club de playa','Пляжный клуб'],
  'Private beach club':['Club de playa privado','Частный пляжный клуб'],
  'Private marina':['Marina privada','Частная марина'],
  'Marina access':['Acceso a la marina','Доступ к марине'],
  'Private cabanas':['Cabañas privadas','Частные кабаны'],
  'Pool and cabanas':['Piscina y cabañas','Бассейн и кабаны'],
  'Rooftop pool':['Piscina en la azotea','Бассейн на крыше'],
  'Lap pool':['Piscina de nado','Бассейн для плавания'],
  'Infinity pools':['Piscinas infinitas','Бассейны-инфинити'],
  'Resort-style pool and spa':['Piscina y spa estilo resort','Бассейн и спа в курортном стиле'],
  'Thermal spa':['Spa termal','Термальный спа'],
  'Wellness spa':['Spa de bienestar','Спа для оздоровления'],
  'Spa and hammam':['Spa y hammam','Спа и хаммам'],
  'Spa and salt room':['Spa y sala de sal','Спа и соляная комната'],
  'Fitness center':['Centro de fitness','Фитнес-центр'],
  'Fitness studio':['Estudio de fitness','Фитнес-студия'],
  'Fitness studios':['Estudios de fitness','Фитнес-студии'],
  'Outdoor fitness':['Fitness al aire libre','Фитнес на открытом воздухе'],
  'Wellness center':['Centro de bienestar','Центр wellness'],
  'Wellness facilities':['Instalaciones de bienestar','Инфраструктура wellness'],
  'Coworking':['Coworking','Коворкинг'],
  'Coworking spaces':['Espacios de coworking','Пространства для коворкинга'],
  'Work lounges':['Salas de trabajo','Рабочие лаунжи'],
  'Business lounge':['Salón de negocios','Бизнес-лаунж'],
  'Resident club':['Club de residentes','Клуб резидентов'],
  'Owners rooftop':['Azotea para propietarios','Крыша для владельцев'],
  'Rooftop dining':['Restaurante en la azotea','Ресторан на крыше'],
  'Private dining':['Comedor privado','Частная столовая'],
  'Dining facilities':['Espacios gastronómicos','Рестораны и обеденные зоны'],
  'Restaurant':['Restaurante','Ресторан'],
  'Dining':['Comedor','Обеденные зоны'],
  'Tea lounge':['Salón de té','Чайная гостиная'],
  'Entertainment lounge':['Salón de entretenimiento','Гостиная для отдыха'],
  'Sky lounge':['Sky lounge','Небесный лаунж'],
  'Cinema':['Cine','Кинотеатр'],
  'Outdoor cinema':['Cine al aire libre','Кинотеатр под открытым небом'],
  'Screening room':['Sala de proyección','Кинозал'],
  'Recording studio':['Estudio de grabación','Студия звукозаписи'],
  'Golf simulator':['Simulador de golf','Гольф-симулятор'],
  'Race simulator':['Simulador de carreras','Автосимулятор'],
  'Indoor padel':['Pádel cubierto','Падел-корт в помещении'],
  'Padel':['Pádel','Падел'],
  'Pickleball court':['Pista de pickleball','Корт для пиклбола'],
  'Outdoor living':['Vida al aire libre','Пространство для отдыха на свежем воздухе'],
  'Outdoor amenity area':['Зона удобств al aire libre','Зона инфраструктуры на открытом воздухе'],
  'Private gardens':['Jardines privados','Частные сады'],
  'Landscape':['Paisajismo','Ландшафтный дизайн'],
  'Pet facilities':['Instalaciones para mascotas','Инфраструктура для питомцев'],
  'Watersports storage':['Almacenamiento para deportes acuáticos','Хранение снаряжения для водного спорта'],
  'Electric house car':['Vehículo eléctrico del edificio','Электромобиль для жильцов'],
  'Smart home features':['Funciones de hogar inteligente','Функции умного дома'],
  'Dedicated elevators':['Ascensores exclusivos','Отдельные лифты'],
  'Private pools':['Piscinas privadas','Частные бассейны'],
  'Private accommodation':['Alojamiento privado','Частные жилые помещения'],
  'Onboard access':['Acceso a bordo','Доступ на борт'],
  'Deck spaces':['Espacios en cubierta','Пространства на палубе'],
  'Cruising speed':['Velocidad de crucero','Крейсерская скорость'],
  'Maximum speed':['Velocidad máxima','Максимальная скорость'],
  'Fuel consumption':['Consumo de combustible','Расход топлива'],
  'Gross tonnage':['Arqueo bruto','Валовая вместимость'],
  'Guest cabins':['Camarotes para huéspedes','Гостевые каюты'],
  'Cabins':['Camarotes','Каюты'],
  'Guests':['Huéspedes','Гости'],
  'Crew':['Tripulación','Экипаж'],
  'Flag':['Bandera','Флаг'],
  'Class':['Clase','Класс'],
  'Design':['Diseño','Дизайн'],
  'Hull':['Casco','Корпус'],
  'Superstructure':['Superestructura','Надстройка'],
  'Engines':['Motores','Двигатели'],
  'Beam':['Manga','Ширина'],
  'Draft':['Calado','Осадка'],
  'Length':['Eslora','Длина'],
  'Built':['Año de construcción','Год постройки'],
  'Refit':['Reacondicionamiento','Обновление'],
  'Motor yacht':['Yate a motor','Моторная яхта'],
  'Sailing yacht':['Yate de vela','Парусная яхта'],
  'Aluminium':['Aluminio','Алюминий'],
  'Steel':['Acero','Сталь'],
  'Original layouts':['Planos originales','Исходные планировки'],
  'Open retail floor plan':['Planta diáfana para comercio','Открытая планировка торгового помещения'],
  'Overview':['Resumen','Обзор'],
  'Sale (demo)':['Venta (demo)','Продажа (демо)'],
  'Rent (demo)':['Alquiler (demo)','Аренда (демо)'],
  'Real estate advisor':['Asesor inmobiliario','Консультант по недвижимости'],
  'Select an option':['Selecciona una opción','Выберите вариант'],
  "I'm interested in":['Me interesa','Меня интересует'],
  'Full name':['Nombre completo','Полное имя'],
  'Email':['Correo electrónico','Электронная почта'],
  'Phone':['Teléfono','Телефон'],
  'Message':['Mensaje','Сообщение'],
  'Submit ↗':['Enviar ↗','Отправить ↗'],
  'Share':['Compartir','Поделиться'],
  'Save':['Guardar','Сохранить'],
  'View agent profile ↗':['Ver perfil del agente ↗','Профиль агента ↗'],
  '← Back to properties':['← Volver a las propiedades','← К объектам'],
  'Full original gallery at Burgess':['Galería original completa en Burgess','Полная исходная галерея на сайте Burgess'],
  'Photo: Burgess ·':['Foto: Burgess ·','Фото: Burgess ·'],
  'Illustrative image ·':['Imagen ilustrativa ·','Иллюстративное изображение ·'],
  'Features and amenities':['Características y amenidades','Особенности и удобства'],
  'Specifications':['Especificaciones','Характеристики'],
  'Contact a Molina Group representative to discuss your property requirements or request a private consultation.':['Contacta con un representante de Molina Group para hablar de tus necesidades inmobiliarias o solicitar una consulta privada.','Свяжитесь с представителем Molina Group, чтобы обсудить ваши требования к недвижимости или запросить частную консультацию.'],
  'Find your next home':['Encuentra tu próximo hogar','Найдите свой следующий дом'],
  'Explore the surrounding neighborhood. This sample listing has no verified street address.':['Explora el vecindario. Este anuncio de muestra no tiene una dirección postal verificada.','Изучите окрестности. У этого демонстрационного объекта нет подтверждённого адреса.'],
  'External reference inventory · Design preview only · Not offered by MOLINA':['Inventario de referencia externo · Solo vista previa de diseño · No ofrecido por MOLINA','Внешние справочные объекты · Только предварительный просмотр дизайна · Не предлагается MOLINA'],
  Filters:['Filtros','Фильтры'],
  'Single Family Home':['Casa unifamiliar','Отдельный дом'],
  'Multi-Family':['Vivienda multifamiliar','Многоквартирный дом'],
  Condo:['Condominio','Кондоминиум'],
  Townhouse:['Casa adosada','Таунхаус'],
  'Mobile Home':['Casa prefabricada','Мобильный дом'],
  'Vacant Land':['Terreno sin construir','Земельный участок'],
  Commercial:['Comercial','Коммерческая недвижимость'],
  'Waterfront residence':['Residencia frente al agua','Резиденция у воды'],
  'Oceanfront condominium':['Condominio frente al mar','Кондоминиум у океана'],
  'Modern private villa':['Villa privada moderna','Современная частная вилла'],
  'Garden residence':['Residencia con jardín','Резиденция с садом'],
  'Bayview penthouse':['Penthouse con vistas a la bahía','Пентхаус с видом на залив'],
  'Boutique office concept':['Concepto de oficina boutique','Концепция бутик-офиса'],
  'Contemporary residence':['Residencia contemporánea','Современная резиденция'],
  'Coastal apartment':['Apartamento costero','Апартаменты у побережья'],
  'Private garden home':['Casa privada con jardín','Частный дом с садом'],
  'Bayfront apartment':['Apartamento frente a la bahía','Апартаменты у залива'],
  'Modern townhouse':['Casa adosada moderna','Современный таунхаус'],
  'City studio':['Estudio urbano','Городская студия'],
  'Active · demo':['Activo · demostración','Активно · демо'],
  'Back on Market · demo':['De nuevo en el mercado · demostración','Снова на рынке · демо'],
  'Coming Soon · demo':['Próximamente · demostración','Скоро в продаже · демо'],
  ' · Not MLS inventory':[' · No forma parte del inventario MLS',' · Не входит в базу MLS'],
  ' · demo':[' · demostración',' · демо'],
  'Editorial photographs for design review only; not verified property imagery.':['Fotografías editoriales solo para revisar el diseño; no son imágenes verificadas de la propiedad.','Редакционные фотографии только для оценки дизайна; это не подтверждённые изображения объекта.'],
  'Commercial · Office':['Comercial · Oficina','Коммерческая недвижимость · Офис'],
  'Commercial · Retail':['Comercial · Comercio minorista','Коммерческая недвижимость · Торговое помещение'],
  'Residential / urban setting':['Entorno residencial y urbano','Жилая городская среда'],
  'Illustrative renderings of the original project concept.':['Representaciones ilustrativas del concepto original del proyecto.','Иллюстративные визуализации исходной концепции проекта.'],
  'Rental reservation system (source excerpt)':['Sistema de reservas de alquiler (fragmento de la fuente)','Система бронирования аренды (фрагмент источника)'],
  '72 Park Residences':['72 Park Residences','72 Park Residences'],
  'Discuss this property.':['Hablemos de esta propiedad.','Обсудим этот объект.'],
  'Explore new developments.':['Explora nuevos desarrollos.','Посмотрите новые жилые проекты.'],
  'Plan your time on the water.':['Planifica tu tiempo en el agua.','Спланируйте отдых на воде.'],
  'Find a property':['Buscar una propiedad','Поиск недвижимости'],
  'Find your next home.':['Encuentra tu próximo hogar.','Найдите свой следующий дом.'],
  'Pricing and availability':['Precios y disponibilidad','Цены и доступность'],
  'Floor plans':['Planos de planta','Планировки'],
  'Residence information':['Información sobre las residencias','Информация о резиденциях'],
  'Private presentation':['Presentación privada','Персональная презентация'],
  'Other developments':['Otros desarrollos','Другие проекты'],
  Budget:['Presupuesto','Бюджет'],
  'Preferred location':['Ubicación preferida','Предпочтительное местоположение'],
  Bedrooms:['Dormitorios','Спальни'],
  'Residence type':['Tipo de residencia','Тип резиденции'],
  'Preferred number of bedrooms':['Número preferido de dormitorios','Предпочтительное число спален'],
  'City or neighborhood':['Ciudad o vecindario','Город или район'],
  'Bathrooms':['Baños','Ванные комнаты'],
  'Interior area':['Superficie interior','Внутренняя площадь'],
  'Area':['Zona','Район'],
  'Condominium living':['Vida en condominio','Жизнь в кондоминиуме'],
  'Sample property type and layout.':['Tipo y distribución ilustrativos de la propiedad.','Пример типа недвижимости и планировки.'],
  'Explore more':['Descubre más','Узнать больше'],
  'Let\'s discuss your property needs':['Hablemos de lo que buscas en una propiedad','Обсудим ваши требования к недвижимости'],
  'Original concept':['Concepto original','Исходная концепция'],
  'Residential / urban setting':['Entorno residencial y urbano','Жилая городская среда'],
  'Office layout':['Distribución de oficina','Планировка офиса'],
  'Urban business district':['Distrito empresarial urbano','Деловой городской район'],
  'Meeting room concept':['Concepto de sala de reuniones','Концепция переговорной'],
  'Customer access':['Acceso para clientes','Доступ для клиентов'],
  'Pool concept':['Concepto de piscina','Концепция бассейна'],
  'Oceanfront pool deck':['Terraza de piscina frente al mar','Терраса бассейна у океана'],
  'Bayfront pool':['Piscina frente a la bahía','Бассейн у залива'],
  'Pool deck':['Terraza de piscina','Терраса у бассейна'],
  'Beachfront amenities':['Amenidades frente a la playa','Инфраструктура у пляжа'],
  'Oceanfront fitness':['Fitness frente al mar','Фитнес у океана'],
  'Fitness':['Fitness','Фитнес'],
  'Spa':['Spa','Спа'],
  'Address':['Dirección','Адрес'],
  'Building details':['Detalles del edificio','Сведения о здании'],
  'Studio':['Estudio','Студия'],
  'Residences':['Residencias','Резиденции'],
  'Review tailored options':['Revisa opciones personalizadas','Рассмотреть индивидуальные варианты'],
  'Interiors by DesignAgency':['Interiores de DesignAgency','Интерьеры DesignAgency'],
  'Woods Bagot kitchen design':['Diseño de cocinas de Woods Bagot','Дизайн кухонь Woods Bagot'],
  'Casa Tua services':['Servicios de Casa Tua','Сервисы Casa Tua'],
  'Fortune International (source)':['Fortune International (fuente)','Fortune International (источник)'],
  'Boutique office concept in Design District':['Concepto de oficina boutique en Design District','Концепция бутик-офиса в Design District'],
  'Executive office concept in Brickell':['Concepto de oficina ejecutiva en Brickell','Концепция представительского офиса в Brickell'],
  'Streetfront retail concept in Wynwood':['Concepto de local comercial a pie de calle en Wynwood','Концепция торгового помещения на улице в Wynwood'],
  'Garden residence in Coconut Grove':['Residencia con jardín en Coconut Grove','Резиденция с садом в Coconut Grove'],
  'Oceanfront condominium in Sunny Isles Beach':['Condominio frente al mar en Sunny Isles Beach','Кондоминиум у океана в Sunny Isles Beach'],
  'Bayview penthouse in Miami Beach':['Penthouse con vistas a la bahía en Miami Beach','Пентхаус с видом на залив в Miami Beach'],
  'Contemporary residence in Brickell':['Residencia contemporánea en Brickell','Современная резиденция в Brickell'],
  'Bayfront apartment in Miami Beach':['Apartamento frente a la bahía en Miami Beach','Апартаменты у залива в Miami Beach'],
  'Coastal apartment in Sunny Isles Beach':['Apartamento costero en Sunny Isles Beach','Апартаменты у побережья в Sunny Isles Beach'],
  'City studio in Downtown Miami':['Estudio urbano en el centro de Miami','Городская студия в центре Майами'],
  'Modern townhouse in Coconut Grove':['Casa adosada moderna en Coconut Grove','Современный таунхаус в Coconut Grove'],
  'Private garden home in Coral Gables':['Casa privada con jardín en Coral Gables','Частный дом с садом в Coral Gables'],
  'Modern private villa in Coral Gables':['Villa privada moderna en Coral Gables','Современная частная вилла в Coral Gables'],
  'Infrared sauna':['Sauna infrarroja','Инфракрасная сауна'],
  'The original Viceroy concept brought together hospitality-led residential design, Arquitectonica architecture and DesignAgency interiors. The proposed development combined homes with resort-style shared spaces in the heart of Aventura.':['El concepto original de Viceroy reunió un diseño residencial inspirado en la hospitalidad, la arquitectura de Arquitectonica y los interiores de DesignAgency. El desarrollo propuesto combinaba viviendas con espacios compartidos estilo resort en el corazón de Aventura.','В исходной концепции Viceroy сочетались жилой дизайн с гостиничным сервисом, архитектура Arquitectonica и интерьеры DesignAgency. В проекте предлагались резиденции и общие пространства в курортном стиле в центре Aventura.']
});

// L10N-001-C static routes. Keep these aligned with the build generator's route manifest.
const catalogLocalizedRoutes = [
  'buy.html','rent.html','property-details.html','property-commercial.html',
  'property-commercial-office-lease.html','property-commercial-retail.html','property-garden.html',
  'property-oceanfront.html','property-penthouse.html','property-rent.html','property-rent-bay.html',
  'property-rent-ocean.html','property-rent-studio.html','property-rent-town.html',
  'property-rent-villa.html','property-villa.html','developments.html',
  'development-viceroy-residences.html','development-72-park-residences.html','development-888-brickell.html',
  'development-armani-casa.html','development-bentley-residences.html','development-domus-flats.html',
  'development-edge-house.html','development-icon-beach-hollywood.html','development-jem-residences.html',
  'development-mercedes-benz-places.html','development-nomad-residences-wynwood.html',
  'development-ora-by-casa-tua.html','development-pagani.html','development-rivage-bal-harbour.html',
  'development-st-regis-brickell.html','development-st-regis-sunny-isles.html',
  'development-the-residences-at-mandarin-oriental-miami.html','development-the-rider.html',
  'development-the-well-bay-harbour-islands.html','development-villa-miami.html',
  'yachts-for-sale.html','yacht-charter.html','yacht-details.html','yacht-charter-details.html'
];
Object.assign(translations, {
  'Commercial · 1 bathroom · 1,450 sq ft':['Comercial · 1 baño · 1,450 sq ft','Недвижимость коммерческого назначения · 1 ванная комната · 1,450 sq ft'],
  'Office · 1 bathroom · 1,800 sq ft':['Oficina · 1 baño · 1,800 sq ft','Офис · 1 ванная комната · 1,800 sq ft'],
  'Retail · 1 bathroom · 2,100 sq ft':['Comercio minorista · 1 baño · 2,100 sq ft','Торговое помещение · 1 ванная комната · 2,100 sq ft'],
  'Townhouse · 3 bedrooms · 3 bathrooms · 1,900 sq ft':['Casa adosada · 3 dormitorios · 3 baños · 1,900 sq ft','Таунхаус · 3 спальни · 3 ванные комнаты · 1,900 sq ft'],
  'Condominium · 3 bedrooms · 4 bathrooms · 2,450 sq ft':['Condominio · 3 dormitorios · 4 baños · 2,450 sq ft','Кондоминиум · 3 спальни · 4 ванные комнаты · 2,450 sq ft'],
  'Condo · 4 bedrooms · 5 bathrooms · 3,200 sq ft':['Condominio · 4 dormitorios · 5 baños · 3,200 sq ft','Кондоминиум · 4 спальни · 5 ванных комнат · 3,200 sq ft'],
  'Condo · 5 bedrooms · 6 bathrooms · 4,100 sq ft':['Condominio · 5 dormitorios · 6 baños · 4,100 sq ft','Кондоминиум · 5 спален · 6 ванных комнат · 4,100 sq ft'],
  'Condo · 2 bedrooms · 2 bathrooms · 1,450 sq ft':['Condominio · 2 dormitorios · 2 baños · 1,450 sq ft','Кондоминиум · 2 спальни · 2 ванные комнаты · 1,450 sq ft'],
  'Condo · 1 bedroom · 1 bathroom · 850 sq ft':['Condominio · 1 dormitorio · 1 baño · 850 sq ft','Кондоминиум · 1 спальня · 1 ванная комната · 850 sq ft'],
  'Condo · 3 bedrooms · 3 bathrooms · 1,950 sq ft':['Condominio · 3 dormitorios · 3 baños · 1,950 sq ft','Кондоминиум · 3 спальни · 3 ванные комнаты · 1,950 sq ft'],
  'Condo · Studio · 1 bathroom · 610 sq ft':['Condominio · Estudio · 1 baño · 610 sq ft','Кондоминиум · студия · 1 ванная комната · 610 sq ft'],
  'Townhouse · 3 bedrooms · 3 bathrooms · 2,100 sq ft':['Casa adosada · 3 dormitorios · 3 baños · 2,100 sq ft','Таунхаус · 3 спальни · 3 ванные комнаты · 2,100 sq ft'],
  'Single Family Home · 4 bedrooms · 4 bathrooms · 3,100 sq ft':['Vivienda unifamiliar · 4 dormitorios · 4 baños · 3,100 sq ft','Отдельный жилой дом · 4 спальни · 4 ванные комнаты · 3,100 sq ft'],
  'Single Family Home · 4 bedrooms · 3 bathrooms · 2,800 sq ft':['Vivienda unifamiliar · 4 dormitorios · 3 baños · 2,800 sq ft','Отдельный жилой дом · 4 спальни · 3 ванные комнаты · 2,800 sq ft'],
  '40,000 sq ft outdoor amenities (source)':['40,000 sq ft de amenidades exteriores (fuente)','40,000 sq ft благоустройства на открытом воздухе (источник)'],
  'Approx. 3,300–12,600 sq ft':['Aprox. 3,300–12,600 sq ft','Примерно 3,300–12,600 sq ft'],
  // L10N-001-D4: content hubs (blog.html, articles.html, videos.html)
  'Article · Yachts':['Artículo · Yates','Статья · Яхты'],
  'Editorial preview':['Vista previa editorial','Редакционный предпросмотр'],
  'No matching content. Try another search or topic.':['No hay contenido que coincida. Pruebe otra búsqueda u otro tema.','Ничего не найдено. Попробуйте другой запрос или тему.'],
  'Stories & videos':['Artículos y videos','Статьи и видео'],
  'Discover articles and videos about real estate, investments and lifestyle.':['Descubra artículos y videos sobre bienes raíces, inversiones y estilo de vida.','Статьи и видео о недвижимости, инвестициях и образе жизни.'],
  'Videos imported from the Molina YouTube archive. Articles remain editorial previews.':['Videos importados del archivo de YouTube de Molina. Los artículos siguen siendo vistas previas editoriales.','Видео импортированы из архива Molina на YouTube. Статьи пока остаются редакционным предпросмотром.'],
  'Explore our editorial collection.':['Explore nuestra colección editorial.','Познакомьтесь с нашей редакционной подборкой.'],
  'Prototype editorial content. Real channel import and editorial approval are pending. Third-party reference and unpublished video concepts are explicitly labeled.':['Contenido editorial de prototipo. La importación real del canal y la aprobación editorial están pendientes. Las referencias de terceros y los conceptos de video no publicados están identificados explícitamente.','Прототип редакционного контента. Импорт реального канала и редакционное утверждение ещё не выполнены. Материалы третьих лиц и неопубликованные концепции видео явно помечены.'],
  'Video library':['Videoteca','Видеотека'],
  'Explore our video collection.':['Explore nuestra colección de videos.','Познакомьтесь с нашей видеоколлекцией.'],
  // INTEGRATION-001:development-delta:start
  "Project team detail":["Equipo del proyecto","Команда проекта"],
  "Map location reflects the supplied project address.":["La ubicación en el mapa corresponde a la dirección del proyecto indicada.","Местоположение на карте соответствует указанному адресу проекта."],
  "Status":["Estado","Статус"],
  "Configuration":["Configuración","Конфигурация"],
  "Residence types":["Tipos de residencias","Типы резиденций"],
  "Under construction":["En construcción","Строится"],
  "Under construction (2026)":["En construcción (2026)","Строится (2026)"],
  "Under construction (ground broken April 2024)":["En construcción (obras iniciadas en abril de 2024)","Строится (строительство начато в апреле 2024 г.)"],
  "Under construction (vertical construction from March 2026)":["En construcción (construcción vertical desde marzo de 2026)","Строится (возведение надземной части с марта 2026 г.)"],
  "Completed (2025)":["Terminado (2025)","Построен (2025)"],
  "Completed and open":["Terminado y en funcionamiento","Построен и открыт"],
  "Studio to two bedrooms":["De estudio a dos dormitorios","От студий до квартир с двумя спальнями"],
  "Furnished studio to three-bedroom residences and penthouses":["Residencias amuebladas de estudio a tres dormitorios y penthouses","Меблированные резиденции от студий до трёх спален и пентхаусы"],
  "Two 19-story oceanfront towers; one full-floor residence per floor":["Dos torres de 19 pisos frente al océano; una residencia de planta completa por piso","Две 19-этажные башни на берегу океана; одна резиденция на этаж"],
  "Domus FLATS (Flexible Apartments for Temporary Stays): Domus Brickell Park and Domus Brickell Center":["Domus FLATS (Flexible Apartments for Temporary Stays, apartamentos flexibles para estancias temporales): Domus Brickell Park y Domus Brickell Center","Domus FLATS (Flexible Apartments for Temporary Stays — гибкие апартаменты для временного проживания): Domus Brickell Park и Domus Brickell Center"],
  "Two oceanfront towers on a 4.7-acre site with 435 feet of ocean frontage":["Dos torres frente al océano en un terreno de 4.7 acres con 435 pies de frente al mar","Две башни на берегу океана на участке 4,7 акра с береговой линией 435 футов"],
  "Two towers combining a Mandarin Oriental hotel and private residences":["Dos torres que combinan un hotel Mandarin Oriental y residencias privadas","Две башни, объединяющие отель Mandarin Oriental и частные резиденции"],
  "Private 32-slip marina":["Marina privada de 32 amarres","Частная марина на 32 места"],
  "Resident beach club":["Club de playa para residentes","Пляжный клуб для жителей"],
  "Casa Tua Cucina on the ground floor":["Casa Tua Cucina en la planta baja","Casa Tua Cucina на первом этаже"],
  "50,000 SF of interior and exterior amenity space":["50,000 SF de espacios de amenidades interiores y exteriores","50,000 SF внутренних и открытых пространств для отдыха"],
  "Bayfront infinity pool and indoor lap pool":["Piscina infinita frente a la bahía y piscina cubierta para nadar","Бассейн-инфинити с видом на залив и крытый бассейн для плавания"],
  "St. Regis butler and concierge service":["Servicio de mayordomo y conserjería de St. Regis","Услуги дворецкого и консьержа St. Regis"],
  "Sky lounge, drawing room and cognac room":["Sky lounge, salón y sala de coñac","Скай-лаунж, гостиная и коньячная комната"],
  "Current project facts were checked against developer, architect and trade-press sources on December 7, 2026. Figures on which sources disagree are omitted. Availability and commercial terms require direct confirmation.":["Los datos actuales del proyecto se verificaron el 7 de diciembre de 2026 con fuentes del desarrollador, del estudio de arquitectura y de la prensa especializada. Se omiten las cifras en las que las fuentes no coinciden. La disponibilidad y las condiciones comerciales requieren confirmación directa.","Текущие сведения о проекте сверены 7 декабря 2026 г. с данными девелопера, архитектурного бюро и отраслевой прессы. Цифры, по которым источники расходятся, не приводятся. Наличие и коммерческие условия требуют прямого подтверждения."],
  "Current project facts were checked against official developer and co-developer sources on December 7, 2026. Availability and commercial terms require direct confirmation.":["Los datos actuales del proyecto se verificaron el 7 de diciembre de 2026 con fuentes oficiales del desarrollador y del codesarrollador. La disponibilidad y las condiciones comerciales requieren confirmación directa.","Текущие сведения о проекте сверены 7 декабря 2026 г. с официальными данными девелопера и его партнёра по проекту. Наличие и коммерческие условия требуют прямого подтверждения."],
  "A planned 90-story Dolce&Gabbana-branded tower at 888 Brickell Avenue by JDS Development Group, with 259 residences, a hotel and design by Studio Sofield.":["Torre proyectada de 90 pisos con la marca Dolce&Gabbana en 888 Brickell Avenue, de JDS Development Group, con 259 residencias, un hotel y diseño de Studio Sofield.","Проектируемая 90-этажная башня под брендом Dolce&Gabbana на 888 Brickell Avenue от JDS Development Group: 259 резиденций, отель и дизайн Studio Sofield."],
  "A 12-story building under construction at 94 NE 29th Street where Wynwood and Midtown meet, with 146 furnished residences by Rilea Group and Ciprés.":["Edificio de 12 pisos en construcción en 94 NE 29th Street, donde se unen Wynwood y Midtown, con 146 residencias amuebladas de Rilea Group y Ciprés.","Строящееся 12-этажное здание на 94 NE 29th Street, на стыке Wynwood и Midtown: 146 меблированных резиденций от Rilea Group и Ciprés."],
  "Domus FLATS by North Development: furnished, flexible-stay residences in Brickell, presented as Domus Brickell Park and Domus Brickell Center.":["Domus FLATS de North Development: residencias amuebladas para estancias flexibles en Brickell, presentadas como Domus Brickell Park y Domus Brickell Center.","Domus FLATS от North Development: меблированные резиденции для гибкого проживания в Brickell — Domus Brickell Park и Domus Brickell Center."],
  "A 57-story Edgewater tower under construction at 1837 NE 4th Avenue by Grupo T&C, with Kobi Karp architecture and furnished, home-sharing-friendly residences.":["Torre de 57 pisos en construcción en Edgewater, en 1837 NE 4th Avenue, de Grupo T&C, con arquitectura de Kobi Karp y residencias amuebladas que admiten el alquiler compartido.","Строящаяся 57-этажная башня в Edgewater на 1837 NE 4th Avenue от Grupo T&C: архитектура Kobi Karp и меблированные резиденции с возможностью краткосрочной сдачи."],
  "A 67-story tower under construction at 1016 NE 2nd Avenue in Miami Worldcenter by Naftali Group, with Arquitectonica architecture and Rockwell Group interiors.":["Torre de 67 pisos en construcción en 1016 NE 2nd Avenue, en Miami Worldcenter, de Naftali Group, con arquitectura de Arquitectonica e interiores de Rockwell Group.","Строящаяся 67-этажная башня на 1016 NE 2nd Avenue в Miami Worldcenter от Naftali Group: архитектура Arquitectonica, интерьеры Rockwell Group."],
  "Two 19-story oceanfront towers at 1550 N Ocean Boulevard with 28 full-floor ARMANI/CASA residences, one residence per floor.":["Dos torres de 19 pisos frente al océano en 1550 N Ocean Boulevard, con 28 residencias ARMANI/CASA de planta completa, una por piso.","Две 19-этажные башни на берегу океана на 1550 N Ocean Boulevard: 28 резиденций ARMANI/CASA, каждая занимает целый этаж."],
  "The first Pagani residential project, under construction at 7940 West Drive in North Bay Village by Riviera Horizons, with design curated with Pagani Arte.":["El primer proyecto residencial de Pagani, en construcción en 7940 West Drive, en North Bay Village, de Riviera Horizons, con un diseño desarrollado junto a Pagani Arte.","Первый жилой проект Pagani, строящийся на 7940 West Drive в North Bay Village компанией Riviera Horizons; дизайн разработан совместно с Pagani Arte."],
  "A bayfront residential tower under construction at 1809 Brickell Avenue, pairing RAMSA architecture and Rockwell Group interiors with St. Regis residential service.":["Torre residencial frente a la bahía en construcción en 1809 Brickell Avenue, que combina la arquitectura de RAMSA y los interiores de Rockwell Group con el servicio residencial de St. Regis.","Строящаяся жилая башня на берегу залива на 1809 Brickell Avenue: архитектура RAMSA, интерьеры Rockwell Group и резидентский сервис St. Regis."],
  "A Casa Tua-curated residential tower in Brickell by Fortune International Group, designed by Arquitectonica with m2atelier interiors and short-term rental eligibility.":["Torre residencial en Brickell con la curaduría de Casa Tua, de Fortune International Group, diseñada por Arquitectonica, con interiores de m2atelier y apta para alquileres a corto plazo.","Жилая башня в Brickell с концепцией Casa Tua от Fortune International Group: проект Arquitectonica, интерьеры m2atelier, разрешена краткосрочная аренда."],
  "A completed nine-story NoMad-branded condominium at 2700 NW 2nd Avenue next to the Wynwood Walls, with 329 studio to two-bedroom residences and a Casa Tua Cucina.":["Condominio terminado de nueve pisos con la marca NoMad en 2700 NW 2nd Avenue, junto a Wynwood Walls, con 329 residencias de estudio a dos dormitorios y un Casa Tua Cucina.","Построенный девятиэтажный кондоминиум под брендом NoMad на 2700 NW 2nd Avenue рядом с Wynwood Walls: 329 резиденций от студий до квартир с двумя спальнями и ресторан Casa Tua Cucina."],
  "Two KPF-designed towers on Brickell Key by Swire Properties with Mandarin Oriental, combining a hotel with private residences.":["Dos torres diseñadas por KPF en Brickell Key, de Swire Properties junto con Mandarin Oriental, que combinan un hotel con residencias privadas.","Две башни по проекту KPF на Brickell Key от Swire Properties совместно с Mandarin Oriental, объединяющие отель и частные резиденции."],
  "A bayfront Edgewater tower at 710 NE 29th Street by Terra, One Thousand Group and Major Food Group, with ODP architecture and Charles & Co. interiors.":["Torre frente a la bahía en Edgewater, en 710 NE 29th Street, de Terra, One Thousand Group y Major Food Group, con arquitectura de ODP e interiores de Charles & Co.","Башня на берегу залива в Edgewater на 710 NE 29th Street от Terra, One Thousand Group и Major Food Group: архитектура ODP, интерьеры Charles & Co."],
  "A 25-story oceanfront building under construction at 10245 Collins Avenue with 56 residences, architecture by SOM and interiors by Rottet Studio.":["Edificio de 25 pisos frente al océano en construcción en 10245 Collins Avenue, con 56 residencias, arquitectura de SOM e interiores de Rottet Studio.","Строящееся 25-этажное здание на берегу океана на 10245 Collins Avenue: 56 резиденций, архитектура SOM, интерьеры Rottet Studio."],
  "Two oceanfront towers under construction at 18801 Collins Avenue by Fortune International Group and Château Group, designed by Arquitectonica on a 4.7-acre site.":["Dos torres frente al océano en construcción en 18801 Collins Avenue, de Fortune International Group y Château Group, diseñadas por Arquitectonica en un terreno de 4.7 acres.","Две строящиеся башни на берегу океана на 18801 Collins Avenue от Fortune International Group и Château Group по проекту Arquitectonica на участке площадью 4,7 акра."],
  "A 67-story Mercedes-Benz-branded tower at 191 SW 12th Street in Brickell by JDS Development Group, designed by SHoP Architects with Woods Bagot interiors.":["Torre de 67 pisos con la marca Mercedes-Benz en 191 SW 12th Street, en Brickell, de JDS Development Group, diseñada por SHoP Architects con interiores de Woods Bagot.","67-этажная башня под брендом Mercedes-Benz на 191 SW 12th Street в Brickell от JDS Development Group: проект SHoP Architects, интерьеры Woods Bagot."],
  "A 38-story waterfront tower at 3724 South Ocean Drive by Related Group and BH Group, with Meyer Davis interiors, a private marina and a resident beach club.":["Torre de 38 pisos frente al agua en 3724 South Ocean Drive, de Related Group y BH Group, con interiores de Meyer Davis, marina privada y club de playa para residentes.","38-этажная башня у воды на 3724 South Ocean Drive от Related Group и BH Group: интерьеры Meyer Davis, частная марина и пляжный клуб для жителей."],
  "A completed 22-story residential tower at 580 72nd Street in North Beach, developed by Lefferts with architecture by Built Form.":["Torre residencial terminada de 22 pisos en 580 72nd Street, en North Beach, desarrollada por Lefferts con arquitectura de Built Form.","Построенная 22-этажная жилая башня на 580 72nd Street в North Beach: девелопер Lefferts, архитектура Built Form."],
  "THE WELL-branded wellness residences at 1177 Kane Concourse in Bay Harbor Islands by Terra, with Arquitectonica architecture and Meyer Davis interiors.":["Residencias de bienestar con la marca THE WELL en 1177 Kane Concourse, en Bay Harbor Islands, de Terra, con arquitectura de Arquitectonica e interiores de Meyer Davis.","Велнес-резиденции под брендом THE WELL на 1177 Kane Concourse в Bay Harbor Islands от Terra: архитектура Arquitectonica, интерьеры Meyer Davis."],
  "A Bentley-branded oceanfront tower under construction at 18401 Collins Avenue by Dezer Development, with 216 residences and Sieger Suarez architecture.":["Torre frente al océano con la marca Bentley en construcción en 18401 Collins Avenue, de Dezer Development, con 216 residencias y arquitectura de Sieger Suarez.","Строящаяся башня на берегу океана под брендом Bentley на 18401 Collins Avenue от Dezer Development: 216 резиденций, архитектура Sieger Suarez."],
  "Developers: JDS Development Group":["Desarrolladores: JDS Development Group","Девелоперы: JDS Development Group"],
  "Developers: Lefferts":["Desarrolladores: Lefferts","Девелоперы: Lefferts"],
  "Developers: SP Developments and partners":["Desarrolladores: SP Developments y socios","Девелоперы: SP Developments и партнёры"],
  "Developers: Dezer Development (with Bentley Motors)":["Desarrolladores: Dezer Development (con Bentley Motors)","Девелоперы: Dezer Development (совместно с Bentley Motors)"],
  "Developers: North Development (Oak Capital and Edifica joint venture)":["Desarrolladores: North Development (empresa conjunta de Oak Capital y Edifica)","Девелоперы: North Development (совместное предприятие Oak Capital и Edifica)"],
  "Developers: Grupo T&C":["Desarrolladores: Grupo T&C","Девелоперы: Grupo T&C"],
  "Developers: Related Group and BH Group":["Desarrolladores: Related Group y BH Group","Девелоперы: Related Group и BH Group"],
  "Developers: Naftali Group":["Desarrolladores: Naftali Group","Девелоперы: Naftali Group"],
  "Developers: Related Group, Tricap and Sydell Group":["Desarrolladores: Related Group, Tricap y Sydell Group","Девелоперы: Related Group, Tricap и Sydell Group"],
  "Developers: Fortune International Group":["Desarrolladores: Fortune International Group","Девелоперы: Fortune International Group"],
  "Developers: Riviera Horizons":["Desarrolladores: Riviera Horizons","Девелоперы: Riviera Horizons"],
  "Developers: Related Group, Two Roads Development and Rockpoint":["Desarrolladores: Related Group, Two Roads Development y Rockpoint","Девелоперы: Related Group, Two Roads Development и Rockpoint"],
  "Developers: Related Group and Integra Investments":["Desarrolladores: Related Group e Integra Investments","Девелоперы: Related Group и Integra Investments"],
  "Developers: Fortune International Group and Château Group":["Desarrolladores: Fortune International Group y Château Group","Девелоперы: Fortune International Group и Château Group"],
  "Developers: Swire Properties (with Mandarin Oriental Hotel Group)":["Desarrolladores: Swire Properties (con Mandarin Oriental Hotel Group)","Девелоперы: Swire Properties (совместно с Mandarin Oriental Hotel Group)"],
  "Developers: Rilea Group and Ciprés":["Desarrolladores: Rilea Group y Ciprés","Девелоперы: Rilea Group и Ciprés"],
  "Developers: Terra (with THE WELL)":["Desarrolladores: Terra (con THE WELL)","Девелоперы: Terra (совместно с THE WELL)"],
  "Developers: Terra, One Thousand Group and Major Food Group":["Desarrolladores: Terra, One Thousand Group y Major Food Group","Девелоперы: Terra, One Thousand Group и Major Food Group"],
  "Architecture: Arquitectonica":["Arquitectura: Arquitectonica","Архитектура: Arquitectonica"],
  "Architecture: Built Form":["Arquitectura: Built Form","Архитектура: Built Form"],
  "Architecture: Studio Sofield (design); ODP Architecture & Design (architect of record)":["Arquitectura: Studio Sofield (diseño); ODP Architecture & Design (arquitecto responsable)","Архитектура: Studio Sofield (дизайн); ODP Architecture & Design (генпроектировщик)"],
  "Architecture: G3 Architecture":["Arquitectura: G3 Architecture","Архитектура: G3 Architecture"],
  "Architecture: Sieger Suarez Architects":["Arquitectura: Sieger Suarez Architects","Архитектура: Sieger Suarez Architects"],
  "Architecture: Kobi Karp":["Arquitectura: Kobi Karp","Архитектура: Kobi Karp"],
  "Architecture: Cohen Freedman Encinosa & Associates":["Arquitectura: Cohen Freedman Encinosa & Associates","Архитектура: Cohen Freedman Encinosa & Associates"],
  "Architecture: SHoP Architects with ODP":["Arquitectura: SHoP Architects con ODP","Архитектура: SHoP Architects совместно с ODP"],
  "Architecture: Revuelta Architecture International":["Arquitectura: Revuelta Architecture International","Архитектура: Revuelta Architecture International"],
  "Architecture: Skidmore, Owings & Merrill (SOM)":["Arquitectura: Skidmore, Owings & Merrill (SOM)","Архитектура: Skidmore, Owings & Merrill (SOM)"],
  "Architecture: Robert A.M. Stern Architects (RAMSA)":["Arquitectura: Robert A.M. Stern Architects (RAMSA)","Архитектура: Robert A.M. Stern Architects (RAMSA)"],
  "Architecture: Kohn Pedersen Fox (KPF)":["Arquitectura: Kohn Pedersen Fox (KPF)","Архитектура: Kohn Pedersen Fox (KPF)"],
  "Architecture: Deforma Studio":["Arquitectura: Deforma Studio","Архитектура: Deforma Studio"],
  "Architecture: ODP Architecture & Design":["Arquitectura: ODP Architecture & Design","Архитектура: ODP Architecture & Design"],
  "Interiors: Meyer Davis":["Interiores: Meyer Davis","Интерьеры: Meyer Davis"],
  "Interiors: Urban Robot Associates":["Interiores: Urban Robot Associates","Интерьеры: Urban Robot Associates"],
  "Interiors: Dolce&Gabbana":["Interiores: Dolce&Gabbana","Интерьеры: Dolce&Gabbana"],
  "Interiors: ARMANI/CASA":["Interiores: ARMANI/CASA","Интерьеры: ARMANI/CASA"],
  "Interiors: Adriana Hoyos Design Studio":["Interiores: Adriana Hoyos Design Studio","Интерьеры: Adriana Hoyos Design Studio"],
  "Interiors: Rockwell Group (Sky Villas by FENDI Casa)":["Interiores: Rockwell Group (Sky Villas de FENDI Casa)","Интерьеры: Rockwell Group (Sky Villas — FENDI Casa)"],
  "Interiors: Woods Bagot":["Interiores: Woods Bagot","Интерьеры: Woods Bagot"],
  "Interiors: DesignAgency":["Interiores: DesignAgency","Интерьеры: DesignAgency"],
  "Interiors: m2atelier":["Interiores: m2atelier","Интерьеры: m2atelier"],
  "Interiors: Curated with Pagani Arte":["Interiores: concebidos junto a Pagani Arte","Интерьеры: разработаны совместно с Pagani Arte"],
  "Interiors: Rottet Studio":["Interiores: Rottet Studio","Интерьеры: Rottet Studio"],
  "Interiors: Rockwell Group":["Interiores: Rockwell Group","Интерьеры: Rockwell Group"],
  "Interiors: Anastassiadis":["Interiores: Anastassiadis","Интерьеры: Anastassiadis"],
  "Interiors: Tristan Auer (residences)":["Interiores: Tristan Auer (residencias)","Интерьеры: Tristan Auer (резиденции)"],
  "Interiors: RADYCA":["Interiores: RADYCA","Интерьеры: RADYCA"],
  "Interiors: Charles & Co. (Vicky Charles)":["Interiores: Charles & Co. (Vicky Charles)","Интерьеры: Charles & Co. (Vicky Charles)"],
  "Landscape: Witkin Hults + Partners":["Paisajismo: Witkin Hults + Partners","Ландшафт: Witkin Hults + Partners"],
  "Landscape: Field Operations":["Paisajismo: Field Operations","Ландшафт: Field Operations"],
  "Landscape: Naturalficial":["Paisajismo: Naturalficial","Ландшафт: Naturalficial"],
  "Landscape: Enea Garden Design":["Paisajismo: Enea Garden Design","Ландшафт: Enea Garden Design"],
  "Landscape: EDSA":["Paisajismo: EDSA","Ландшафт: EDSA"],
  // INTEGRATION-001:development-delta:end
});
// ND-01/02: English-only review drafts must not inherit locale redirects.
if (document.documentElement.dataset.catalogueDraft === 'true') return;
const supported = new Set(['en','es','ru']);
const locales = {en:'en-US',es:'es-419',ru:'ru-RU'};
const localizedPages = new Set(["index.html","real-estate.html","yachting.html","aviation.html","investments.html","partnerships.html","private-client.html","academy.html","about.html","contact.html","yacht-charter.html","private-jet-charter.html","sell.html","developments.html","blog.html","articles.html","videos.html","developer-representation.html","development-marketing.html","sales-team-management.html","realtor-collaborations.html","luxury-brand-partnerships.html","journal-miami-buyers-guide.html","journal-branded-residences-guide.html","journal-yacht-acquisition-guide.html","journal-investment-checklist.html","journal-miami-video-library.html","video-brickell.html","video-investment.html","video-market.html","video-miami-reference.html","video-waterfront.html","video-yachting.html","yacht-details.html","yachts-for-sale.html","yacht-charter-details.html"]);
catalogLocalizedRoutes.forEach(route => localizedPages.add(route));
const page = MolinaRoute.page;
const pathParts = location.pathname.split('/').filter(Boolean);
const staticLocale = pathParts.find(part => part === 'es' || part === 'ru') || null;
const params = new URLSearchParams(location.search);
const localizedPilots = new Set(['index.html','real-estate.html','sell.html','yachting.html','aviation.html','investments.html','partnerships.html','private-client.html','academy.html','about.html','contact.html',...catalogLocalizedRoutes]);
// L10N-001-D: every route with generated static ES/RU pages carries reciprocal hreflang alternates (build generator),
// so the switcher targets /es/ and /ru/ and the page is treated as fully localized without a hand-maintained route list.
if (document.querySelector('link[rel="alternate"][hreflang="es-419"]') && document.querySelector('link[rel="alternate"][hreflang="ru-RU"]')) {
  localizedPilots.add(page);
  localizedPages.add(page);
}
function pilotPath(code){
  const localeAt=pathParts.findIndex(part=>part==='es'||part==='ru');
  const prefix=localeAt<0?'':pathParts.slice(0,localeAt).join('/');
  const base=localeAt<0?location.pathname.slice(0,location.pathname.lastIndexOf('/')+1):(prefix?'/'+prefix+'/':'/');
  return code==='en'?base+page:base+code+'/'+page;
}
let remembered;
try { remembered = localStorage.getItem('molina-language'); } catch (_) {}
if(!staticLocale && localizedPilots.has(page) && ['es','ru'].includes(params.get('lang'))){
  const target=new URL(location.href);target.pathname=pilotPath(params.get('lang'));target.searchParams.delete('lang');location.replace(target.href);return;
}
const lang = staticLocale || (supported.has(params.get('lang')) ? params.get('lang') : supported.has(remembered) ? remembered : 'en');
try { localStorage.setItem('molina-language',lang); } catch (_) {}
document.documentElement.lang = locales[lang];
const partialPages = new Set(['investments.html','partnerships.html','private-client.html','index.html','real-estate.html','yachting.html']);
const full = localizedPages.has(page);
const column = lang === 'es' ? 0 : 1;
const normalize = s => s.replace(/\s+/g,' ').trim();
function translate(source) {
  if (lang === 'en') return source;
  const key = normalize(source);
  if (!key) return source;
  let value = Object.hasOwn(translations,key) ? translations[key][column] : null;
  if (value === null) {
    const arrow = key.match(/^(.*?)(\s*[↗↑])$/);
    if (arrow && Object.hasOwn(translations,arrow[1])) value = translations[arrow[1]][column]+arrow[2];
  }
  if (value === null) {
    const count=key.match(/^(\d+) (sample results|projects|stories)$/);
    if(count){
      const n=Number(count[1]);
      if(lang==='es') value=count[1]+' '+(count[2]==='projects'?(n===1?'proyecto':'proyectos'):count[2]==='stories'?(n===1?'historia':'historias'):(n===1?'resultado de muestra':'resultados de muestra'));
      else {const form=n%100>=11&&n%100<=14?2:n%10===1?0:n%10>=2&&n%10<=4?1:2;value=count[1]+' '+({'projects':['проект','проекта','проектов'],'stories':['материал','материала','материалов'],'sample results':['демо-результат','демо-результата','демо-результатов']}[count[2]][form]);}
    }
  }
  if(value===null){
    const count=key.match(/^(\d+) sample properties$/);
    if(count){
      const n=Number(count[1]);
      if(lang==='es')value=`${n} ${n===1?'propiedad de muestra':'propiedades de muestra'}`;
      else{const form=n%100>=11&&n%100<=14?2:n%10===1?0:n%10>=2&&n%10<=4?1:2;value=`${n} ${['демонстрационный объект','демонстрационных объекта','демонстрационных объектов'][form]}`;}
    }
  }
  if(value===null){
    const facts=key.match(/^(\d+) beds? · (\d+) baths? · ([\d, ]+) sqft$/i)||key.match(/^(\d+) Beds? · (\d+) Baths? · ([\d, ]+) SqFt$/);
    if(facts){
      const beds=Number(facts[1]),baths=Number(facts[2]);
      const form=n=>n%100>=11&&n%100<=14?2:n%10===1?0:n%10>=2&&n%10<=4?1:2;
      value=lang==='es'?`${facts[1]} ${beds===1?'dormitorio':'dormitorios'} · ${facts[2]} ${baths===1?'baño':'baños'} · ${facts[3]} sqft`:`${facts[1]} ${['спальня','спальни','спален'][form(beds)]} · ${facts[2]} ${['ванная','ванные','ванных'][form(baths)]} · ${facts[3]} sqft`;
    }
  }
  if(value===null){
    const locationType=key.match(/^(.*?), FL · (Single Family Home|Multi-Family|Condo|Townhouse|Mobile Home|Vacant Land|Commercial)$/);
    if(locationType&&translations[locationType[2]])value=`${locationType[1]}, FL · ${translations[locationType[2]][column]}`;
  }
  if(value===null){
    const location=key.match(/^Location:\s*(.+)$/);
    if(location)value=`${lang==='es'?'Ubicación:':'Местоположение:'} ${location[1]}`;
  }
  if(value===null){
    const sample=key.match(/^(.+) · Demo listing$/);
    if(sample)value=`${translations[sample[1]]?.[column]??sample[1]} · ${lang==='es'?'Anuncio de muestra':'Демонстрационный объект'}`;
  }
  if(value===null){
    const sampleFirst=key.match(/^Demo listing · (.+)$/);
    if(sampleFirst)value=`${lang==='es'?'Anuncio de muestra · ':'Демонстрационный объект · '}${sampleFirst[1]}`;
  }
  if(value===null){
    const sampleId=key.match(/^Sample ID: (DEMO-[A-Z0-9-]+) · Listing courtesy: verified listing brokerage required before publication\.$/);
    if(sampleId)value=`${lang==='es'?'ID de muestra:':'Демонстрационный ID:'} ${sampleId[1]} · ${lang==='es'?'Agencia inmobiliaria del anuncio por confirmar antes de publicar.':'Брокерскую компанию необходимо подтвердить до публикации.'}`;
  }
  if(value===null){
    const facts=key.match(/^(\d+)–(\d+) bedrooms$/);
    if(facts)value=lang==='es'?`${facts[1]}–${facts[2]} dormitorios`:`${facts[1]}–${facts[2]} спален`;
  }
  if(value===null){
    const counts=key.match(/^(\d+) (residences|homes|units|cabins|guests)$/);
    if(counts){const labels=lang==='es'?{residences:'residencias',homes:'viviendas',units:'unidades',cabins:'camarotes',guests:'huéspedes'}:{residences:'резиденций',homes:'домов',units:'квартир',cabins:'кают',guests:'гостей'};value=`${counts[1]} ${labels[counts[2]]}`;}
  }
  if(value===null){
    const tower=key.match(/^([^:]+): (\d+) stories \/ (\d+) homes$/);
    if(tower)value=`${tower[1]}: ${tower[2]} ${lang==='es'?'pisos':'этажей'} / ${tower[3]} ${lang==='es'?'viviendas':'резиденций'}`;
  }
  if(value===null){
    const cabins=key.match(/^(\d+) cabins · (\d+) guests$/);
    if(cabins)value=lang==='es'?`${cabins[1]} camarotes · ${cabins[2]} huéspedes`:`${cabins[1]} кают · ${cabins[2]} гостей`;
  }
  if(value===null && /^\d{1,3}(?:,\d{3})* \/mo$/.test(key))value=key.replace(' /mo',lang==='es'?' /mes':' /мес.');
  if(value===null && /^\$[\d,]+\s*\/mo$/.test(key))value=key.replace(/\s*\/mo$/,lang==='es'?'/mes':'/мес.');
  if(value===null && /^€[\d,]+\s*\/ week$/.test(key))value=key.replace(/\s*\/ week$/,lang==='es'?' por semana':' в неделю');
  if(value===null && /^\d+-foot pool$/.test(key))value=lang==='es'?`Piscina de ${key.match(/\d+/)[0]} pies`:`Бассейн длиной ${key.match(/\d+/)[0]} футов`;
  if(value===null && /^Open .+ submenu$/.test(key)){
    const label=key.slice(5,-8);
    if(Object.hasOwn(translations,label)) value=lang==='es'?'Abrir submenú: '+translations[label][0]:'Открыть подменю: '+translations[label][1];
  }
  if(value===null && key==='| License ID: 3388141')value=lang==='es'?'| Licencia n.º 3388141':'| Лицензия № 3388141';
  if(value===null && /\$[\d,]+\/mo · /.test(key))value=key.replace('/mo',lang==='es'?'/mes':'/мес.');
  if(value===null) return source;
  return source.match(/^\s*/)[0]+value+source.match(/\s*$/)[0];
}
function localize(root) {
  if(!root || lang==='en') return;
  if(staticLocale){
    const images=[];
    if(root.matches?.('img[src^="assets/"]'))images.push(root);
    root.querySelectorAll?.('img[src^="assets/"]').forEach(image=>images.push(image));
    for(const image of images)image.setAttribute('src',`../${image.getAttribute('src')}`);
  }
  const walker=document.createTreeWalker(root,NodeFilter.SHOW_TEXT,{acceptNode(node){
    const e=node.parentElement;
    return e && !e.closest('script,style,svg,textarea,[data-no-translation]')?NodeFilter.FILTER_ACCEPT:NodeFilter.FILTER_REJECT;
  }});
  let node;
  while((node=walker.nextNode())){
    if(node.parentElement.tagName==='OPTION'&&!node.parentElement.hasAttribute('value'))node.parentElement.value=node.parentElement.textContent;
    const text=translate(node.nodeValue);
    if(text!==node.nodeValue)node.nodeValue=text;
  }
  const attrs=['placeholder','alt','aria-label','title'];
  root.querySelectorAll('[placeholder],[alt],[aria-label],[title]').forEach(e=>{
    if(e.closest('svg,[data-no-translation]'))return;
    for(const attr of attrs) if(e.hasAttribute(attr))e.setAttribute(attr,translate(e.getAttribute(attr)));
  });
  for(const attr of attrs)if(root.hasAttribute&&root.hasAttribute(attr))root.setAttribute(attr,translate(root.getAttribute(attr)));
}
const watchedStatuses = new WeakSet();
function watchStatus(element) {
  if (!element || watchedStatuses.has(element)) return;
  watchedStatuses.add(element);
  const observer = new MutationObserver(() => {
    const next = translate(element.textContent);
    if (next !== element.textContent) element.textContent = next;
  });
  observer.observe(element, {childList:true, characterData:true, subtree:true});
}
const header=document.querySelector('.site-header header');
const main=document.querySelector('main');
const footer=document.querySelector('.mol-footer')||document.querySelector('footer');
const notice=document.querySelector('.notice');
if(lang!=='en'){
  localize(header); localize(footer); localize(notice);
  if(full && main){
    localize(main);
    if(partialPages.has(page) && !staticLocale){const warning=document.createElement('p');warning.className='mol-language-notice';warning.lang=locales[lang];warning.textContent=lang==='es'?'La interfaz está traducida parcialmente; algunos detalles siguen en inglés.':'Интерфейс частично переведён; некоторые описания остаются на английском.';const anchor=main.querySelector(':scope > .mol-breadcrumb, :scope > .photo-hero, :scope > .hs-hero');if(anchor)anchor.after(warning);else main.prepend(warning);}
    const h1=main.querySelector('h1');if(h1)document.title=h1.textContent.trim()+' | Molina Group';
    // Existing demo filters and forms write new English status text. Localize only status regions.
    main.querySelectorAll('#count,#journal-count,.form-result,[data-yacht-count],.yv-action-status,[data-yv-save] span').forEach(watchStatus);
  }else if(main){
    main.lang='en-US';
    const status=document.createElement('p');status.className='mol-language-notice';status.lang=locales[lang];
    status.textContent=lang==='es'?'El contenido de esta página todavía está en inglés. La versión en español está en preparación.':'Содержимое этой страницы пока на английском. Русская версия готовится.';
    const anchor=main.querySelector(':scope > .mol-breadcrumb, :scope > .photo-hero, :scope > .hs-hero');
    if(anchor)anchor.after(status);else main.prepend(status);
  }
}
if (lang !== 'en') {
  document.addEventListener('invalid', event => {
    const field = event.target;
    if (!(field instanceof HTMLInputElement || field instanceof HTMLSelectElement || field instanceof HTMLTextAreaElement)) return;
    let message = null;
    if (field.validity.customError) message = translate(field.validationMessage);
    else if (field.validity.valueMissing) message = translate('Please fill out this field.');
    else if (field.validity.typeMismatch && field.type === 'email') message = translate('Please enter a valid email address.');
    if (message && message !== field.validationMessage) field.setCustomValidity(message);
  }, true);
  document.addEventListener('input', event => {
    if (event.target instanceof HTMLInputElement || event.target instanceof HTMLSelectElement || event.target instanceof HTMLTextAreaElement) event.target.setCustomValidity('');
  }, true);
  document.addEventListener('change', event => {
    if (event.target instanceof HTMLInputElement || event.target instanceof HTMLSelectElement || event.target instanceof HTMLTextAreaElement) event.target.setCustomValidity('');
  }, true);
  const dynamicContent = new MutationObserver(records => {
    for (const node of records.flatMap(record => [...record.addedNodes])) {
      const root = node.nodeType === Node.ELEMENT_NODE ? node : node.parentElement;
      if (!root || root.closest('script,style,svg,[data-no-translation]')) continue;
      localize(root);
      if (root.matches?.('.form-result,#count,#journal-count,[data-yacht-count],.yv-action-status')) watchStatus(root);
      root.querySelectorAll?.('.form-result,#count,#journal-count,[data-yacht-count],.yv-action-status,[data-yv-save] span').forEach(watchStatus);
    }
  });
  if (document.body) dynamicContent.observe(document.body, {childList:true,subtree:true});
}
if(!header)return;
const control=document.createElement('details');control.className='mol-language';control.dataset.noTranslation='';
const summary=document.createElement('summary');summary.textContent=lang.toUpperCase();
summary.setAttribute('aria-label',{en:'Choose language',es:'Elegir idioma',ru:'Выбрать язык'}[lang]);
const menu=document.createElement('div');menu.className='mol-language-options';
for(const [code,label] of [['en','English (US)'],['es','Español'],['ru','Русский']]){
  const button=document.createElement('button');button.type='button';button.lang=locales[code];button.textContent=label;
  button.setAttribute('aria-pressed',String(code===lang));
  button.addEventListener('click',()=>{
    try{localStorage.setItem('molina-language',code);}catch(_){}
    const url=new URL(location.href);
    if(localizedPilots.has(page)){
      url.pathname=pilotPath(code);
      url.searchParams.delete('lang');
    }else url.searchParams.set('lang',code);
    location.assign(url.href);
  });
  menu.append(button);
}
control.append(summary,menu);
const toggle=header.querySelector('.menu');
header.insertBefore(control,header.querySelector(':scope > .btn')||toggle||null);
document.addEventListener('click',event=>{if(!control.contains(event.target))control.open=false;});
document.addEventListener('keydown',event=>{if(event.key==='Escape'&&control.open){control.open=false;summary.focus();}});
control.addEventListener('toggle',()=>{if(control.open&&typeof closeDrops==='function')closeDrops();});
})();
