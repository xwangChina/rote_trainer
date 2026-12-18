import type { Place } from './course/world'
import type { Line } from './course/schema'

// The bold text is presentation only. The original course strings remain
// available to speech, search, marking and the family ID generator.
const cues: Record<Place, string> = {
  london:
    'mi|mis|more than one|one person|noun|family word|several|plural|singular|relatives|welcome sign|primos?|hermanas?|tíos?|abuelos?|padres?|madre|comida|frutas favoritas|llegan?|cousins?|uncles?|sisters?|grandparents|food|favourite fruits',
  ibiza:
    'gusta|gustan|nos|plural|singular|one thing|several things|an activity|una cosa|varias cosas|una acción|festival pass|plan|las películas|las guitarras|las canciones|las fiestas|los conciertos|la guitarra|la canción|la fiesta|el cine|nadar|bailar|swimming|songs|films|dancing|concerts|cinema|parties|guitars?',
  mexico:
    'con|sin|with|without|ingredient|leave it out|leaving it out|incluye|excluye|drink|tea|basket|hielo|gas|pollo|azúcar|sal|leche|tomate|queso|sparkling|still',
  paris:
    'a la|a las|una|dos|tres|cuatro|cinco|seis|ocho|nueve|diez|y media|half past|one|hours?|departure|what time|at (?:two|three|four|five|six|eight|nine|ten)',
  tokyo:
    'voy a|vamos a|we|I|infinitive|infinitivo|subject|first plan|first slot|tomorrow|mañana|hoy|luego',
  rio: '-ar|-é|-ó|I|he|she|yo|ella|él|preterite|accent|stressed final vowel|tilde|bailé|bailó|canté|cantó|who|snapshot|photo',
  la: 'famoso|famosa|famosos|famosas|noun|article|masculine|feminine|plural|ending|-o|-a|-s|el actor|la actriz|los actores|las actrices|caption|poster|películas?|artistas?|directores?',
  ny: 'más|menos|tan|que|como|more|less|as … as|equal|fits|price tag|new guide|faster|easier',
  singapore:
    'hay|está|están|there is|there are|specific thing|several|particular one|new thing|landmark|un parque|un río|los árboles|el mercado|una tienda|el parque|tres árboles|las casas',
}
const instruction =
  'translation|missing Spanish|hear|reply|sentence|exactly|Spanish|one song|several songs|the speaker|one thing|several things|accent|6/8|7/8|independently'
const matchers = Object.fromEntries(
  Object.entries(cues).map(([city, words]) => [
    city,
    new RegExp('(?<![\\p{L}\\p{N}])(' + words + '|' + instruction + ')(?![\\p{L}\\p{N}])', 'giu'),
  ]),
) as Record<Place, RegExp>

export function Focus({ text, city }: { text: string; city: Place }) {
  const parts = text.includes('[') ? text.split(/\[([^\]]+)\]/) : text.split(matchers[city])
  return (
    <>
      {parts.map((word, i) =>
        i % 2 ? (
          <mark key={i} className="focus-word">
            {word}
          </mark>
        ) : (
          word
        ),
      )}
    </>
  )
}

export function SpanishLine({
  line,
  blank = false,
  city,
  plain = false,
}: {
  line: Line
  blank?: boolean
  city: Place
  plain?: boolean
}) {
  const [before, form, after] = line[0].split(/[{}]/)
  const context = (s: string) => (plain ? s : <Focus text={s} city={city} />)
  return (
    <span lang="es">
      {context(before)}
      {blank ? (
        <span className="form-gap" aria-label="missing word">
          _____
        </span>
      ) : plain ? (
        form
      ) : (
        <strong className="focus-form">{form}</strong>
      )}
      {context(after)}
    </span>
  )
}
