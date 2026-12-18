import type { Course, Line } from './schema'

export const version = 'es-pilot-2'

// These examples are also included in the offline audio build.
export const deckExamples: Line[] = [
  ['Prefiero bailar porque es divertido.', 'I prefer dancing because it’s fun.'],
  ['Prefiero nadar porque es divertido.', 'I prefer swimming because it’s fun.'],
]

export const treeExamples = [
  ['gusta bailar.', 'gusta nadar.'],
  ['gusta la canción.', 'gusta la película.'],
  ['gustan las canciones.', 'gustan las películas.'],
]

export const tutorial: { prompt: string; line: Line }[] = [
  {
    prompt: 'Tell me you like one song. Which verb fits?',
    line: ['Me {gusta} la canción.', 'I like the song.'],
  },
  {
    prompt: 'Now tell me you like several songs.',
    line: ['Me {gustan} las canciones.', 'I like the songs.'],
  },
  {
    prompt: 'Change the speaker to “we” and talk about one thing.',
    line: ['Nos {gusta} la película.', 'We like the film.'],
  },
  {
    prompt: 'Keep “we” and switch to several things.',
    line: ['Nos {gustan} las películas.', 'We like the films.'],
  },
]

export const course: Course = {
  london: {
    id: 'family',
    title: 'Identity and family',
    theme: 0,
    concept: 'mi / mis',
    transfer: 'mexico',
    rule: 'Use mi before one person or thing and mis before more than one. The noun that follows decides the form.',
    clue: 'Look at the family word. Are you talking about one person or several?',
    help: 'Usa mi con una persona y mis con varias personas.',
    lessons: [
      {
        mission: 'Meet your exchange family',
        listen: 'Which relatives are waiting at the station?',
        model: ['Aquí está {mi} hermana.', 'Here is my sister.'],
        scene: [
          ['Me esperan {mis} abuelos.', 'My grandparents are waiting for me.'],
          ['Me espera {mi} abuelo.', 'My grandfather is waiting for me.'],
        ],
        task: [
          'Which welcome sign should you follow?',
          'Grandfather · one visitor',
          'Grandparents · two visitors',
        ],
        build: ['Viajo con {mis} padres.', 'I travel with my parents.'],
        check: ['Ella es {mi} madre.', 'She is my mother.'],
        distractor: 'mis',
      },
    ],
    checkpoints: [
      [
        [
          ['Veo a {mi} primo.', 'I see my cousin.'],
          ['Veo a {mis} primos.', 'I see my cousins.'],
        ],
        [
          ['Llega {mi} tío.', 'My uncle arrives.'],
          ['Llegan {mis} tíos.', 'My uncles arrive.'],
        ],
        [
          ['Busco a {mi} hermana.', 'I am looking for my sister.'],
          ['Busco a {mis} hermanas.', 'I am looking for my sisters.'],
        ],
        [
          ['Compro {mi} comida.', 'I buy my food.'],
          ['Compro {mis} frutas favoritas.', 'I buy my favourite fruits.'],
        ],
      ],
    ],
    reviews: [
      [
        ['Es {mi} familia.', 'It is my family.'],
        ['Son {mis} amigas.', 'They are my friends.'],
      ],
      [
        ['Visito a {mi} padre.', 'I visit my father.'],
        ['Visito a {mis} abuelas.', 'I visit my grandmothers.'],
      ],
    ],
    trials: [
      [
        ['Escribo a {mi} prima.', 'I write to my cousin.'],
        ['Escribo a {mis} primas.', 'I write to my cousins.'],
      ],
      [
        ['Llamo a {mi} tía.', 'I call my aunt.'],
        ['Llamo a {mis} tías.', 'I call my aunts.'],
      ],
      [
        ['Salgo con {mi} hermano.', 'I go out with my brother.'],
        ['Salgo con {mis} hermanos.', 'I go out with my brothers.'],
      ],
    ],
  },
  ibiza: {
    id: 'leisure',
    title: 'Free time',
    theme: 1,
    concept: 'gusta / gustan',
    transfer: 'la',
    rule: 'The thing you like controls the verb. Use gusta with one thing or an activity, and gustan with plural things. The rule also works with nos.',
    clue: 'Find what is liked. Is it one thing, an activity or several things?',
    help: 'Usa gusta con una cosa o una acción. Usa gustan con varias cosas.',
    lessons: [
      {
        mission: 'Choose a beach concert',
        listen: 'Which plan does your friend prefer?',
        model: [
          'Me {gustan} los conciertos, pero prefiero bailar en la playa.',
          'I like concerts, but I prefer dancing on the beach.',
        ],
        scene: [
          ['Me {gusta} bailar en la playa.', 'I like dancing on the beach.'],
          ['Me {gustan} los conciertos en el parque.', 'I like concerts in the park.'],
        ],
        task: [
          'Pick a festival pass for your friend.',
          'Live concerts · Park stage',
          'Dance workshop · Beach stage',
        ],
        build: ['Me {gustan} los conciertos.', 'I like concerts.'],
        check: ['Me {gusta} la canción.', 'I like the song.'],
        distractor: 'gustan',
      },
    ],
    checkpoints: [
      [
        [
          ['Me {gustan} las fiestas.', 'I like parties.'],
          ['Me {gusta} la fiesta.', 'I like the party.'],
        ],
        [
          ['Nos {gusta} la guitarra.', 'We like the guitar.'],
          ['Nos {gustan} las guitarras.', 'We like guitars.'],
        ],
        [
          ['Me {gusta} nadar.', 'I like swimming.'],
          ['Me {gustan} las canciones.', 'I like songs.'],
        ],
        [
          ['Nos {gustan} las películas.', 'We like films.'],
          ['Me {gusta} el cine.', 'I like cinema.'],
        ],
      ],
    ],
    reviews: [
      [
        ['Me {gusta} el deporte.', 'I like sport.'],
        ['Me {gustan} los deportes.', 'I like sports.'],
      ],
      [
        ['Nos {gusta} leer.', 'We like reading.'],
        ['Nos {gustan} los libros.', 'We like books.'],
      ],
    ],
    trials: [
      [
        ['Le {gusta} el juego.', 'She likes the game.'],
        ['Le {gustan} los juegos.', 'She likes games.'],
      ],
      [
        ['Te {gusta} el baile.', 'You like the dance.'],
        ['Te {gustan} los bailes.', 'You like dances.'],
      ],
      [
        ['Me {gusta} la foto.', 'I like the photo.'],
        ['Me {gustan} las fotos.', 'I like photos.'],
      ],
    ],
  },
  mexico: {
    id: 'health',
    title: 'Healthy living',
    theme: 0,
    concept: 'con / sin',
    transfer: 'rio',
    rule: 'Con means with. Sin means without. Listen for the word immediately before the ingredient.',
    clue: 'Is the customer asking for an ingredient or leaving it out?',
    help: 'Con incluye un ingrediente. Sin lo excluye.',
    lessons: [
      {
        mission: 'Pack a picnic basket',
        listen: 'Which drink belongs in the basket?',
        model: ['Quiero dos cafés {sin} leche.', 'I want two coffees without milk.'],
        scene: [
          ['Un té {sin} azúcar, por favor.', 'A tea without sugar, please.'],
          ['Un té {con} azúcar, por favor.', 'A tea with sugar, please.'],
        ],
        task: ['Update the order. Which tea goes in the basket?', 'Tea with sugar', 'Tea without sugar'],
        build: ['Quiero pan {con} tomate.', 'I want bread with tomato.'],
        check: ['Una ensalada {sin} queso.', 'A salad without cheese.'],
        distractor: 'con',
      },
    ],
    checkpoints: [
      [
        [
          ['Agua {con} gas.', 'Sparkling water.'],
          ['Agua {sin} gas.', 'Still water.'],
        ],
        [
          ['Dos zumos {sin} hielo.', 'Two juices without ice.'],
          ['Dos zumos {con} hielo.', 'Two juices with ice.'],
        ],
        [
          ['Quiero arroz {con} pollo.', 'I want rice with chicken.'],
          ['Quiero arroz {sin} pollo.', 'I want rice without chicken.'],
        ],
        [
          ['Una sopa {sin} sal.', 'A soup without salt.'],
          ['Una sopa {con} sal.', 'A soup with salt.'],
        ],
      ],
    ],
    reviews: [
      [
        ['Pan {con} mantequilla.', 'Bread with butter.'],
        ['Pan {sin} mantequilla.', 'Bread without butter.'],
      ],
      [
        ['Pasta {con} carne.', 'Pasta with meat.'],
        ['Pasta {sin} carne.', 'Pasta without meat.'],
      ],
    ],
    trials: [
      [
        ['Leche {con} chocolate.', 'Milk with chocolate.'],
        ['Leche {sin} chocolate.', 'Milk without chocolate.'],
      ],
      [
        ['Pescado {sin} salsa.', 'Fish without sauce.'],
        ['Pescado {con} salsa.', 'Fish with sauce.'],
      ],
      [
        ['Yogur {con} fruta.', 'Yoghurt with fruit.'],
        ['Yogur {sin} fruta.', 'Yoghurt without fruit.'],
      ],
    ],
  },
  paris: {
    id: 'travel',
    title: 'Travel',
    theme: 2,
    concept: 'a la / a las',
    transfer: 'tokyo',
    rule: 'For a time, use a la with una and a las with other hours. Add y media for half past.',
    clue: 'Is the hour one or a larger number?',
    help: 'Se dice a la una y a las dos, tres, cuatro…',
    lessons: [
      {
        mission: 'Follow a gate change',
        listen: 'What time is the new departure?',
        model: ['El vuelo sale {a las} cinco.', 'The flight leaves at five.'],
        scene: [
          ['Ahora salimos {a la} una.', 'We now leave at one.'],
          ['Ahora salimos {a las} tres.', 'We now leave at three.'],
        ],
        task: [
          'Choose the departure board entry.',
          '15:00 · Afternoon flight',
          '13:00 · Afternoon flight',
        ],
        build: ['El tren llega {a las} ocho.', 'The train arrives at eight.'],
        check: ['Salgo {a la} una y media.', 'I leave at half past one.'],
        distractor: 'a las',
      },
    ],
    checkpoints: [
      [
        [
          ['Llego {a la} una.', 'I arrive at one.'],
          ['Llego {a las} dos.', 'I arrive at two.'],
        ],
        [
          ['El avión sale {a las} seis.', 'The plane leaves at six.'],
          ['El avión sale {a la} una.', 'The plane leaves at one.'],
        ],
        [
          ['Volamos {a las} diez.', 'We fly at ten.'],
          ['Volamos {a la} una.', 'We fly at one.'],
        ],
        [
          ['La clase empieza {a la} una.', 'Class starts at one.'],
          ['La clase empieza {a las} nueve.', 'Class starts at nine.'],
        ],
      ],
    ],
    reviews: [
      [
        ['Ceno {a las} ocho.', 'I have dinner at eight.'],
        ['Como {a la} una.', 'I eat at one.'],
      ],
      [
        ['Vuelvo {a la} una.', 'I return at one.'],
        ['Vuelvo {a las} cuatro.', 'I return at four.'],
      ],
    ],
    trials: [
      [
        ['El autobús pasa {a las} dos.', 'The bus passes at two.'],
        ['El autobús pasa {a la} una.', 'The bus passes at one.'],
      ],
      [
        ['Aterrizo {a la} una.', 'I land at one.'],
        ['Aterrizo {a las} siete.', 'I land at seven.'],
      ],
      [
        ['La puerta abre {a las} doce.', 'The gate opens at twelve.'],
        ['La puerta abre {a la} una.', 'The gate opens at one.'],
      ],
    ],
  },
  tokyo: {
    id: 'school',
    title: 'School and work',
    theme: 0,
    concept: 'voy a / vamos a',
    transfer: 'paris',
    rule: 'To say what you are going to do, use voy a for I or vamos a for we, followed by the unchanged infinitive.',
    clue: 'Who is making the plan? Look at the English subject.',
    help: 'Yo voy a estudiar. Nosotros vamos a estudiar. Usa el infinitivo.',
    lessons: [
      {
        mission: 'Rebuild tomorrow’s timetable',
        listen: 'What is the first plan for tomorrow?',
        model: ['Mañana {voy a} estudiar.', 'Tomorrow I am going to study.'],
        scene: [
          ['Primero {vamos a} leer.', 'First we are going to read.'],
          ['Primero {vamos a} escribir.', 'First we are going to write.'],
        ],
        task: ['Choose the first slot in your timetable.', '09:00 · Writing', '09:00 · Reading'],
        build: ['Hoy {voy a} trabajar.', 'Today I am going to work.'],
        check: ['Mañana {vamos a} estudiar.', 'Tomorrow we are going to study.'],
        distractor: 'voy a',
      },
    ],
    checkpoints: [
      [
        [
          ['Hoy {voy a} leer.', 'Today I am going to read.'],
          ['Hoy {vamos a} leer.', 'Today we are going to read.'],
        ],
        [
          ['Luego {vamos a} cantar.', 'Later we are going to sing.'],
          ['Luego {voy a} cantar.', 'Later I am going to sing.'],
        ],
        [
          ['Hoy {voy a} aprender.', 'Today I am going to learn.'],
          ['Hoy {vamos a} aprender.', 'Today we are going to learn.'],
        ],
        [
          ['Mañana {vamos a} viajar.', 'Tomorrow we are going to travel.'],
          ['Mañana {voy a} viajar.', 'Tomorrow I am going to travel.'],
        ],
      ],
    ],
    reviews: [
      [
        ['Hoy {voy a} jugar.', 'Today I am going to play.'],
        ['Hoy {vamos a} jugar.', 'Today we are going to play.'],
      ],
      [
        ['Luego {voy a} comer.', 'Later I am going to eat.'],
        ['Luego {vamos a} comer.', 'Later we are going to eat.'],
      ],
    ],
    trials: [
      [
        ['Hoy {vamos a} correr.', 'Today we are going to run.'],
        ['Hoy {voy a} correr.', 'Today I am going to run.'],
      ],
      [
        ['Después {voy a} dibujar.', 'Afterwards I am going to draw.'],
        ['Después {vamos a} dibujar.', 'Afterwards we are going to draw.'],
      ],
      [
        ['Hoy {vamos a} hablar.', 'Today we are going to speak.'],
        ['Hoy {voy a} hablar.', 'Today I am going to speak.'],
      ],
    ],
  },
  rio: {
    id: 'festivals',
    title: 'Festivals',
    theme: 1,
    concept: 'preterite -é / -ó',
    transfer: 'ibiza',
    rule: 'For regular -ar verbs, use -é for I and -ó for he or she in the preterite. Keep the written accent.',
    clue: 'Who finished the action? Listen to the stressed final vowel.',
    help: 'Ayer yo bailé. Ayer ella bailó. Recuerda la tilde.',
    lessons: [
      {
        mission: 'Send a festival postcard',
        listen: 'Whose snapshot comes first?',
        model: ['Ayer {bailé} en la fiesta.', 'Yesterday I danced at the party.'],
        scene: [
          ['Primero {cantó} Ana.', 'Ana sang first.'],
          ['Primero {canté} yo.', 'I sang first.'],
        ],
        task: ['Which photo opens the festival diary?', 'Me on stage', 'Ana on stage'],
        build: ['Ana {bailó} en el hotel.', 'Ana danced at the hotel.'],
        check: ['Ayer {canté} en la plaza.', 'Yesterday I sang in the square.'],
        distractor: 'cantó',
      },
    ],
    checkpoints: [
      [
        [
          ['Yo {visité} el festival.', 'I visited the festival.'],
          ['Ella {visitó} el festival.', 'She visited the festival.'],
        ],
        [
          ['Ayer {compré} flores.', 'I bought flowers yesterday.'],
          ['Ayer {compró} flores.', 'He bought flowers yesterday.'],
        ],
        [
          ['Yo {bailé} anoche.', 'I danced last night.'],
          ['Ella {bailó} anoche.', 'She danced last night.'],
        ],
        [
          ['Ella {cantó} en la playa.', 'She sang on the beach.'],
          ['Yo {canté} en la playa.', 'I sang on the beach.'],
        ],
      ],
    ],
    reviews: [
      [
        ['Yo {canté} mucho.', 'I sang a lot.'],
        ['Él {cantó} mucho.', 'He sang a lot.'],
      ],
      [
        ['Yo {bailé} aquí.', 'I danced here.'],
        ['Él {bailó} aquí.', 'He danced here.'],
      ],
    ],
    trials: [
      [
        ['Yo {canté} en junio.', 'I sang in June.'],
        ['Ella {cantó} en junio.', 'She sang in June.'],
      ],
      [
        ['Él {bailó} el lunes.', 'He danced on Monday.'],
        ['Yo {bailé} el lunes.', 'I danced on Monday.'],
      ],
      [
        ['Yo {canté} en el cine.', 'I sang at the cinema.'],
        ['Ella {cantó} en el cine.', 'She sang at the cinema.'],
      ],
    ],
  },
  la: {
    id: 'celebrity',
    title: 'Celebrity culture',
    theme: 1,
    concept: 'adjective agreement',
    transfer: 'ny',
    rule: 'With adjectives like famoso, match the noun. Use -o for masculine, -a for feminine and add -s for plural.',
    clue: 'Check the noun and its article. Which ending agrees?',
    help: 'El actor famoso, la actriz famosa, los actores famosos, las actrices famosas.',
    lessons: [
      {
        mission: 'Repair a film poster',
        listen: 'Which caption matches the interview?',
        model: ['Es una actriz {famosa}.', 'She is a famous actress.'],
        scene: [
          ['El actor es {divertido}.', 'The actor is fun.'],
          ['La actriz es {divertida}.', 'The actress is fun.'],
        ],
        task: ['Which poster needs this caption?', 'Comedy · Leading actress', 'Comedy · Leading actor'],
        build: ['Son películas {divertidas}.', 'They are fun films.'],
        check: ['Un actor {famoso}.', 'A famous actor.'],
        distractor: 'famosa',
      },
    ],
    checkpoints: [
      [
        [
          ['Una película {nueva}.', 'A new film.'],
          ['Dos películas {nuevas}.', 'Two new films.'],
        ],
        [
          ['El director es {famoso}.', 'The director is famous.'],
          ['Los directores son {famosos}.', 'The directors are famous.'],
        ],
        [
          ['Las actrices son {famosas}.', 'The actresses are famous.'],
          ['Los actores son {famosos}.', 'The actors are famous.'],
        ],
        [
          ['Una artista {famosa}.', 'A famous female artist.'],
          ['Un artista {famoso}.', 'A famous male artist.'],
        ],
      ],
    ],
    reviews: [
      [
        ['Una cantante {famosa}.', 'A famous female singer.'],
        ['Un cantante {famoso}.', 'A famous male singer.'],
      ],
      [
        ['Una película {divertida}.', 'A fun film.'],
        ['Dos vídeos {divertidos}.', 'Two fun videos.'],
      ],
    ],
    trials: [
      [
        ['El músico es {famoso}.', 'The musician is famous.'],
        ['Las músicas son {famosas}.', 'The female musicians are famous.'],
      ],
      [
        ['Un grupo {famoso}.', 'A famous group.'],
        ['Dos bandas {famosas}.', 'Two famous bands.'],
      ],
      [
        ['La serie es {divertida}.', 'The series is fun.'],
        ['El programa es {divertido}.', 'The programme is fun.'],
      ],
    ],
  },
  ny: {
    id: 'technology',
    title: 'Technology',
    theme: 2,
    concept: 'más / menos / tan',
    transfer: 'london',
    rule: 'Compare with más … que for more and menos … que for less. Use tan … como for as … as.',
    clue: 'Is this more, less or equal? Look for que or como.',
    help: 'Más o menos van con que. Tan va con como.',
    lessons: [
      {
        mission: 'Recommend a digital guide',
        listen: 'Which description fits the new guide?',
        model: ['La guía es {más} útil que el mapa.', 'The guide is more useful than the map.'],
        scene: [
          ['Es {menos} cara que la otra.', 'It is less expensive than the other one.'],
          ['Es {más} cara que la otra.', 'It is more expensive than the other one.'],
        ],
        task: [
          'The old guide costs £5. Which price tag fits the new one?',
          '£7 · New guide',
          '£3 · New guide',
        ],
        build: ['Es {tan} útil como el libro.', 'It is as useful as the book.'],
        check: ['Es {menos} fácil que el mapa.', 'It is less easy than the map.'],
        distractor: 'más',
      },
    ],
    checkpoints: [
      [
        [
          ['Es {más} rápido que mi móvil.', 'It is faster than my phone.'],
          ['Es {menos} rápido que mi móvil.', 'It is less fast than my phone.'],
        ],
        [
          ['Es {tan} fácil como la guía.', 'It is as easy as the guide.'],
          ['Es {más} fácil que la guía.', 'It is easier than the guide.'],
        ],
        [
          ['Es {más} útil que antes.', 'It is more useful than before.'],
          ['Es {menos} útil que antes.', 'It is less useful than before.'],
        ],
        [
          ['El tren es {tan} rápido como el coche.', 'The train is as fast as the car.'],
          ['El tren es {más} rápido que el coche.', 'The train is faster than the car.'],
        ],
      ],
    ],
    reviews: [
      [
        ['Es {más} caro que el libro.', 'It is more expensive than the book.'],
        ['Es {menos} caro que el libro.', 'It is less expensive than the book.'],
      ],
      [
        ['Es {tan} grande como mi móvil.', 'It is as big as my phone.'],
        ['Es {más} grande que mi móvil.', 'It is bigger than my phone.'],
      ],
    ],
    trials: [
      [
        ['Es {menos} útil que la radio.', 'It is less useful than the radio.'],
        ['Es {más} útil que la radio.', 'It is more useful than the radio.'],
      ],
      [
        ['Es {tan} pequeño como mi reloj.', 'It is as small as my watch.'],
        ['Es {más} pequeño que mi reloj.', 'It is smaller than my watch.'],
      ],
      [
        ['Es {más} lento que internet.', 'It is slower than the internet.'],
        ['Es {menos} lento que internet.', 'It is less slow than the internet.'],
      ],
    ],
  },
  singapore: {
    id: 'environment',
    title: 'Home and environment',
    theme: 2,
    concept: 'hay / está',
    transfer: 'mexico',
    rule: 'Introduce something with hay (there is or there are). Locate a specific thing with está, or están for several.',
    clue: 'Is this a new thing or are you locating a particular one?',
    help: 'Hay una casa. La casa está aquí. Las casas están aquí.',
    lessons: [
      {
        mission: 'Find a route through the park',
        listen: 'Which landmark is beside the park?',
        model: ['{Hay} un parque cerca de casa.', 'There is a park near home.'],
        scene: [
          ['{Hay} un colegio al lado del parque.', 'There is a school beside the park.'],
          ['{Hay} un museo al lado del parque.', 'There is a museum beside the park.'],
        ],
        task: ['Place the right landmark beside the park.', 'Museum', 'School'],
        build: ['El árbol {está} cerca del río.', 'The tree is near the river.'],
        check: ['Aquí {hay} dos casas.', 'There are two houses here.'],
        distractor: 'está',
      },
    ],
    checkpoints: [
      [
        [
          ['{Hay} un río.', 'There is a river.'],
          ['El río {está} aquí.', 'The river is here.'],
        ],
        [
          ['{Hay} tres árboles.', 'There are three trees.'],
          ['Los árboles {están} cerca.', 'The trees are nearby.'],
        ],
        [
          ['El parque {está} detrás del colegio.', 'The park is behind the school.'],
          ['Aquí {hay} una tienda.', 'There is a shop here.'],
        ],
        [
          ['El mercado {está} enfrente del hotel.', 'The market is opposite the hotel.'],
          ['En el mercado {hay} fruta.', 'There is fruit in the market.'],
        ],
      ],
    ],
    reviews: [
      [
        ['{Hay} una plaza.', 'There is a square.'],
        ['La plaza {está} allí.', 'The square is there.'],
      ],
      [
        ['Aquí {hay} flores.', 'There are flowers here.'],
        ['Las flores {están} aquí.', 'The flowers are here.'],
      ],
    ],
    trials: [
      [
        ['{Hay} un puente.', 'There is a bridge.'],
        ['El puente {está} lejos.', 'The bridge is far away.'],
      ],
      [
        ['La estación {está} aquí.', 'The station is here.'],
        ['Aquí {hay} una estación.', 'There is a station here.'],
      ],
      [
        ['Allí {hay} un jardín.', 'There is a garden there.'],
        ['El jardín {está} allí.', 'The garden is there.'],
      ],
    ],
  },
}
