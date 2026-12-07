#!/usr/bin/env node
/* Manually authored D1 translations. Keeps markup, identifiers, URLs, dates and times from the English source. */
import fs from 'node:fs';
import path from 'node:path';
import { createHash } from 'node:crypto';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const catalogPath = path.join(root, 'assets/content-locales.json');
const records = JSON.parse(fs.readFileSync(catalogPath, 'utf8'));
const articles = JSON.parse(fs.readFileSync(path.join(root, 'assets/journal-data.json'), 'utf8'));
const routes = articles.map(item => `journal-${item.slug}.html`);
const es = {
  'Real Estate':'Bienes raíces', 'New Developments':'Nuevos desarrollos', 'Yachts':'Yates', 'Investments':'Inversiones',
  'Buying a home in South Florida: where to begin':'Comprar una vivienda en el sur de Florida: por dónde empezar',
  'A practical starting point for international buyers exploring Miami.':'Una guía práctica para compradores internacionales que están explorando Miami.',
  'What to look for in a branded residence':'Qué buscar en una residencia de marca',
  'Architecture, services and the details worth comparing before a purchase.':'Arquitectura, servicios y detalles que conviene comparar antes de comprar.',
  'A considered approach to yacht acquisition':'Cómo abordar la compra de un yate con criterio',
  'Questions to ask before choosing your next yacht.':'Preguntas que conviene hacer antes de elegir su próximo yate.',
  'Preparing your property investment brief':'Cómo preparar el análisis de una inversión inmobiliaria',
  'Define objectives, time horizon and the information you need.':'Defina sus objetivos, el horizonte de inversión y la información que necesita.',
  'Home':'Inicio', 'Blog':'Blog', 'Articles':'Artículos', 'MOLINA Journal':'Revista MOLINA', 'Copy page link':'Copiar enlace de la página',
  'Key takeaways':'Conclusiones clave',
  'Compare the residence, services and ongoing ownership costs rather than relying on the brand name alone.':'Compare la vivienda, los servicios y los costos recurrentes de propiedad; no se guíe únicamente por el nombre de la marca.',
  'Review the developer, operator and the terms governing the branded services.':'Revise quién desarrolla y opera el proyecto, así como las condiciones que rigen los servicios asociados a la marca.',
  'Request current availability, deposit terms and completion estimates directly from the project representatives.':'Solicite directamente a los representantes del proyecto la disponibilidad actual, las condiciones de depósito y las fechas estimadas de finalización.',
  'What to compare in a branded residence':'Qué comparar en una residencia de marca',
  'A branded residence is a private home associated with a recognized hospitality, design or luxury brand. The association can influence the architecture, services and amenities, but the details depend on the individual development and its agreements.':'Una residencia de marca es una vivienda privada vinculada a una marca reconocida de hospitalidad, diseño o lujo. Esa asociación puede influir en la arquitectura, los servicios y las amenidades; los detalles dependen de cada proyecto y de sus acuerdos.',
  'Architecture and everyday living':'Arquitectura y vida cotidiana',
  'Assess the floor plan, usable space, privacy, location and the amenities you expect to use. The best fit for a permanent residence may differ from the best fit for a seasonal home.':'Evalúe la distribución, el espacio útil, la privacidad, la ubicación y las amenidades que prevé utilizar. La opción adecuada como vivienda habitual puede ser distinta de la que conviene para una residencia de temporada.',
  'Services and ownership costs':'Servicios y costos de propiedad',
  'Ask which services are included in association fees, which are charged separately and who is responsible for operating them. Review projected recurring expenses alongside the purchase price.':'Pregunte qué servicios están incluidos en las cuotas de la asociación, cuáles tienen un costo adicional y quién se encarga de prestarlos. Analice los gastos recurrentes estimados junto con el precio de compra.',
  'Developer and operator':'Desarrollador y operador',
  "Review the developer's track record and ask what the brand is contractually responsible for. A marketing association should not be treated as a guarantee of service levels or investment returns.":'Revise la trayectoria del desarrollador y pregunte qué obligaciones contractuales asume la marca. La asociación promocional con una marca no garantiza un nivel de servicio ni un rendimiento de inversión.',
  'Comparing Miami developments':'Comparar proyectos en Miami',
  'Use individual project pages as a starting point for your shortlist. Compare the residence layouts, services and ownership terms, and request current pricing and availability directly from the project representatives.':'Utilice las páginas de cada proyecto como punto de partida para preparar una lista de opciones. Compare las distribuciones, los servicios y las condiciones de propiedad, y solicite directamente a los representantes los precios y la disponibilidad vigentes.',
  'Project research checklist':'Guía para investigar proyectos', 'Development':'Proyecto', 'What to verify':'Qué verificar',
  'Location, residence types and service inclusions':'Ubicación, tipos de vivienda y servicios incluidos',
  'Floor plans, design features and ownership costs':'Planos, características de diseño y costos de propiedad',
  'Operator, amenities and deposit schedule':'Operador, amenidades y calendario de depósitos',
  'Questions to ask before buying':'Preguntas que conviene hacer antes de comprar',
  'Request the current offering documents, purchase agreement, deposit schedule, association budget, estimated completion timeline and any applicable disclosures. If the property is intended for rental use, confirm the applicable restrictions with the appropriate parties.':'Solicite los documentos de oferta vigentes, el contrato de compraventa, el calendario de depósitos, el presupuesto de la asociación, el plazo estimado de finalización y las divulgaciones pertinentes. Si piensa alquilar la propiedad, confirme las restricciones aplicables con las partes correspondientes.',
  'Evaluate those documents with qualified independent legal and financial professionals before making a commitment.':'Antes de asumir un compromiso, consulte esos documentos con profesionales independientes cualificados en materia legal y financiera.',
  'Frequently asked questions':'Preguntas frecuentes',
  'What is included in branded residence ownership?':'¿Qué incluye ser propietario de una residencia de marca?',
  'Inclusions vary by project. Confirm the contractual services, amenities, association fees and additional charges in the current offering documents.':'Lo incluido varía según el proyecto. Confirme los servicios contractuales, las amenidades, las cuotas de la asociación y los cargos adicionales en los documentos de oferta vigentes.',
  'Does a luxury brand guarantee investment returns?':'¿Una marca de lujo garantiza el rendimiento de la inversión?',
  'No. Future performance depends on purchase price, market conditions, operating costs and other factors. A brand name alone is not a guarantee of returns.':'No. El desempeño futuro depende del precio de compra, las condiciones del mercado, los costos operativos y otros factores. El nombre de una marca, por sí solo, no garantiza rendimientos.',
  'What documents should a buyer request?':'¿Qué documentos debería solicitar el comprador?',
  'Ask for the current purchase agreement, disclosure documents, association budget, deposit schedule and applicable rules. Obtain independent professional advice where necessary.':'Solicite el contrato de compraventa vigente, los documentos de divulgación, el presupuesto de la asociación, el calendario de depósitos y las normas aplicables. Cuando sea necesario, busque asesoramiento profesional independiente.',
  'Contents':'Contenido', 'Related video':'Video relacionado', 'Related articles':'Artículos relacionados', 'All articles':'Todos los artículos',
  'Location and lifestyle':'Ubicación y estilo de vida',
  'Start by defining the way you want to live: proximity to work, the waterfront, schools, and everyday amenities. Compare neighborhoods in person where possible.':'Empiece por definir cómo desea vivir: la cercanía al trabajo, la costa, las escuelas y los servicios cotidianos. Siempre que sea posible, visite y compare los vecindarios en persona.',
  'Preparing for a purchase':'Prepararse para comprar',
  'Before making an offer, discuss financing, ownership costs, insurance and association requirements with qualified local professionals. Ask your advisor to explain the transaction process and the documents you will need.':'Antes de presentar una oferta, hable con profesionales locales cualificados sobre financiación, costos de propiedad, seguros y requisitos de la asociación. Pida a su asesor que le explique el proceso de compraventa y los documentos necesarios.',
  'Explore properties':'Explorar propiedades', 'Request consultation':'Solicitar una consulta', 'Explore yachts':'Explorar yates', 'Explore investments':'Explorar inversiones',
  'Choosing a yacht':'Elegir un yate',
  'Consider intended cruising areas, guest capacity, maintenance requirements and the support network before narrowing your selection.':'Antes de reducir las opciones, considere las zonas de navegación previstas, la capacidad para huéspedes, el mantenimiento requerido y la red de asistencia disponible.',
  'Survey and ownership costs':'Inspección y costos de propiedad',
  'Arrange an independent survey and discuss operating costs, berthing and insurance with qualified specialists.':'Solicite una inspección independiente y consulte con especialistas cualificados los costos operativos, el atraque y el seguro.',
  'Objectives and investment criteria':'Objetivos y criterios de inversión',
  'Define your objectives and risk tolerance before comparing opportunities. Consider your holding period, financing and potential operating costs.':'Defina sus objetivos y tolerancia al riesgo antes de comparar oportunidades. Considere el plazo de tenencia, la financiación y los posibles costos operativos.',
  'Independent professional advice':'Asesoramiento profesional independiente',
  'Request independent legal, tax and financial advice before committing capital.':'Antes de invertir capital, solicite asesoramiento independiente en materia legal, fiscal y financiera.',
  'What Documents Do Foreigners Need to Buy Real Estate in Miami?':'¿Qué documentos necesitan los extranjeros para comprar una propiedad en Miami?',
  'Why Billionaire Brands are Taking Over Brickell Miami 🏙️ Top 7 New Luxury Developments':'Por qué las marcas de lujo se están expandiendo en Brickell, Miami 🏙️ 7 nuevos desarrollos destacados',
  'How to Evaluate a Property for Investment Potential?':'¿Cómo evaluar el potencial de inversión de una propiedad?',
  'Apr 5, 2024':'5 abr 2024', 'Feb 15, 2026':'15 feb 2026', 'Jul 25, 2024':'25 jul 2024',
  'A practical starting point for international buyers exploring Miami.':'Una guía práctica para compradores internacionales que están explorando Miami.',
  'Architecture, services and the details worth comparing before a purchase.':'Arquitectura, servicios y detalles que conviene comparar antes de comprar.',
  'Questions to ask before choosing your next yacht.':'Preguntas que conviene hacer antes de elegir su próximo yate.',
  'Define objectives, time horizon and the information you need.':'Defina sus objetivos, el horizonte de inversión y la información que necesita.'
};
const ru = {
  'Real Estate':'Недвижимость', 'New Developments':'Новые проекты', 'Yachts':'Яхты', 'Investments':'Инвестиции',
  'Buying a home in South Florida: where to begin':'Покупка жилья в Южной Флориде: с чего начать',
  'A practical starting point for international buyers exploring Miami.':'Практическое руководство для иностранных покупателей, которые рассматривают Майами.',
  'What to look for in a branded residence':'На что обратить внимание при выборе брендированной резиденции',
  'Architecture, services and the details worth comparing before a purchase.':'Архитектура, сервис и детали, которые стоит сравнить до покупки.',
  'A considered approach to yacht acquisition':'Как взвешенно подойти к покупке яхты',
  'Questions to ask before choosing your next yacht.':'Вопросы, которые стоит задать перед выбором следующей яхты.',
  'Preparing your property investment brief':'Как подготовить инвестиционный план по недвижимости',
  'Define objectives, time horizon and the information you need.':'Определите цели, инвестиционный горизонт и необходимые сведения.',
  'Home':'Главная', 'Blog':'Блог', 'Articles':'Статьи', 'MOLINA Journal':'Журнал MOLINA', 'Copy page link':'Скопировать ссылку на страницу',
  'Key takeaways':'Главное',
  'Compare the residence, services and ongoing ownership costs rather than relying on the brand name alone.':'Сравнивайте саму резиденцию, услуги и регулярные расходы на владение — не полагайтесь только на имя бренда.',
  'Review the developer, operator and the terms governing the branded services.':'Изучите девелопера и оператора, а также условия предоставления брендированных услуг.',
  'Request current availability, deposit terms and completion estimates directly from the project representatives.':'Запросите у представителей проекта актуальную информацию о наличии, условиях внесения депозитов и предполагаемых сроках завершения.',
  'What to compare in a branded residence':'Что сравнить в брендированной резиденции',
  'A branded residence is a private home associated with a recognized hospitality, design or luxury brand. The association can influence the architecture, services and amenities, but the details depend on the individual development and its agreements.':'Брендированная резиденция — частное жильё, связанное с известным брендом в сфере гостеприимства, дизайна или роскоши. Такое сотрудничество может влиять на архитектуру, услуги и удобства, однако конкретные условия зависят от проекта и заключённых соглашений.',
  'Architecture and everyday living':'Архитектура и повседневная жизнь',
  'Assess the floor plan, usable space, privacy, location and the amenities you expect to use. The best fit for a permanent residence may differ from the best fit for a seasonal home.':'Оцените планировку, полезную площадь, приватность, расположение и удобства, которыми собираетесь пользоваться. Оптимальный вариант для постоянного проживания может отличаться от подходящего сезонного жилья.',
  'Services and ownership costs':'Услуги и расходы на владение',
  'Ask which services are included in association fees, which are charged separately and who is responsible for operating them. Review projected recurring expenses alongside the purchase price.':'Уточните, какие услуги входят в сборы ассоциации, за какие взимается отдельная плата и кто отвечает за их предоставление. Рассматривайте прогнозируемые регулярные расходы вместе с ценой покупки.',
  'Developer and operator':'Девелопер и оператор',
  "Review the developer's track record and ask what the brand is contractually responsible for. A marketing association should not be treated as a guarantee of service levels or investment returns.":'Изучите опыт девелопера и выясните, за что бренд отвечает по договору. Маркетинговая связь с брендом не гарантирует определённый уровень сервиса или доходность инвестиций.',
  'Comparing Miami developments':'Сравнение проектов в Майами',
  'Use individual project pages as a starting point for your shortlist. Compare the residence layouts, services and ownership terms, and request current pricing and availability directly from the project representatives.':'Используйте страницы проектов как отправную точку для составления короткого списка. Сравните планировки, услуги и условия владения; актуальные цены и наличие запросите напрямую у представителей проектов.',
  'Project research checklist':'Список для изучения проекта', 'Development':'Проект', 'What to verify':'Что проверить',
  'Location, residence types and service inclusions':'Расположение, типы резиденций и включённые услуги',
  'Floor plans, design features and ownership costs':'Планировки, особенности дизайна и расходы на владение',
  'Operator, amenities and deposit schedule':'Оператор, удобства и график внесения депозитов',
  'Questions to ask before buying':'Что спросить перед покупкой',
  'Request the current offering documents, purchase agreement, deposit schedule, association budget, estimated completion timeline and any applicable disclosures. If the property is intended for rental use, confirm the applicable restrictions with the appropriate parties.':'Запросите актуальные документы предложения, договор купли-продажи, график депозитов, бюджет ассоциации, предполагаемые сроки завершения и применимые раскрытия информации. Если планируете сдавать недвижимость, уточните действующие ограничения у соответствующих сторон.',
  'Evaluate those documents with qualified independent legal and financial professionals before making a commitment.':'До принятия обязательств изучите эти документы с независимыми квалифицированными юристами и финансовыми специалистами.',
  'Frequently asked questions':'Часто задаваемые вопросы',
  'What is included in branded residence ownership?':'Что входит во владение брендированной резиденцией?',
  'Inclusions vary by project. Confirm the contractual services, amenities, association fees and additional charges in the current offering documents.':'Состав услуг зависит от проекта. Проверьте договорные обязательства, удобства, сборы ассоциации и дополнительные платежи в актуальных документах предложения.',
  'Does a luxury brand guarantee investment returns?':'Гарантирует ли люксовый бренд доходность инвестиций?',
  'No. Future performance depends on purchase price, market conditions, operating costs and other factors. A brand name alone is not a guarantee of returns.':'Нет. Будущие результаты зависят от цены покупки, рыночных условий, операционных расходов и других факторов. Одно лишь имя бренда не гарантирует доходность.',
  'What documents should a buyer request?':'Какие документы следует запросить покупателю?',
  'Ask for the current purchase agreement, disclosure documents, association budget, deposit schedule and applicable rules. Obtain independent professional advice where necessary.':'Запросите актуальный договор купли-продажи, документы с раскрытием информации, бюджет ассоциации, график депозитов и применимые правила. При необходимости получите независимую профессиональную консультацию.',
  'Contents':'Содержание', 'Related video':'Связанное видео', 'Related articles':'Похожие статьи', 'All articles':'Все статьи',
  'Location and lifestyle':'Расположение и образ жизни',
  'Start by defining the way you want to live: proximity to work, the waterfront, schools, and everyday amenities. Compare neighborhoods in person where possible.':'Сначала определите, как вы хотите жить: насколько важны близость к работе, набережная, школы и повседневная инфраструктура. По возможности лично посетите и сравните районы.',
  'Preparing for a purchase':'Подготовка к покупке',
  'Before making an offer, discuss financing, ownership costs, insurance and association requirements with qualified local professionals. Ask your advisor to explain the transaction process and the documents you will need.':'До подачи предложения обсудите финансирование, расходы на владение, страхование и требования ассоциации с квалифицированными местными специалистами. Попросите консультанта объяснить ход сделки и необходимые документы.',
  'Explore properties':'Посмотреть объекты', 'Request consultation':'Запросить консультацию', 'Explore yachts':'Посмотреть яхты', 'Explore investments':'Посмотреть инвестиционные предложения',
  'Choosing a yacht':'Выбор яхты',
  'Consider intended cruising areas, guest capacity, maintenance requirements and the support network before narrowing your selection.':'Прежде чем сузить выбор, оцените предполагаемые районы плавания, вместимость для гостей, требования к обслуживанию и доступность технической поддержки.',
  'Survey and ownership costs':'Осмотр и расходы на владение',
  'Arrange an independent survey and discuss operating costs, berthing and insurance with qualified specialists.':'Организуйте независимый осмотр и обсудите эксплуатационные расходы, стоянку и страхование с квалифицированными специалистами.',
  'Objectives and investment criteria':'Цели и критерии инвестирования',
  'Define your objectives and risk tolerance before comparing opportunities. Consider your holding period, financing and potential operating costs.':'Определите цели и допустимый уровень риска до сравнения вариантов. Учитывайте срок владения, финансирование и возможные операционные расходы.',
  'Independent professional advice':'Независимая профессиональная консультация',
  'Request independent legal, tax and financial advice before committing capital.':'До вложения капитала получите независимую юридическую, налоговую и финансовую консультацию.',
  'What Documents Do Foreigners Need to Buy Real Estate in Miami?':'Какие документы нужны иностранцам для покупки недвижимости в Майами?',
  'Why Billionaire Brands are Taking Over Brickell Miami 🏙️ Top 7 New Luxury Developments':'Почему люксовые бренды приходят в Брикелл, Майами 🏙️ 7 новых премиальных проектов',
  'How to Evaluate a Property for Investment Potential?':'Как оценить инвестиционный потенциал недвижимости?',
  'Apr 5, 2024':'5 апр. 2024 г.', 'Feb 15, 2026':'15 февр. 2026 г.', 'Jul 25, 2024':'25 июл. 2024 г.',
  'A practical starting point for international buyers exploring Miami.':'Практическое руководство для иностранных покупателей, рассматривающих Майами.',
  'Architecture, services and the details worth comparing before a purchase.':'Архитектура, услуги и детали, которые стоит сравнить до покупки.',
  'Questions to ask before choosing your next yacht.':'Вопросы, которые стоит задать перед выбором следующей яхты.',
  'Define objectives, time horizon and the information you need.':'Определите цели, инвестиционный горизонт и необходимые сведения.'
};

const preservedNames = new Set(['MOLINA Journal', 'Viceroy Residences', 'Pagani Residences', '888 Brickell']);

function main(route) {
  const html = fs.readFileSync(path.join(root, route), 'utf8');
  return html.match(/<main\b[\s\S]*?<\/main>/i)?.[0] ?? null;
}
function translateMarkup(source, dictionary, locale, route) {
  let missing = [];
  const output = source.replace(/>([^<>]+)</g, (whole, raw) => {
    const value = raw.trim();
    if (!value || /^[\d\s·:–—.,/|()-]+$/.test(value) || preservedNames.has(value)) return whole;
    const translated = dictionary[value];
    if (!translated) { missing.push(value); return whole; }
    return whole.replace(raw, raw.replace(value, translated));
  });
  if (missing.length) throw new Error(`${route} ${locale}: untranslated source text: ${[...new Set(missing)].join(' || ')}`);
  return output;
}

for (const route of routes) {
  const source = main(route);
  if (!source) throw new Error(`Missing source main: ${route}`);
  const sourceHash = createHash('sha256').update(source).digest('hex');
  const entry = records[route] ??= { sourceHash, locales: {} };
  if (entry.sourceHash !== sourceHash) throw new Error(`Source changed; review required: ${route}`);
  entry.locales ??= {};
  entry.locales.es = { ...(entry.locales.es ?? {}), mainHtml: translateMarkup(source, es, 'es', route), translationMethod: 'Native authored translation (L10N-001-D1)' };
  entry.locales.ru = { ...(entry.locales.ru ?? {}), mainHtml: translateMarkup(source, ru, 'ru', route), translationMethod: 'Native authored translation (L10N-001-D1)' };
  const article = articles.find(item => `journal-${item.slug}.html` === route);
  if (article) {
    if (es[article.desc]) entry.locales.es.cardDescription = es[article.desc];
    if (ru[article.desc]) entry.locales.ru.cardDescription = ru[article.desc];
  }
  console.log(`D1_TRANSLATED ${route} SOURCE_SHA256=${sourceHash} ES=PASS RU=PASS`);
}
fs.writeFileSync(catalogPath, `${JSON.stringify(records, null, 2)}\n`, 'utf8');
console.log(`D1_SAVED routes=${routes.length} locales=2 catalog=assets/content-locales.json`);
