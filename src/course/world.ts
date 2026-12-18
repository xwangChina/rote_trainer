// Map coordinates are percentages of atlas.webp, independent of the curriculum.
export const places = {
  london: { city: 'London', venue: 'la estación', en: 'the station', x: 33.6, y: 54, artY: 41, rank: 0 },
  ibiza: { city: 'Ibiza', venue: 'la playa', en: 'the beach', x: 62.5, y: 58, artY: 46, rank: 0 },
  mexico: {
    city: 'Mexico City',
    venue: 'el mercado',
    en: 'the market',
    x: 35.6,
    y: 86,
    artY: 75,
    rank: 1,
  },
  paris: { city: 'Paris', venue: 'el aeropuerto', en: 'the airport', x: 50, y: 24, artY: 17, rank: 1 },
  tokyo: { city: 'Tokyo', venue: 'el colegio', en: 'the school', x: 82, y: 28.5, artY: 21, rank: 2 },
  rio: { city: 'Rio', venue: 'el hotel', en: 'the hotel', x: 68, y: 90, artY: 78, rank: 2 },
  la: { city: 'Los Angeles', venue: 'el cine', en: 'the cinema', x: 10, y: 58, artY: 50, rank: 3 },
  ny: { city: 'New York', venue: 'el museo', en: 'the museum', x: 20, y: 28, artY: 20, rank: 3 },
  singapore: {
    city: 'Singapore',
    venue: 'el parque',
    en: 'the park',
    x: 88,
    y: 57.5,
    artY: 50,
    rank: 3,
  },
} as const
export type Place = keyof typeof places
export const stops = Object.keys(places) as Place[]

export const routes: [Place, Place, string][] = [
  ['london', 'ibiza', 'M340 300 Q426 402 623 322'],
  ['london', 'paris', 'M299 210 Q309 126 486 135'],
  ['ibiza', 'paris', 'M658 210 Q694 120 506 133'],
  ['london', 'mexico', 'M330 293 Q247 322 298 403'],
  ['ibiza', 'mexico', 'M616 321 Q492 308 474 421'],
  ['mexico', 'paris', 'M413 441 C553 432 414 199 500 135'],
  ['mexico', 'rio', 'M360 483 Q506 555 691 502'],
  ['paris', 'tokyo', 'M552 94 Q683 12 798 117'],
  ['tokyo', 'rio', 'M821 156 C655 221 892 345 738 437'],
  ['london', 'singapore', 'M367 290 C527 180 632 405 878 320'],
  ['ibiza', 'la', 'M621 325 C550 553 199 271 106 329'],
  ['ny', 'tokyo', 'M215 145 C370 -9 625 0 818 160'],
  ['ny', 'la', 'M199 159 Q107 156 94 259'],
  ['singapore', 'tokyo', 'M880 318 Q960 163 816 156'],
  ['rio', 'singapore', 'M734 460 Q871 446 887 317'],
]

export const realms = [
  ['Awakening', '入门', 'Begin your adventure in London or Ibiza.'],
  ['Qi Gathering', '炼气', 'Score 6/8 in one topic checkpoint.'],
  ['Foundation', '筑基', 'Score 6/8 in two different topics.'],
  ['Golden Core', '金丹', 'Score 7/8 in four topics covering two themes.'],
  ['Nascent Soul', '元婴', 'Score 7/8 in six topics across all themes and pass three delayed checks.'],
  [
    'Spirit Transformation',
    '化神',
    'Score 7/8 in all nine topics, pass a delayed check in each and score 85% on the mixed test.',
  ],
]
export const themes = [
  'People and lifestyle',
  'Popular culture',
  'Communication and the world around us',
]
export const pets = [
  {
    name: 'Zorro',
    type: 'Fox',
    style: 'Grammar and diagnosis',
    tip: 'Look for the word that controls the form.',
  },
  {
    name: 'Búho',
    type: 'Owl',
    style: 'Memory and connections',
    tip: 'Think back to the model. What stayed the same?',
  },
  {
    name: 'Lince',
    type: 'Lynx',
    style: 'Speech and listening',
    tip: 'Say both forms slowly. Listen to the ending.',
  },
]
