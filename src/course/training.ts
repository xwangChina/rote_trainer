import type { Checkpoint, Pair } from './schema'
import type { Place } from './world'

export type Pattern = { title: string; note: string; examples: Pair }
type Training = { patterns: Pattern[]; practice: Checkpoint }

// Braces mark the missing form. Each contrast gives both the model and a drill.
// The practice paper is separate from the scored, delayed and trial banks.
function pattern(title: string, note: string, ...examples: Pair): Pattern {
  return { title, note, examples }
}

export const training: Record<Place, Training> = {
  london: {
    patterns: [
      pattern(
        'Who belongs to the family?',
        'Use [mi] before a singular noun and [mis] before a plural noun. The choice is the same for male and female relatives. Use [a] in veo a when you see a specific person.',
        ['Veo a {mi} madre.', 'I see my mother.'],
        ['Veo a {mis} hermanas.', 'I see my sisters.'],
      ),
      pattern(
        'Hear the extra endings',
        'One person arrives with [llega]. Several arrive with [llegan]. Listen for the final [n] as well as the [s] in mis.',
        ['{Llega} mi hermana.', 'My sister arrives.'],
        ['{Llegan} mis hermanas.', 'My sisters arrive.'],
      ),
      pattern(
        'Use the same rule for things',
        'Look at the noun. [Comida] is singular. In [frutas favoritas] both words have plural endings. Choose [mi] or [mis] for “my” just as you would for people.',
        ['Busco {mi} comida.', 'I am looking for my food.'],
        ['Busco {mis} frutas favoritas.', 'I am looking for my favourite fruits.'],
      ),
    ],
    practice: [
      [
        ['Busco a {mi} primo.', 'I look for my cousin.'],
        ['Busco a {mis} primos.', 'I look for my cousins.'],
      ],
      [
        ['Llega {mi} abuelo.', 'My grandfather arrives.'],
        ['Llegan {mis} abuelos.', 'My grandparents arrive.'],
      ],
      [
        ['Veo a {mi} tío.', 'I see my uncle.'],
        ['Veo a {mis} tíos.', 'I see my uncles.'],
      ],
      [
        ['Compro {mi} fruta favorita.', 'I buy my favourite fruit.'],
        ['Veo {mis} frutas favoritas.', 'I see my favourite fruits.'],
      ],
    ],
  },
  ibiza: {
    patterns: [
      pattern(
        'One thing or several?',
        'Match [gusta] to a singular noun and [gustan] to a plural noun. The articles [el / la] and [los / las] are useful clues.',
        ['Me {gusta} el concierto.', 'I like the concert.'],
        ['Me {gustan} los conciertos en la playa.', 'I like concerts on the beach.'],
      ),
      pattern(
        'Change who likes it',
        'Start with [me] when you mean “I like” and [nos] when you mean “we like”. Count the things liked, even when several people like them.',
        ['Nos {gusta} la canción.', 'We like the song.'],
        ['Nos {gustan} las canciones.', 'We like songs.'],
      ),
      pattern(
        'An action counts as one',
        'Use [gusta] with an infinitive such as [bailar] or [nadar]. Listen for the final [n] when you switch to several things.',
        ['Nos {gusta} bailar.', 'We like dancing.'],
        ['Nos {gustan} los conciertos.', 'We like concerts.'],
      ),
    ],
    practice: [
      [
        ['Me {gusta} la guitarra.', 'I like the guitar.'],
        ['Me {gustan} las guitarras.', 'I like guitars.'],
      ],
      [
        ['Nos {gusta} la fiesta.', 'We like the party.'],
        ['Nos {gustan} las fiestas.', 'We like parties.'],
      ],
      [
        ['Nos {gusta} nadar.', 'We like swimming.'],
        ['Me {gustan} las canciones en la playa.', 'I like songs on the beach.'],
      ],
      [
        ['Nos {gusta} el cine.', 'We like cinema.'],
        ['Me {gustan} las películas.', 'I like films.'],
      ],
    ],
  },
  mexico: {
    patterns: [
      pattern(
        'Add or remove an ingredient',
        'Put [con] before something you want and [sin] before something to leave out. Listen for the short word before the ingredient.',
        ['Quiero té {con} leche.', 'I want tea with milk.'],
        ['Quiero té {sin} leche.', 'I want tea without milk.'],
      ),
      pattern(
        'Water and quantities',
        '[Con gas] means sparkling and [sin gas] means still. A number like [dos] changes the drink to plural but leaves con or sin alone.',
        ['Dos cafés {con} azúcar.', 'Two coffees with sugar.'],
        ['Dos cafés {sin} azúcar.', 'Two coffees without sugar.'],
      ),
    ],
    practice: [
      [
        ['Quiero agua {con} gas.', 'I want sparkling water.'],
        ['Quiero agua {sin} gas.', 'I want still water.'],
      ],
      [
        ['Un zumo {sin} hielo.', 'One juice without ice.'],
        ['Un zumo {con} hielo.', 'One juice with ice.'],
      ],
      [
        ['Arroz {sin} pollo.', 'Rice without chicken.'],
        ['Arroz {con} pollo.', 'Rice with chicken.'],
      ],
      [
        ['Quiero una sopa {con} sal.', 'I want a soup with salt.'],
        ['Quiero una sopa {sin} sal.', 'I want a soup without salt.'],
      ],
    ],
  },
  paris: {
    patterns: [
      pattern(
        'Pick the hour',
        'Use [a la] before una. Use [a las] for every other hour. [Y media] means half past and does not change the hour rule.',
        ['El tren sale {a la} una.', 'The train leaves at one.'],
        ['El tren sale {a las} cinco.', 'The train leaves at five.'],
      ),
      pattern(
        'Travel or timetable',
        'Listen for the number after [a la] or [a las]. Use the same rule when talking about a class.',
        ['La clase empieza {a las} ocho.', 'Class starts at eight.'],
        ['La clase empieza {a la} una y media.', 'Class starts at half past one.'],
      ),
    ],
    practice: [
      [
        ['Salgo {a las} dos.', 'I leave at two.'],
        ['Salgo {a la} una.', 'I leave at one.'],
      ],
      [
        ['El tren llega {a la} una.', 'The train arrives at one.'],
        ['El tren llega {a las} seis.', 'The train arrives at six.'],
      ],
      [
        ['El avión sale {a las} diez.', 'The plane leaves at ten.'],
        ['El avión llega {a la} una.', 'The plane arrives at one.'],
      ],
      [
        ['La clase empieza {a las} tres.', 'Class starts at three.'],
        ['Llego a clase {a la} una.', 'I arrive at class at one.'],
      ],
    ],
  },
  tokyo: {
    patterns: [
      pattern(
        'Who is making the plan?',
        'For [I] use [voy a]. For [we] use [vamos a]. Keep the short word a in the gap.',
        ['Mañana {voy a} leer.', 'Tomorrow I am going to read.'],
        ['Mañana {vamos a} leer.', 'Tomorrow we are going to read.'],
      ),
      pattern(
        'Keep the action unchanged',
        'After [voy a] and [vamos a] keep the infinitive, including its [ar], [er] or [ir] ending.',
        ['Hoy {vamos a} escribir.', 'Today we are going to write.'],
        ['Hoy {voy a} escribir.', 'Today I am going to write.'],
      ),
    ],
    practice: [
      [
        ['Hoy {voy a} cantar.', 'Today I am going to sing.'],
        ['Hoy {vamos a} cantar.', 'Today we are going to sing.'],
      ],
      [
        ['Luego {voy a} leer.', 'Later I am going to read.'],
        ['Luego {vamos a} leer.', 'Later we are going to read.'],
      ],
      [
        ['Mañana {voy a} aprender.', 'Tomorrow I am going to learn.'],
        ['Mañana {vamos a} aprender.', 'Tomorrow we are going to learn.'],
      ],
      [
        ['Hoy {vamos a} viajar.', 'Today we are going to travel.'],
        ['Hoy {voy a} viajar.', 'Today I am going to travel.'],
      ],
    ],
  },
  rio: {
    patterns: [
      pattern(
        'Who did it?',
        'For regular [ar] verbs in the past, remove ar and add [é] for I or [ó] for he or she. Stress the last vowel.',
        ['Yo {bailé} en la fiesta.', 'I danced at the party.'],
        ['Ella {bailó} en la fiesta.', 'She danced at the party.'],
      ),
      pattern(
        'Listen without a pronoun',
        '[Ayer] means yesterday. The accent in [compré] or [compró] can tell you who bought something even when yo or ella is missing.',
        ['{Compré} flores.', 'I bought flowers.'],
        ['{Compró} flores.', 'She bought flowers.'],
      ),
    ],
    practice: [
      [
        ['Yo {visité} la plaza.', 'I visited the square.'],
        ['Ella {visitó} la plaza.', 'She visited the square.'],
      ],
      [
        ['Anoche {compré} flores.', 'I bought flowers last night.'],
        ['Anoche {compró} flores.', 'He bought flowers last night.'],
      ],
      [
        ['Yo {bailé} en el hotel.', 'I danced at the hotel.'],
        ['Ella {bailó} en el hotel.', 'She danced at the hotel.'],
      ],
      [
        ['Ella {cantó} en la fiesta.', 'She sang at the party.'],
        ['Yo {canté} en la fiesta.', 'I sang at the party.'],
      ],
    ],
  },
  la: {
    patterns: [
      pattern(
        'Match the article',
        'Use the article to spot gender. [Un] or [el] takes famoso and [una] or [la] takes famosa. Artista can be either.',
        ['El actor es {famoso}.', 'The actor is famous.'],
        ['La actriz es {famosa}.', 'The actress is famous.'],
      ),
      pattern(
        'Make both words plural',
        'Add [s] to the adjective. Use [os] for masculine plural and [as] for feminine plural. Use [son] for are.',
        ['Las artistas son {famosas}.', 'The female artists are famous.'],
        ['Los artistas son {famosos}.', 'The male artists are famous.'],
      ),
      pattern(
        'Describe a new film',
        'A film is feminine. Choose [nueva] for one film and [nuevas] for several. Listen for the extra s in both [películas] and [nuevas].',
        ['La película es {nueva}.', 'The film is new.'],
        ['Las películas son {nuevas}.', 'The films are new.'],
      ),
    ],
    practice: [
      [
        ['Una película {divertida} en el cine.', 'One fun film at the cinema.'],
        ['Dos películas {divertidas} en el cine.', 'Two fun films at the cinema.'],
      ],
      [
        ['El actor es {famoso} en el cine.', 'The actor is famous in cinema.'],
        ['Los actores son {famosos} en el cine.', 'The actors are famous in cinema.'],
      ],
      [
        ['Las directoras son {famosas}.', 'The female directors are famous.'],
        ['Los directores de cine son {famosos}.', 'The film directors are famous.'],
      ],
      [
        ['La artista es {famosa}.', 'The female artist is famous.'],
        ['El artista es {famoso}.', 'The male artist is famous.'],
      ],
    ],
  },
  ny: {
    patterns: [
      pattern(
        'More or less?',
        'Choose [más] for more and [menos] for less. Follow the adjective with [que]. Keep the accent in más.',
        ['Es {más} fácil que el libro.', 'It is easier than the book.'],
        ['Es {menos} fácil que el libro.', 'It is less easy than the book.'],
      ),
      pattern(
        'Equal comparisons',
        'Join [tan] to [como] for an equal comparison. Look for que or como on the other side of the adjective.',
        ['Es {tan} útil como la guía.', 'It is as useful as the guide.'],
        ['Es {más} útil que la guía.', 'It is more useful than the guide.'],
      ),
    ],
    practice: [
      [
        ['Es {más} rápido que el tren.', 'It is faster than the train.'],
        ['Es {menos} rápido que el tren.', 'It is less fast than the train.'],
      ],
      [
        ['Es {tan} fácil como antes.', 'It is as easy as before.'],
        ['Es {más} fácil que antes.', 'It is easier than before.'],
      ],
      [
        ['Es {menos} útil que el mapa.', 'It is less useful than the map.'],
        ['Es {más} útil que el mapa.', 'It is more useful than the map.'],
      ],
      [
        ['El coche es {tan} rápido como el tren.', 'The car is as fast as the train.'],
        ['El coche es {más} rápido que el tren.', 'The car is faster than the train.'],
      ],
    ],
  },
  singapore: {
    patterns: [
      pattern(
        'Introduce or locate',
        'Use [hay] to introduce a place with un or una. Use [está] to locate one specific place with el or la.',
        ['Aquí {hay} un parque.', 'There is a park here.'],
        ['El parque {está} aquí.', 'The park is here.'],
      ),
      pattern(
        'One or several',
        'When you locate several things use [están]. To say there are several things, [hay] stays the same.',
        ['Los árboles {están} detrás del colegio.', 'The trees are behind the school.'],
        ['{Hay} árboles detrás del colegio.', 'There are trees behind the school.'],
      ),
    ],
    practice: [
      [
        ['Aquí {hay} un río.', 'There is a river here.'],
        ['El río {está} cerca.', 'The river is nearby.'],
      ],
      [
        ['Aquí {hay} tres árboles.', 'There are three trees here.'],
        ['Los árboles {están} aquí.', 'The trees are here.'],
      ],
      [
        ['El colegio {está} detrás del parque.', 'The school is behind the park.'],
        ['Aquí {hay} un mercado.', 'There is a market here.'],
      ],
      [
        ['La tienda {está} enfrente del hotel.', 'The shop is opposite the hotel.'],
        ['En la tienda {hay} fruta.', 'There is fruit in the shop.'],
      ],
    ],
  },
}
