import { test, expect, type Page } from '@playwright/test'
import { phrase, target } from '../src/course/schema'
import { training } from '../src/course/training'
import { stops } from '../src/course/world'

function button(page: Page, name: string) {
  return page.getByRole('button', { name, exact: true })
}

test('Paris clock hands match the time in the word list, card and drill with motion disabled', async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto('/#vocabulary/paris')
  await button(page, 'a la una y media').click()
  for (const selector of ['.word-face', '.word-list [aria-current]', '.recall-visual']) {
    if (selector === '.recall-visual') await button(page, 'Practise words').click()
    const hands = page.locator(selector + ' .clock-face path')
    await expect(hands).toHaveCount(2)
    expect(
      await hands.evaluateAll((paths) => paths.map((path) => (path as SVGPathElement).style.transform)),
    ).toEqual(['rotate(45deg)', 'rotate(180deg)'])
    await expect(hands.first()).toHaveCSS('transform-origin', '60px 60px')
    await expect(hands.first()).toHaveCSS('animation-name', 'none')
  }
})

test('every Study topic and locked map stop has free training, with recall saved by city and learner', async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await page.goto('/#study')
  for (const city of stops)
    await expect(page.locator('.ground-link[href="#vocabulary/' + city + '"]')).toHaveCount(1)
  await page.getByRole('link', { name: 'World', exact: true }).click()
  await button(page, 'List').click()
  await page.getByRole('button', { name: /Singapore/ }).click()
  await page.locator('.ground-link').click()
  await expect(page.locator('h1')).toHaveText('Singapore')
  const select = page.getByLabel('Training city')
  await select.selectOption('london')
  await expect(page.locator('h1')).toHaveText('London')
  const search = page.getByLabel('Search this word list')
  await search.fill('tio')
  await button(page, 'el tío the uncle').click()
  await expect(page.locator('.word-face h2')).toHaveText('el tío')
  await button(page, 'Slow').click()
  await expect(button(page, 'Stop')).toBeVisible()
  await button(page, 'Previous word').click()
  await expect(page.locator('.word-face .word-art i')).toHaveCount(2)
  await button(page, 'el primo').click()
  await expect(page.locator('.word-face .word-art i')).toHaveCount(1)
  await button(page, 'Practise words').click()
  await button(page, 'el primo').click()
  await button(page, 'Check answer').click()
  await expect(page.locator('.feedback .focus-form')).toHaveText('el primo')
  await button(page, 'Continue').click()
  await button(page, 'Show Spanish text').click()
  await expect(page.locator('.practice-card .example p')).toHaveText('los primos.')
  await button(page, 'the cousins').click()
  await button(page, 'Check answer').click()
  await page.reload()
  const count = page.locator('.training-tabs a').first()
  await expect(count).toContainText('2 / 36')
  await expect(page.locator('.word-face h2')).toHaveText('el tío')
  await select.selectOption('ibiza')
  await expect(count).toContainText('0 / 26')
  await select.selectOption('london')
  await expect(count).toContainText('2 / 36')
  await button(page, 'Explorer profile').click()
  await button(page, 'New profile').click()
  await button(page, 'Save changes').click()
  await expect(count).toContainText('0 / 36')
})

test('grammar highlights models, hides missing forms and repeats the missed contrast', async ({
  page,
}) => {
  await page.goto('/#vocabulary/ibiza/grammar')
  const examples = training.ibiza.patterns.flatMap((p) => p.examples)
  await expect(page.locator('.pattern-examples .focus-form')).toHaveCount(examples.length)
  await button(page, 'Practise grammar').click()
  const prompt = page.locator('.practice-card .example')
  let missed = ''
  for (let i = 0; i < examples.length; i++) {
    await expect(prompt.locator('.form-gap')).toBeVisible()
    await expect(prompt.locator('.focus-form')).toHaveCount(0)
    const english = await prompt.locator('p').innerText()
    const answer = target(examples.find((l) => l[1] === english)!)
    if (!i) missed = english
    await button(page, i ? answer : answer === 'gusta' ? 'gustan' : 'gusta').click()
    await button(page, 'Check answer').click()
    await expect(page.locator('.feedback .focus-form')).toHaveText(answer)
    await expect(page.locator('.feedback .focus-word').first()).toBeVisible()
    await button(page, i === examples.length - 1 ? 'See results' : 'Continue').click()
  }
  await expect(page.locator('.practice-card .missed')).toHaveCount(1)
  await button(page, 'Try again').click()
  await expect(prompt.locator('p')).toHaveText(missed)
  await expect(page.locator('.practice-card')).toContainText('1 / 1')
})

test('practice prepares all four skills without awarding independent evidence or unlocking cities', async ({
  page,
}) => {
  await page.goto('/')
  await page.getByRole('link', { name: 'Vocabulary', exact: true }).click()
  await page.getByRole('link', { name: /Practice test/ }).click()
  await expect(page.locator('.checkpoint-goal')).toContainText('Unlock Mexico City and Paris')
  await button(page, 'Start practice test').click()
  const exercise = page.locator('.practice-card')
  for (let i = 0; i < 8; i++) {
    const pair = training.london.practice[Math.floor(i / 2)]
    if (i < 4) {
      if (i >= 2) await button(page, 'Show Spanish text').click()
      const text = await exercise.locator(i < 2 ? '.example .quote' : '.example p').innerText()
      await button(page, pair.find((l) => phrase(l) === text)![1]).click()
    } else {
      const english = await exercise.locator('.example p').innerText()
      await page.getByLabel('Spanish answer').fill(target(pair.find((l) => l[1] === english)!))
    }
    await button(page, 'Check answer').click()
    await expect(exercise.locator('.feedback h3')).toHaveText('¡Correcto!')
    await button(page, i === 7 ? 'See results' : 'Continue').click()
  }
  await expect(exercise.locator('h2')).toHaveText('8 / 8 correct')
  await expect(exercise).toContainText('2 of 2 listening questions')
  await page.reload()
  await expect(page.locator('.training-paper')).toContainText('Last practice · 8/8')
  await expect(page.locator('.paper-skills strong')).toHaveText(['2 / 2', '2 / 2', '2 / 2', '2 / 2'])
  const profile = await page.evaluate(
    () => JSON.parse(localStorage.getItem('la-ruta:pilot:v1')!).profiles[0],
  )
  expect(profile).toMatchObject({ attempts: [], results: [], wallet: [], awards: [] })
  await button(page, 'Topic checkpoint').click()
  await button(page, 'Start 8 questions').click()
  await expect(page.locator('dialog h2 .focus-word')).toHaveText('translation')
  await expect(page.locator('dialog .quote .focus-form')).toHaveText(/^mis?$/)
  await expect(page.locator('dialog .quote .focus-word')).toHaveText(/^primos?$/)
})
