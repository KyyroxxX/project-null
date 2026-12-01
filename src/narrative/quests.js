// Misiones con etapas legibles a partir de las banderas de la partida. El Diario las presenta como un códice.
export const QUESTS = [
  {
    id: 'main1', kind: 'principal', title: 'Hola, mundo', giver: 'Ordo', region: 'Capítulo I',
    started: (S) => S.flags.ordo_met, done: (S) => S.flags.ch1_done,
    steps: [
      { text: 'Despertar en el Archivo Hundido sin nombre en el Registro.', done: (S) => S.flags.ordo_met },
      { text: 'Hacer hablar a la Puerta Muda con la primera palabra: echo.', done: (S) => S.flags.archive_echo },
      { text: 'Reconstruir el Puente de los Valores.', done: (S) => S.flags.archive_bridge },
      { text: 'Atravesar la Sala de Lectura.', done: (S) => S.flags.archive_ghost },
      { text: 'Prestar Juramento junto al farol.', done: (S) => S.flags.oath },
      { text: 'Equilibrar la Balanza del Umbral.', done: (S) => S.flags.archive_scale },
      { text: 'Encontrar refugio en Vigilia.', done: (S) => S.flags.met_maren },
      { text: 'Preguntar por el Registro a Tobin el Viejo.', done: (S) => S.flags.met_tobin },
      { text: 'Cruzar el Bosque de las Raíces y abrir el Santuario.', done: (S) => S.flags.forest_shrine },
      { text: 'Vencer al Copista Ciego en la Fortaleza.', done: (S) => S.flags.copista_down },
      { text: 'Enfrentarse a lo que guarda la primera página.', done: (S) => S.flags.ch1_done },
    ],
    summary: 'No figuras en el Registro. NULL no puede borrarte, pero tampoco sabes quién eres. Ordo dice que la respuesta está al este, detrás de muchas puertas que solo responden a la Lengua.',
  },
  {
    id: 'main2', kind: 'principal', title: 'El Bucle de Vigilia', giver: 'Ordo', region: 'Capítulo II',
    started: (S) => S.flags.ch2_arrived, done: (S) => S.flags.ch2_done,
    steps: [
      { text: 'Volver a Vigilia: la campana de la Torre ha sonado una vez.', done: (S) => S.flags.ch2_arrived },
      { text: 'Poner en marcha el péndulo pequeño.', done: (S) => S.flags.torre_pendulo },
      { text: 'Ayudar a Imelda a contar las vueltas del tambor.', done: (S) => S.flags.torre_engranajes },
      { text: 'Hacer sonar las campanas.', done: (S) => S.flags.torre_campanadas },
      { text: 'Detener al Péndulo Roto.', done: (S) => S.flags.pendulo_down },
      { text: 'Entrar en la Vigilia de las 18:50.', done: (S) => S.flags.bucle_in },
      { text: 'Leer el tablón de rutinas.', done: (S) => S.flags.bucle_rutinas },
      { text: 'Reescribir el bucle en la esfera.', done: (S) => S.flags.bucle_roto },
      { text: 'Vencer a la Hora Detenida.', done: (S) => S.flags.ch2_done },
    ],
    summary: 'Vigilia lleva cuarenta años a las siete menos diez. No es una maldición: es un while sin nada dentro que lo haga avanzar. Alguien lo escribió. Alguien tendrá que reescribirlo.',
  },
  {
    id: 'main3', kind: 'principal', title: 'Las Salinas Mudas', giver: 'Oriol', region: 'Capítulo III',
    started: (S) => S.flags.sal_in, done: (S) => S.flags.ch3_done,
    steps: [
      { text: 'Llegar a las Salinas por el camino del norte.', done: (S) => S.flags.sal_in },
      { text: 'Limpiar la pizarra de Oriol.', done: (S) => S.flags.sal_mensaje },
      { text: 'Ordenar los nombres de las lápidas.', done: (S) => S.flags.sal_lapida },
      { text: 'Leer el último pregón.', done: (S) => S.flags.sal_pregon },
      { text: 'Vencer a la Loba Blanca.', done: (S) => S.flags.loba_down },
      { text: 'Abrir el cepillo de ofrendas de la Capilla.', done: (S) => S.flags.cap_ofrendas },
      { text: 'Devolver los nombres del registro de voces.', done: (S) => S.flags.cap_voces },
      { text: 'Escribir la función del atril.', done: (S) => S.flags.cap_atril },
      { text: 'Vencer a la Santa de Sal.', done: (S) => S.flags.ch3_done },
    ],
    summary: 'Al norte de Vigilia nadie habla. Una Santa de alas de sal se llevó las voces «para que nadie se equivoque». Las palabras se han secado en el suelo, y alguien tendrá que limpiarlas, partirlas y volver a juntarlas.',
  },
  {
    id: 'maren', kind: 'secundaria', title: 'La silla vacía', giver: 'Maren', region: 'Vigilia',
    started: (S) => !!S.quests.maren, done: (S) => S.flags.maren_done,
    steps: [
      { text: 'Maren no recuerda el nombre de su hija. Te ha dado su campanilla.', done: (S) => !!S.quests.maren },
      { text: 'Buscar ecos del nombre entre las raíces del bosque.', done: (S) => S.flags.has_name_fragments },
      { text: 'Volver a escribir el nombre ante Maren.', done: (S) => S.flags.maren_done },
    ],
    summary: 'Hay una silla, una taza y una campanilla que son de alguien. Cuando Maren intenta recordar su nombre, se le queda la boca vacía.',
  },
  {
    id: 'aldric', kind: 'secundaria', title: 'La Ley Inmutable', giver: 'Hermano Aldric', region: 'Vigilia',
    started: (S) => S.flags.met_aldric, done: (S) => S.flags.aldric_trial,
    steps: [{ text: 'Demostrar al sacerdote que entiendes lo que no cambia.', done: (S) => S.flags.aldric_trial }],
    summary: 'Los fieles del Compilador Silencioso creen que NULL es una corrección divina. Lo inmutable, dicen, es sagrado.',
  },
  {
    id: 'tobin', kind: 'secundaria', title: 'La prueba del aprendiz', giver: 'Tobin el Viejo', region: 'Vigilia',
    started: (S) => S.flags.met_tobin || S.flags.town_arrived, done: (S) => S.flags.met_tobin,
    steps: [{ text: 'Escribir como escribían los Registradores: comillas que dicen la verdad.', done: (S) => S.flags.met_tobin }],
    summary: 'Un antiguo Registrador vive el mismo día una y otra vez. Sabe algo sobre la primera página del Libro.',
  },
];

export const CHARACTERS = [
  { id: 'miguel', name: 'Miguel', role: 'El último Examinador del Hemiciclo', portrait: 'hero@cazador.idle', met: (S) => S.flags.miguel_intro,
    text: 'Encapuchado, seco, exacto. Custodia el Hemiciclo de las Formas desde que no quedan Escribas a los que examinar. Su mejor alumno, Sareth, memorizó cada respuesta sin entender ninguna; desde entonces Miguel no pregunta qué recuerdas, sino qué sabes construir. Nunca llama a nadie por su nombre hasta que se lo gana.' },
  { id: 'ida', name: 'Ida', role: 'La alumna que no entregó', portrait: 'en.halo', met: (S) => S.flags.ida_met,
    text: 'Se quedó en la Parte III del examen de Miguel y allí sigue, translúcida, esperando a atreverse. Perdió sus apuntes: tres páginas con todos sus errores. Dice que rendirse es la única forma segura de suspender, y lo odia porque es verdad.' },
  { id: 'imelda', name: 'Imelda Ossel', role: 'Maestra relojera de Vigilia', portrait: 'en.halo', met: (S) => S.flags.imelda_met,
    text: 'Paró el reloj de la ciudad para que su marido, Tomás, no muriera a las siete. Lleva cuarenta años a su lado, gastándose un poco cada vuelta. El código se lo dio «un hombre amable».' },
  { id: 'oriol', name: 'Oriol', role: 'Pregonero de las Salinas', portrait: 'hero@monje.idle', met: (S) => S.flags.oriol_met,
    text: 'Monje y pregonero. Lleva cuarenta años sin poder decir nada y escribe en una pizarra de sal que la sal le estropea. Cuando recupera la voz, lo primero que hace es anunciar el precio de la sal.' },
  { id: 'ordo', name: 'Ordo', role: 'El último índice del Archivo', portrait: 'ordo', met: (S) => S.flags.ordo_met,
    text: 'Una llama azul que flota y piensa demasiado. Fue el índice de todo el Archivo Hundido; ahora es el índice de casi nada, y lo lleva con un sarcasmo profesional. Sabe más de lo que dice.' },
  { id: 'maren', name: 'Maren', role: 'Posadera de Vigilia', portrait: 'npc.woman.idle', met: (S) => S.flags.met_maren,
    text: 'Cálida, práctica, sin paciencia para la autocompasión. Guarda una silla que nadie puede usar, por una hija cuyo nombre NULL le quitó.' },
  { id: 'hollis', name: 'Hollis', role: 'Mercader de lo que queda', portrait: 'npc.hatman.idle', met: (S) => S.flags.met_hollis,
    text: 'Compra y vende lo que NULL deja sin dueño. Cínico, gracioso y avaro con método. Dice que lo macabro es dejar que las cosas se pudran.' },
  { id: 'aldric', name: 'Hermano Aldric', role: 'Sacerdote del Compilador Silencioso', portrait: 'npc.bearded.idle', met: (S) => S.flags.met_aldric,
    text: 'Amable y peligroso a la vez. Cree que NULL es la corrección de un dios que leyó el mundo y encontró errores.' },
  { id: 'tobin', name: 'Tobin el Viejo', role: 'Antiguo Registrador', portrait: 'npc.oldman.idle', met: (S) => S.flags.met_tobin || S.flags.town_arrived,
    text: 'Pasó cuarenta años anotando nombres en el Libro hasta que el Libro empezó a borrarse solo. Habla en acertijos y nunca mira la primera página.' },
  { id: 'sareth', name: 'Sareth, el Recolector', role: 'El que limpia', portrait: null, met: (S) => S.flags.ch1_done,
    text: '«Nada es el único estado sin errores.» Una voz que habló en la Fortaleza. Cree que el mundo es una fuga de memoria y que liberarlo todo es misericordia.' },
];

// El plano del Hemiciclo (Desafío I): el Atrio en el centro y cada sala en un radio
const sello = (S, id) => (S.trial?.sellos || []).includes(id);
export const HEMI_REGIONS = [
  { id: 'hemi_atrio', name: 'El Atrio', icon: 'scales', pos: [.5, .74], mood: 'Miguel · la pizarra', text: 'El centro del Hemiciclo. Miguel corrige en su pizarra; la Gran Puerta espera seis sellos.', seen: () => true },
  { id: 'hemi_galeria', name: 'Galería de los Ecos', icon: 'quill', pos: [.17, .58], mood: 'echo · const · comillas · tipos', text: 'Lo que se escribe es lo que sale. Exactamente.', seen: (S) => S.flags.galeria_in, done: (S) => sello(S, 'galeria') },
  { id: 'hemi_matrices', name: 'Las Matrices', icon: 'runestone', pos: [.27, .26], mood: 'arrays · foreach · tres niveles', text: 'Nichos numerados desde el cero. Un gato infernal custodia el desorden.', seen: (S) => S.flags.matrices_in, done: (S) => sello(S, 'matrices') },
  { id: 'hemi_claustro', name: 'El Claustro del Control', icon: 'scales', pos: [.5, .14], mood: 'if · switch · while', text: 'Cada arco es una pregunta. El Centinela atraviesa todos los casos a la vez.', seen: (S) => S.flags.claustro_in, done: (S) => sello(S, 'claustro') },
  { id: 'hemi_forja', name: 'La Forja de Formas', icon: 'gauntlet', pos: [.73, .26], mood: 'clases · constructor · setter · composición', text: 'Yunques en fila: un solo programa que crece pieza a pieza.', seen: (S) => S.flags.forja_in, done: (S) => sello(S, 'forja') },
  { id: 'hemi_registro', name: 'El Registro', icon: 'book', pos: [.83, .58], mood: 'arrays de objetos · === · tipado', text: 'Todos los alumnos del Hemiciclo. La S de Sareth; la I de Ida.', seen: (S) => S.flags.registro_in, done: (S) => sello(S, 'registro') },
  { id: 'hemi_tribunal', name: 'El Tribunal', icon: 'crown', pos: [.5, .44], mood: 'el examen entero', text: 'La ampliación y la bestia que juzga si tus formas se sostienen.', seen: (S) => S.flags.tribunal_in, done: (S) => sello(S, 'tribunal') },
];

export const REGIONS = [
  { id: 'archive', name: 'El Archivo Hundido', icon: 'tower', mood: 'Silencio · asombro', text: 'La última biblioteca donde los libros todavía se leen solos. Verde, oro y polvo suspendido en la luz.', seen: (S) => true },
  { id: 'town', name: 'Vigilia', icon: 'village', mood: 'Calidez · algo va mal', text: 'Cuarenta años con el sol a punto de ponerse. Nadie envejece, nadie se va. Sus relojes se pararon a las siete menos diez.', seen: (S) => S.flags.town_arrived },
  { id: 'forest', name: 'El Bosque de las Raíces', icon: 'forest', mood: 'Belleza inquietante', text: 'El Códice dejó aquí frases a medio escribir. Las raíces tienen letras; los animales, sílabas que faltan.', seen: (S) => S.flags.forest_arrived },
  { id: 'torre', name: 'La Torre del Reloj', icon: 'hourglass', mood: 'Cansancio · maquinaria', text: 'Una máquina entera esforzándose por no avanzar. Cada engranaje empuja al siguiente un pelo, y el siguiente le devuelve el empujón.', seen: (S) => S.flags.torre_in },
  { id: 'bucle', name: 'Vigilia, 18:50', icon: 'vortex', mood: 'Repetición · melancolía', text: 'La ciudad tal y como la ejecuta el reloj: la misma tarde, una vuelta tras otra.', seen: (S) => S.flags.bucle_in },
  { id: 'salinas', name: 'Las Salinas Mudas', icon: 'moon', mood: 'Silencio · blancura', text: 'Una llanura de sal al norte de Vigilia. En las eras no se seca agua: se secan palabras.', seen: (S) => S.flags.sal_in },
  { id: 'capilla', name: 'La Capilla de Sal', icon: 'candle', mood: 'Devoción · miedo', text: 'Columnas, bancos y vidrieras de sal. Un cartel ruega no hablar. Aquí guarda la Santa las voces que se lleva.', seen: (S) => S.flags.cap_in },
  { id: 'keep', name: 'La Fortaleza del Umbral', icon: 'castle', mood: 'Peligro · grandeza', text: 'Donde se decidía quién existía. Guarda la primera página del Registro, y algo la guarda a ella.', seen: (S) => S.flags.keep_arrived },
];
