import { expect, test } from '@playwright/test'
import { course } from '../src/course/spanish'
import { phrase } from '../src/course/schema'
import index from '../src/course/clips.json' with { type: 'json' }

const { clips } = index

test('recorded Spanish takes precedence over a local voice at both speeds', async ({ page }) => {
  const text = phrase(course.ibiza.lessons[0].model)
  const [start, middle, end] = (clips as Record<string, number[]>)[text]
  const ranges: string[] = []
  page.on('request', (req) => {
    if (req.url().includes('/spanish.pack')) ranges.push(req.headers().range)
  })
  await page.addInitScript(() => {
    Object.defineProperty(window, 'speechSynthesis', {
      value: {
        getVoices: () => [{ lang: 'es-ES', localService: true }],
        cancel() {},
        speak() {
          document.body.dataset.fallback = 'true'
        },
      },
    })
    const play = HTMLMediaElement.prototype.play
    HTMLMediaElement.prototype.play = async function () {
      await play.call(this)
      document.body.dataset.played = (document.body.dataset.played ?? '') + this.playbackRate
    }
  })
  await page.goto('/')
  const click = (name: string) => page.getByRole('button', { name, exact: true }).click()
  await click('Ibiza, explore')
  await click('Start lesson')
  await click('Begin adventure')
  await click('Listen')
  await expect(page.locator('body')).toHaveAttribute('data-played', '1')
  await click('Slow')
  await expect(page.locator('body')).toHaveAttribute('data-played', '11')
  await click('Stop')
  await click('Listen')
  await expect(page.locator('body')).toHaveAttribute('data-played', '111')
  await expect(page.locator('body')).not.toHaveAttribute('data-fallback', 'true')
  expect(ranges).toEqual(['bytes=' + start + '-' + (middle - 1), 'bytes=' + middle + '-' + (end - 1)])
})

test('every take decodes and slow takes are longer', async ({ page }) => {
  await page.goto('/')
  const failures = await page.evaluate(async (index) => {
    const pack = await (await fetch('/spanish.pack')).arrayBuffer()
    const context = new AudioContext()
    const errors = []
    for (const [text, [from, middle, to]] of Object.entries(index)) {
      const normal = await context.decodeAudioData(pack.slice(from, middle))
      const slow = await context.decodeAudioData(pack.slice(middle, to))
      if (normal.duration < 0.3 || slow.duration < normal.duration * 1.1) errors.push(text)
    }
    await context.close()
    return errors
  }, clips)
  expect(failures).toEqual([])
})
