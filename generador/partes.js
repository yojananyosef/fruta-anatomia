// Catalogue of plant parts: our own id, Plant Ontology id (verified against the PO on EBI OLS,
// 2026-12), name and teaching content. `porGrupo` overrides a field for a group of species
// (carozo, pomacea, citrico, baya, berrie, nuez, subtropical, parra, hortaliza).
//
// Text: Chilean Spanish, second person, plain words first; the technical term goes in brackets.

export const PARTES = {
  // --- Planta ---------------------------------------------------------------------------------
  raices: {
    nombre: 'Raíces', po: 'PO:0009005', vista: 'planta',
    que: 'El sistema subterráneo que ancla el árbol y absorbe agua y nutrientes. Las raíces que absorben son las más finas y están en los primeros 60 cm de suelo, sobre todo bajo la proyección de la copa.',
    funcion: 'Absorben agua y minerales, guardan reservas (almidón) durante el invierno y fabrican hormonas que regulan el crecimiento de la copa.',
    huerto: 'Riega y fertiliza bajo el borde de la copa, no pegado al tronco: ahí están las raíces activas. El encharcamiento las asfixia en pocos días; un suelo que drena bien vale más que cualquier abono.',
    dato: 'Un árbol frutal adulto puede tener más raíces finas que hojas, medidas en superficie.',
  },
  injerto: {
    nombre: 'Unión de injerto', po: null, vista: 'planta',
    que: 'El abultamiento en la base del tronco donde se unió la variedad (la parte de arriba) con el portainjerto (la parte de abajo, con las raíces).',
    funcion: 'Permite combinar una variedad de buena fruta con un portainjerto que aporta vigor, enanismo o resistencia a suelos difíciles, nematodos o asfixia.',
    huerto: 'Al plantar, deja la unión 10 a 15 cm sobre el suelo: si queda enterrada, la variedad echa raíces propias y pierdes el efecto del portainjerto. Corta cualquier brote que nazca bajo la unión.',
    dato: 'Casi todos los frutales comerciales están injertados: una semilla de manzana no da la misma manzana que la de su madre.',
  },
  tronco: {
    nombre: 'Tronco', po: 'PO:0009047', vista: 'planta',
    que: 'El eje principal del árbol, del suelo hasta la primera rama. Por dentro tiene madera (xilema) que sube el agua y, bajo la corteza, el floema que reparte los azúcares.',
    funcion: 'Sostiene la copa y conecta raíces con hojas. El cambium, una capa delgada bajo la corteza, es lo único vivo que engrosa el tronco cada año.',
    huerto: 'Protege el tronco del sol directo de la tarde (pintura blanca al agua) y de golpes de desbrozadora: cualquier herida en la corteza corta la circulación y es puerta de entrada para hongos.',
    dato: 'Los anillos del tronco son madera de primavera (clara, porosa) y de verano (oscura, densa).',
  },
  ramas: {
    nombre: 'Ramas estructurales', po: 'PO:0025073', vista: 'planta',
    que: 'Las ramas madre y secundarias que forman el esqueleto permanente de la copa.',
    funcion: 'Distribuyen el follaje para captar luz y cargan el peso de la fruta.',
    huerto: 'Se definen en los primeros 3 años de poda de formación. Elige ramas con ángulo abierto (45° a 60°): las muy verticales se rajan con la carga.',
    porGrupo: {
      carozo: { huerto: 'En duraznero, nectarino y damasco se forma un vaso abierto: 3 a 4 ramas madre que dejan entrar luz al centro. La luz en el interior es lo que da color y azúcar a la fruta.' },
      pomacea: { huerto: 'En manzano y peral se usa eje central: un tronco que sigue hacia arriba con pisos de ramas más cortas cuanto más arriba, como un árbol de Navidad.' },
      citrico: { huerto: 'Los cítricos casi no necesitan formación: se deja la copa redonda y baja. Solo se raleen ramas secas, cruzadas o que tocan el suelo.' },
    },
  },
  brotes: {
    nombre: 'Brotes del año', po: 'PO:0004702', vista: 'planta',
    que: 'Las ramas nuevas que crecieron esta temporada, de corteza lisa y a menudo rojiza o verde.',
    funcion: 'Alargan la copa, llevan las hojas nuevas y forman las yemas que florecerán la próxima temporada.',
    huerto: 'Mira cuánto crecieron: 20 a 40 cm es un árbol equilibrado. Si son mucho más largos, sobra nitrógeno o la poda fue muy fuerte.',
    porGrupo: {
      carozo: { huerto: 'Duraznero y nectarino dan fruta en los brotes de un año (ramos mixtos): si los cortas todos en invierno, te quedas sin cosecha. Despunta y deja los de grosor de un lápiz.' },
      pomacea: { huerto: 'En manzano y peral los brotes del año no florecen: al año siguiente forman dardos. Arquéalos en vez de cortarlos para que fructifiquen antes.' },
      parra: { nombre: 'Sarmientos', que: 'Los brotes del año de la vid o el kiwi: crecen varios metros y llevan los racimos en sus primeros nudos.', huerto: 'En invierno se dejan pocos sarmientos y se acortan a 2 a 12 yemas según el sistema de poda; ahí nacerá la fruta de la próxima temporada.' },
    },
  },
  dardos: {
    nombre: 'Dardos y ramilletes', po: 'PO:0004701', vista: 'planta',
    que: 'Ramitas muy cortas (1 a 5 cm) con una yema gorda en la punta. Son los órganos de fruta de muchos frutales.',
    funcion: 'Producen flores y fruta año tras año sobre la misma madera. En manzano y peral viven 5 a 10 años.',
    huerto: 'No los cortes al podar: son tu cosecha. Si un árbol tiene muchos brotes largos y pocos dardos, está demasiado vigoroso.',
    porGrupo: {
      carozo: { nombre: 'Ramilletes de mayo', que: 'En cerezo, ciruelo y damasco, ramitas cortas con un ramillete de yemas de flor alrededor de una yema de hoja.' },
    },
  },
  chupones: {
    nombre: 'Chupones', po: 'PO:0004702', vista: 'planta',
    que: 'Brotes muy vigorosos y verticales que salen de ramas gruesas o del tronco, casi siempre después de una poda fuerte o un corte grande.',
    funcion: 'Son la respuesta del árbol para recuperar hojas perdidas. Consumen mucha energía y casi no dan fruta.',
    huerto: 'Sácalos en verano, cuando aún están verdes, tirándolos desde la base: rebrotan menos que si los cortas en invierno.',
  },
  yemas: {
    nombre: 'Yemas', po: 'PO:0000055', vista: 'planta',
    que: 'Los brotes en miniatura, protegidos por escamas, que esperan el fin del invierno para abrir. Las de flor son redondas y gordas; las de hoja, delgadas y puntudas.',
    funcion: 'Guardan ya formadas las hojas o flores de la próxima temporada. Necesitan acumular frío invernal (horas frío) para brotar parejo.',
    huerto: 'Antes de podar, aprende a distinguirlas: así sabes cuánta fruta viene y cuánto puedes cortar. Si brotan disparejas en primavera, al árbol le faltó frío.',
  },
  hojas: {
    nombre: 'Hojas', po: 'PO:0025034', vista: 'planta',
    que: 'Los paneles solares del árbol: lámina, nervaduras y peciolo.',
    funcion: 'Hacen la fotosíntesis y transpiran, lo que mueve el agua desde las raíces. Según la especie, cada fruta necesita entre 20 y 50 hojas sanas para crecer y endulzarse.',
    huerto: 'Las hojas avisan: amarillas entre nervios verdes suele ser falta de hierro (clorosis), muy comunes en suelos calcáreos; enrolladas al mediodía, falta de agua.',
    porGrupo: {
      citrico: { huerto: 'Las hojas de cítricos viven 2 a 3 años y guardan nutrientes. Si se caen en invierno, revisa el riego y el drenaje antes que el abono.' },
      subtropical: { huerto: 'El follaje permanente protege del sol a tronco y fruta: no despejes la copa como en un frutal de hoja caduca.' },
    },
  },
  flores: {
    nombre: 'Flores', po: 'PO:0009046', vista: 'planta',
    que: 'Los órganos reproductivos del árbol. Cada flor polinizada y fecundada puede transformarse en un fruto.',
    funcion: 'Atraen a los polinizadores y, tras la fecundación, el ovario (o el receptáculo, según la especie) crece y forma el fruto.',
    huerto: 'Las heladas en floración son el mayor riesgo de cosecha: a −2 °C las flores abiertas se dañan. No apliques insecticidas con flores abiertas: matas a las abejas.',
  },
  frutos: {
    nombre: 'Frutos', po: 'PO:0009001', vista: 'planta',
    que: 'El ovario maduro de la flor, con las semillas dentro. Lo que comemos no siempre es el ovario: en la manzana es sobre todo el hipanto, la base de la flor engrosada, y en la frutilla es el receptáculo.',
    funcion: 'Protegen y dispersan las semillas, atrayendo animales con azúcar, color y aroma.',
    huerto: 'Ralea (saca frutos) cuando tengan el tamaño de una aceituna: dejar menos frutos da fruta más grande y evita el añerismo, cuando un árbol produce un año mucho y al siguiente casi nada.',
  },
  amentos: {
    nombre: 'Amentos', po: 'PO:0009049', vista: 'planta',
    que: 'Racimos colgantes de flores masculinas, sin pétalos, que liberan polen al viento.',
    funcion: 'Polinizan por el viento las flores femeninas, que son diminutas y llevan solo estigmas.',
    huerto: 'El nogal y el avellano necesitan que coincidan amentos y flores femeninas: si tu variedad no se poliniza sola, planta un polinizante compatible a menos de 30 m.',
  },
  racimos: {
    nombre: 'Racimos', po: 'PO:0006342', vista: 'planta',
    que: 'Grupo de bayas unidas a un eje ramificado (escobajo).',
    funcion: 'Reúnen muchas flores pequeñas que se transforman, cada una, en una baya.',
    huerto: 'Deshojar alrededor de los racimos al cambiar de color (pinta) mejora el color y reduce la pudrición, pero en zonas muy calurosas expón solo el lado de la mañana.',
  },
  zarcillos: {
    nombre: 'Zarcillos', po: null, vista: 'planta',
    que: 'Filamentos que se enrollan sobre cualquier soporte. En la vid son brotes transformados, opuestos a las hojas.',
    funcion: 'Permiten a la planta trepar sin gastar en un tronco grueso.',
    huerto: 'Si se enrollan en los racimos los deforman: retíralos cuando guíes los brotes en el alambre.',
  },
  canas: {
    nombre: 'Cañas', po: 'PO:0009047', vista: 'planta',
    que: 'Tallos que nacen desde la base. En frambuesa y mora viven dos temporadas: el primer año crecen (primocañas) y el segundo fructifican (floricañas).',
    funcion: 'Renuevan la planta cada año desde la corona y las raíces.',
    huerto: 'Después de cosechar, corta a ras de suelo las cañas que ya dieron fruta y deja 6 a 8 cañas nuevas y vigorosas por metro.',
  },
  corona: {
    nombre: 'Corona', po: 'PO:0009047', vista: 'planta',
    que: 'El tallo cortísimo de la frutilla, a nivel del suelo, de donde salen hojas, flores, estolones y raíces.',
    funcion: 'Es el centro de crecimiento de la planta y donde forma las flores de la próxima temporada.',
    huerto: 'Al plantar, deja la corona justo a ras de suelo: enterrada se pudre y alta se seca.',
  },
  estolones: {
    nombre: 'Estolones', po: 'PO:0003024', vista: 'planta',
    que: 'Tallos rastreros que forman plantas hijas donde tocan el suelo.',
    funcion: 'Son la forma natural de multiplicación: cada planta hija es un clon de la madre.',
    huerto: 'Si buscas fruta, córtalos: le quitan energía a la planta. Si quieres nuevas plantas, enraíza los primeros de cada estolón.',
    porGrupo: { hortaliza: { que: 'En la papa, tallos subterráneos que crecen horizontales y engrosan su punta para formar los tubérculos.', huerto: 'Aporca (arrima tierra a la base) para que los estolones queden bajo tierra: si salen a la luz, se vuelven tallos con hojas en vez de papas.' } },
  },
  tallos: {
    nombre: 'Tallos', po: 'PO:0009047', vista: 'planta',
    que: 'Los tallos aéreos de la planta, verdes y algo carnosos, con las hojas compuestas.',
    funcion: 'Sostienen el follaje y llevan los azúcares que fabrican las hojas hacia los estolones y tubérculos.',
    huerto: 'La aporca (arrimar tierra a la base de los tallos) protege los tubérculos de la luz y favorece que se formen más estolones.',
  },
  tuberculos: {
    nombre: 'Tubérculos', po: 'PO:0025522', vista: 'planta',
    que: 'Las papas: puntas de tallos subterráneos (estolones) engrosadas con almidón. Son tallo, no raíz: tienen yemas (los ojos) y hojas reducidas.',
    funcion: 'Guardan reservas para que la planta rebrote la temporada siguiente.',
    huerto: 'Cosecha cuando el follaje se seque y deja las papas unos días a la sombra para que se endurezca la piel. Las partes verdes tienen solanina: no se comen.',
  },

  // --- Flor -----------------------------------------------------------------------------------
  pedicelo: {
    nombre: 'Pedicelo', po: 'PO:0030112', vista: 'flor',
    que: 'El tallito que sostiene la flor.',
    funcion: 'Lleva agua y azúcares a la flor y, después, al fruto (pasa a llamarse pedúnculo).',
    huerto: 'En la cosecha de cerezas se deja el pedúnculo pegado: sin él, la fruta se deshidrata y se pudre antes.',
  },
  receptaculo: {
    nombre: 'Receptáculo', po: 'PO:0009064', vista: 'flor',
    que: 'El extremo ensanchado del pedicelo, donde se insertan todas las piezas de la flor.',
    funcion: 'Sostiene los verticilos florales. En algunas especies crece y se vuelve carnoso: la parte que comes de la frutilla es receptáculo.',
    huerto: 'En la frutilla, una flor mal polinizada da un receptáculo deforme: cada aquenio (puntito) fecundado estimula el crecimiento de la pulpa a su alrededor.',
  },
  hipanto: {
    nombre: 'Hipanto', po: 'PO:0009065', vista: 'flor',
    que: 'Una copa formada por la base fusionada de sépalos, pétalos y estambres, alrededor del ovario.',
    funcion: 'Protege el ovario y lleva el néctar. En carozos se cae después de la floración; en pomáceas queda soldado al ovario y forma casi toda la pulpa.',
    huerto: 'En duraznero, cuando el hipanto seco (la "chaqueta") se desprende del frutito, termina el periodo más sensible a hongos de la flor.',
  },
  sepalos: {
    nombre: 'Sépalos', po: 'PO:0009031', vista: 'flor',
    que: 'Las piezas verdes externas que envuelven la flor cuando es botón. En conjunto forman el cáliz.',
    funcion: 'Protegen el botón floral del frío y de insectos antes de abrir.',
    huerto: 'En la manzana y la pera, los restos del cáliz quedan en el fondo del fruto (el "ojo"). En el caqui y el granado se agrandan y forman la corona.',
  },
  petalos: {
    nombre: 'Pétalos', po: 'PO:0009032', vista: 'flor',
    que: 'Las piezas coloreadas de la flor. En conjunto forman la corola.',
    funcion: 'Atraen a abejas y otros polinizadores con color, forma y guías de néctar que ellas ven en ultravioleta.',
    huerto: 'La caída de pétalos marca el inicio del cuaje: buen momento para revisar cuántos frutitos quedaron y programar el raleo.',
  },
  estambres: {
    nombre: 'Estambres', po: 'PO:0009029', vista: 'flor',
    que: 'El órgano masculino: un filamento con una antera en la punta. Una flor de rosácea tiene 20 o más.',
    funcion: 'Producen el polen, que lleva las células masculinas.',
    huerto: 'Muchas variedades de cerezo, manzano y almendro no se polinizan con su propio polen: necesitas otra variedad compatible que florezca al mismo tiempo.',
  },
  anteras: {
    nombre: 'Anteras', po: 'PO:0009066', vista: 'flor',
    que: 'Los saquitos en la punta de los estambres donde se forma el polen.',
    funcion: 'Se abren al madurar y liberan el polen, que las abejas transportan entre flores.',
    huerto: 'En días fríos (bajo 12 °C) o con lluvia las abejas casi no vuelan: las heladas y lluvias en floración bajan la cuaja aunque no dañen la flor.',
  },
  filamentos: {
    nombre: 'Filamentos', po: 'PO:0009067', vista: 'flor',
    que: 'Los tallitos que sostienen las anteras.',
    funcion: 'Ubican el polen a la altura justa para que el polinizador lo roce al buscar néctar.',
    huerto: 'Si los ves oscuros justo después de una helada, la flor se dañó aunque los pétalos se vean bien.',
  },
  estigma: {
    nombre: 'Estigma', po: 'PO:0009073', vista: 'flor',
    que: 'La punta pegajosa del pistilo, donde se posa el polen.',
    funcion: 'Recibe el polen y le permite germinar: el grano de polen crece un tubo que baja por el estilo hasta el óvulo.',
    huerto: 'Es la pieza más sensible a la helada. Corta una flor tras una noche fría: si el centro está negro o café, esa flor ya no dará fruto.',
  },
  estilo: {
    nombre: 'Estilo', po: 'PO:0009074', vista: 'flor',
    que: 'El cuello del pistilo, entre el estigma y el ovario.',
    funcion: 'Es el camino que recorre el tubo polínico. Ahí ocurre el rechazo del propio polen en las variedades autoincompatibles.',
    huerto: 'Las pomáceas tienen 5 estilos (uno por carpelo); los carozos, uno solo.',
  },
  ovario: {
    nombre: 'Ovario', po: 'PO:0009072', vista: 'flor',
    que: 'La base engrosada del pistilo, con los óvulos dentro.',
    funcion: 'Tras la fecundación crece y forma el fruto. Su pared se convierte en piel, pulpa y hueso.',
    huerto: 'Según dónde esté el ovario, el fruto es distinto: libre en el fondo de la flor da un carozo; hundido y soldado al receptáculo da un pomo como la manzana.',
  },
  ovulos: {
    nombre: 'Óvulos', po: 'PO:0020003', vista: 'flor',
    que: 'Las estructuras dentro del ovario que contienen la célula femenina.',
    funcion: 'Al ser fecundados se transforman en semillas.',
    huerto: 'Una manzana con pocas semillas suele quedar chueca: el lado sin semillas crece menos. Buena polinización da fruta más pareja.',
  },
  nectario: {
    nombre: 'Nectario', po: 'PO:0009035', vista: 'flor',
    que: 'El tejido que produce néctar, en el fondo de la flor.',
    funcion: 'Paga a los polinizadores: la abeja entra por el néctar y sale cargada de polen.',
    huerto: 'En cerezo, palto y arándano la polinización por abejas marca la diferencia: en casa, deja flores silvestres cerca y evita insecticidas en floración para atraer abejas y abejorros.',
  },
  'flor-femenina': {
    nombre: 'Flor femenina', po: 'PO:0009046', vista: 'flor',
    que: 'Una flor diminuta sin pétalos, con un ovario y estigmas plumosos o rojos que sobresalen.',
    funcion: 'Captura del aire el polen de los amentos.',
    huerto: 'En el avellano asoma en invierno como un penacho rojo en la punta de una yema: es la flor que dará la avellana.',
  },

  // --- Fruto ----------------------------------------------------------------------------------
  pedunculo: {
    nombre: 'Pedúnculo', po: 'PO:0030112', vista: 'fruto',
    que: 'El tallo del fruto: es el pedicelo de la flor, ya lignificado.',
    funcion: 'Alimenta al fruto y lo mantiene unido al árbol hasta que madura.',
    huerto: 'Cuando el fruto se desprende con un giro suave, sin tirar, suele estar en su punto. La caída previa a cosecha se puede deber a calor o a falta de agua.',
  },
  exocarpo: {
    nombre: 'Piel (exocarpo)', po: 'PO:0009085', vista: 'fruto',
    que: 'La capa externa de la pared del fruto, con una cutícula de cera.',
    funcion: 'Protege de la deshidratación, el sol y los hongos. Concentra pigmentos, aromas y gran parte de la fibra.',
    huerto: 'Las partiduras (cracking) aparecen cuando llueve o se riega de golpe con fruta madura: la pulpa crece más rápido de lo que la piel se estira. Riega parejo.',
  },
  mesocarpo: {
    nombre: 'Pulpa (mesocarpo)', po: 'PO:0009087', vista: 'fruto',
    que: 'La capa media de la pared del fruto, carnosa en la mayoría de los frutales.',
    funcion: 'Acumula agua, azúcares y ácidos que atraen a los animales que dispersan la semilla.',
    huerto: 'El tamaño final de la pulpa se define en las primeras semanas: la división celular ocurre justo después del cuaje. Por eso el raleo temprano rinde más que el tardío.',
  },
  endocarpo: {
    nombre: 'Hueso (endocarpo)', po: 'PO:0009086', vista: 'fruto',
    que: 'La capa interna de la pared del fruto. En los carozos es leñosa y forma el hueso o carozo.',
    funcion: 'Protege mecánicamente la semilla.',
    huerto: 'El endurecimiento del carozo, a mitad de temporada, frena por unas semanas el crecimiento del fruto. No es un problema de riego: es normal.',
  },
  semilla: {
    nombre: 'Semilla', po: 'PO:0009010', vista: 'fruto',
    que: 'El óvulo fecundado: un embrión con reservas, envuelto por un tegumento.',
    funcion: 'Da origen a una nueva planta y produce hormonas que hacen crecer el fruto a su alrededor.',
    huerto: 'Una semilla da una planta distinta de la madre (mezcla de genes), por eso los frutales se propagan por injerto. Sí sirve para obtener portainjertos.',
  },
  tegumento: {
    nombre: 'Tegumento', po: 'PO:0009088', vista: 'fruto',
    que: 'La cubierta de la semilla, café y delgada.',
    funcion: 'Protege al embrión y regula cuándo germina.',
    huerto: 'Las semillas de muchos frutales necesitan pasar frío húmedo (estratificación) unas semanas antes de sembrarse para germinar.',
  },
  embrion: {
    nombre: 'Embrión', po: 'PO:0009009', vista: 'fruto',
    que: 'La planta en miniatura dentro de la semilla, con sus cotiledones.',
    funcion: 'Al germinar forma la raíz y el primer brote.',
    huerto: 'En la almendra, la nuez y la avellana lo que comes es justamente el embrión: dos cotiledones cargados de aceite.',
  },
  hipanto_fruto: {
    nombre: 'Pulpa (hipanto)', po: 'PO:0009065', vista: 'fruto',
    que: 'En manzana, pera y membrillo, casi toda la pulpa es el hipanto (la base de la flor) soldado alrededor del ovario, no la pared del ovario.',
    funcion: 'Acumula azúcares y agua. Por eso a estos frutos se les llama "falsos frutos".',
    huerto: 'Las pequeñas manchas cafés en la pulpa (bitter pit) son falta de calcio en el fruto, no en el suelo: aparecen con riegos irregulares y exceso de vigor.',
  },
  corazon: {
    nombre: 'Corazón (carpelos)', po: 'PO:0009086', vista: 'fruto',
    que: 'Las cinco celdas de pergamino en el centro, que son el verdadero ovario: el endocarpo de un pomo.',
    funcion: 'Encierran y protegen las semillas.',
    huerto: 'Si al cortar la fruta el corazón está café y harinoso, cosechaste tarde o la fruta estuvo demasiado tiempo en frío.',
  },
  caliz: {
    nombre: 'Restos del cáliz', po: 'PO:0009060', vista: 'fruto',
    que: 'Los sépalos secos que quedan en el extremo opuesto al pedúnculo.',
    funcion: 'Son el rastro de la flor. En caqui, granado y arándano forman una corona marcada.',
    huerto: 'En la manzana, el "ojo" abierto puede dejar entrar hongos al corazón (corazón mohoso) en variedades como Red Delicious.',
  },
  haces: {
    nombre: 'Haces vasculares', po: null, vista: 'fruto',
    que: 'Los conductos que llevan agua y azúcar desde el pedúnculo a todo el fruto. En la manzana cortada a lo ancho se ven como diez puntitos en círculo.',
    funcion: 'Alimentan pulpa y semillas durante todo el crecimiento.',
    huerto: 'El calcio viaja con el agua por estos haces: con calor y riegos irregulares llega poco a la fruta y aparecen manchas como el bitter pit.',
  },
  flavedo: {
    nombre: 'Flavedo', po: 'PO:0009085', vista: 'fruto',
    que: 'La parte de color de la cáscara de los cítricos, llena de glándulas de aceite esencial.',
    funcion: 'Protege la fruta y la perfuma: el aroma al pelar un limón viene de estas glándulas.',
    huerto: 'La ralladura se saca solo de esta capa: es donde está el sabor. El color no siempre indica madurez: en zonas cálidas una naranja puede estar dulce y seguir verde.',
  },
  albedo: {
    nombre: 'Albedo', po: 'PO:0009087', vista: 'fruto',
    que: 'La capa blanca y esponjosa bajo la cáscara de los cítricos.',
    funcion: 'Amortigua y guarda agua. Es rica en pectina y fibra.',
    huerto: 'Un albedo muy grueso y una fruta con poco jugo suelen indicar exceso de nitrógeno o fruta de árbol muy joven.',
  },
  gajos: {
    nombre: 'Gajos', po: 'PO:0009086', vista: 'fruto',
    que: 'Los segmentos del cítrico, cada uno un carpelo envuelto en una membrana delgada (el endocarpo).',
    funcion: 'Contienen las vesículas de jugo y las semillas.',
    huerto: 'Si los gajos se secan en la parte de arriba del fruto (granulación), la fruta quedó demasiado tiempo en el árbol.',
  },
  vesiculas: {
    nombre: 'Vesículas de jugo', po: 'PO:0006013', vista: 'fruto',
    que: 'Los saquitos alargados dentro de cada gajo, llenos de jugo.',
    funcion: 'Son pelos del endocarpo que crecieron hacia adentro y se llenaron de jugo, azúcares y ácido.',
    huerto: 'El jugo se concentra en las últimas semanas antes de cosecha: no cortes el riego en esa etapa.',
  },
  columela: {
    nombre: 'Eje central', po: null, vista: 'fruto',
    que: 'El cilindro esponjoso en el centro del fruto, donde se juntan los carpelos.',
    funcion: 'Une los gajos o celdas y lleva los haces vasculares por el centro.',
    huerto: 'En el kiwi, un eje central blanco y duro indica que se cosechó inmaduro.',
  },
  pulpa: {
    nombre: 'Pulpa', po: 'PO:0009087', vista: 'fruto',
    que: 'La parte carnosa y jugosa del fruto.',
    funcion: 'Acumula agua, azúcares y ácidos para atraer a quien dispersa las semillas.',
    huerto: 'Los grados Brix (azúcar) suben en las últimas semanas. Probar varios frutos de distintos lados del árbol es la mejor forma de decidir la cosecha.',
  },
  arilos: {
    nombre: 'Arilos', po: 'PO:0009090', vista: 'fruto',
    que: 'Los granos rojos y jugosos de la granada: cada uno es una semilla con una cubierta carnosa.',
    funcion: 'Atraen a las aves, que comen el arilo y dispersan la semilla.',
    huerto: 'La granada no sigue madurando después de cosechada: cósechala cuando el sonido al golpearla sea metálico y la piel pierda brillo.',
  },
  membranas: {
    nombre: 'Membranas', po: null, vista: 'fruto',
    que: 'Los tabiques amarillentos y amargos que dividen el interior de la granada en cámaras.',
    funcion: 'Sostienen los arilos y separan los carpelos.',
    huerto: 'Para desgranar sin amargor, abre la granada bajo agua: los arilos se hunden y las membranas flotan.',
  },
  corteza_fruto: {
    nombre: 'Corteza', po: 'PO:0009084', vista: 'fruto',
    que: 'La cáscara gruesa y coriácea que envuelve todo el fruto.',
    funcion: 'Protege a los arilos o semillas de la deshidratación y los golpes.',
    huerto: 'La partidura de la granada viene de riegos irregulares al final de la temporada, igual que en cerezas.',
  },
  aquenios: {
    nombre: 'Aquenios', po: 'PO:0030107', vista: 'fruto',
    que: 'Los puntitos de la superficie de la frutilla. Cada uno es un fruto verdadero, seco, con una semilla.',
    funcion: 'Producen hormonas que hacen crecer el receptáculo carnoso a su alrededor.',
    huerto: 'Una frutilla deforme tiene zonas sin aquenios fecundados: falta de polinización o daño de helada o trips en la flor.',
  },
  receptaculo_fruto: {
    nombre: 'Receptáculo carnoso', po: 'PO:0009064', vista: 'fruto',
    que: 'La pulpa roja de la frutilla, o el cono blanco de la mora: el receptáculo de la flor, agrandado.',
    funcion: 'Sostiene a los frutos verdaderos (aquenios o drupéolas).',
    huerto: 'La frambuesa se separa del receptáculo al cosecharla (queda hueca); la mora lo lleva dentro. Así las distingues.',
  },
  drupeolas: {
    nombre: 'Drupéolas', po: 'PO:0030103', vista: 'fruto',
    que: 'Las bolitas que forman la frambuesa y la mora: cada una es una pequeña drupa, con piel, pulpa y un huesito.',
    funcion: 'Cada drupéola viene de un pistilo distinto de la misma flor.',
    huerto: 'Drupéolas faltantes o secas indican mala polinización o daño de chinitas o trips en floración.',
  },
  ruezno: {
    nombre: 'Ruezno', po: null, vista: 'fruto',
    que: 'La cubierta verde y carnosa que envuelve la nuez o la almendra y se abre al madurar.',
    funcion: 'Protege el fruto en crecimiento.',
    huerto: 'Cosecha cuando el ruezno se parta en la mayoría de los frutos. Si queda pegado a la cáscara, mancha la nuez.',
  },
  cascara: {
    nombre: 'Cáscara', po: 'PO:0009086', vista: 'fruto',
    que: 'La cubierta dura de la nuez, la almendra o la avellana.',
    funcion: 'Protege la semilla, rica en aceite, de animales y hongos.',
    huerto: 'Seca los frutos con cáscara a la sombra y con ventilación hasta que la semilla quiebre al doblarla: si se guardan húmedos se enrancian.',
  },
  involucro: {
    nombre: 'Involucro', po: null, vista: 'fruto',
    que: 'Las hojitas verdes y flecadas que envuelven la avellana.',
    funcion: 'Protegen el fruto mientras crece.',
    huerto: 'Cuando el involucro se vuelve café y la avellana cae sola, está lista.',
  },
  ostiolo: {
    nombre: 'Ostiolo', po: null, vista: 'fruto',
    que: 'El orificio en la base del higo, por donde entra el insecto polinizador en las variedades que lo necesitan.',
    funcion: 'Comunica el interior del sicono con el exterior.',
    huerto: 'Cuando el higo madura, el ostiolo se abre un poco y puede soltar una gota de néctar: es buen indicador de cosecha. También es por donde entran hongos si llueve.',
  },
  flores_internas: {
    nombre: 'Flores internas', po: 'PO:0009046', vista: 'fruto',
    que: 'El interior del higo es un ramillete de cientos de flores diminutas que miran hacia adentro (un sicono).',
    funcion: 'Cada flor forma un pequeño fruto con su semillita: es lo que cruje al comer un higo.',
    huerto: 'Las higueras comunes que se cultivan en Chile dan fruta sin polinizar (partenocárpica): no necesitas otra planta.',
  },
  pared_sicono: {
    nombre: 'Pared del sicono', po: null, vista: 'fruto',
    que: 'La parte carnosa del higo: un tallo de inflorescencia engrosado y hueco, no un ovario.',
    funcion: 'Envuelve y alimenta a las flores internas.',
    huerto: 'El látex blanco del pedúnculo y la piel irrita la piel: usa guantes para cosechar.',
  },
  peridermis: {
    nombre: 'Piel (peridermis)', po: 'PO:0005046', vista: 'fruto',
    que: 'La piel suberosa de la papa, con poros (lenticelas).',
    funcion: 'Impide que el tubérculo se deshidrate o se infecte.',
    huerto: 'Una piel que se pela con el dedo indica papa inmadura: no se guarda bien. Deja que se endurezca antes de almacenar.',
  },
  ojos: {
    nombre: 'Ojos (yemas)', po: 'PO:0025042', vista: 'fruto',
    que: 'Las yemas del tubérculo, en espiral, más abundantes hacia la punta. Cada una puede formar un brote.',
    funcion: 'Permiten que la papa sea una semilla: de cada ojo nace una planta nueva.',
    huerto: 'Para sembrar, corta papas grandes en trozos de unos 50 g con al menos dos ojos cada uno y deja secar el corte un par de días.',
  },
  corteza_tuberculo: {
    nombre: 'Corteza', po: null, vista: 'fruto',
    que: 'El anillo exterior de pulpa, entre la piel y el anillo vascular.',
    funcion: 'Guarda almidón y es la zona más rica en nutrientes.',
    huerto: 'Pela fino o cocina con cáscara: bajo la piel está buena parte de la vitamina C y los minerales.',
  },
  anillo_vascular: {
    nombre: 'Anillo vascular', po: null, vista: 'fruto',
    que: 'La línea fina que se ve al cortar la papa, paralela a la piel.',
    funcion: 'Son los haces que conectan el tubérculo con la planta a través del estolón.',
    huerto: 'Si el anillo se ve café o soltando pus, la papa tiene una bacteriosis: no la uses como semilla.',
  },
  medula: {
    nombre: 'Médula', po: null, vista: 'fruto',
    que: 'El centro del tubérculo, más húmedo y transparente.',
    funcion: 'Almacena agua y almidón.',
    huerto: 'Un hueco en el centro (corazón hueco) aparece cuando la papa crece muy rápido después de una sequía: riega parejo.',
  },
}

/** Field of a part, applying the override for a group if there is one. */
export function campo(id, campoNombre, grupo) {
  const p = PARTES[id]
  if (!p) return undefined
  return p.porGrupo?.[grupo]?.[campoNombre] ?? p[campoNombre]
}

/** All text of a part for a given group. */
export function contenidoParte(id, grupo) {
  const p = PARTES[id]
  if (!p) throw new Error(`Parte desconocida: ${id}`)
  return {
    id,
    nombre: campo(id, 'nombre', grupo),
    po: p.po,
    que: campo(id, 'que', grupo),
    funcion: campo(id, 'funcion', grupo),
    huerto: campo(id, 'huerto', grupo),
    dato: campo(id, 'dato', grupo) ?? null,
  }
}
