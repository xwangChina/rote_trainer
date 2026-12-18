import { test, expect, type Page } from '@playwright/test'
import { course } from '../src/course/spanish'
import { target, phrase } from '../src/course/schema'

function button(page: Page, name: string | RegExp) {
  return page.getByRole('button', { name, exact: typeof name === 'string' })
}

test('start with no stones, use support, finish a lesson and persist progress', async ({ page }) => {
  await page.goto('/')
  await expect(button(page, /, explore/)).toHaveCount(2)
  await button(page, 'Ibiza, explore').click()
  await button(page, 'Start lesson').click()
  await page.getByLabel('Explorer name').fill('Sol')
  await button(page, 'Begin adventure').click()
  await button(page, 'Listen').click()
  await expect(button(page, 'Stop')).toBeVisible()
  await button(page, 'Start challenges').click()
  await button(page, /Show transcript/).click()
  await button(page, /Ask Zorro/).click()
  await page.getByText('I like dancing on the beach.', { exact: true }).click()
  await button(page, 'Check answer').click()
  await button(page, 'Continue').click()
  await page.getByText('Live concerts · Park stage', { exact: true }).click()
  await button(page, 'Check answer').click()
  await button(page, 'Continue').click()
  for (const w of ['Me', 'gustan', 'los', 'conciertos.']) await button(page, w).click()
  await button(page, 'Check answer').click()
  await button(page, 'Continue').click()
  await page.getByText('gusta', { exact: true }).click()
  await button(page, 'Check answer').click()
  await button(page, 'Finish').click()
  await expect(page.getByText('3 / 4 independent')).toBeVisible()
  await expect(page.getByText('+2 stones')).toBeVisible()
  await button(page, 'Done').click()
  await page.reload()
  await expect(page.getByLabel('2 Spirit Stones, open satchel')).toBeVisible()
  await page.getByRole('link', { name: 'Passport' }).click()
  await expect(page.getByText(/Sol · Awakening/)).toBeVisible()
  await page.getByText('Free time').click()
  await expect(page.getByText('Next review', { exact: false })).toBeVisible()
  await page.clock.setFixedTime(new Date(Date.now() + 25 * 3600000))
  await page.reload()
  await button(page, 'Start review').first().click()
  await button(page, 'Start 3 questions').click()
  await expect(page.getByText('Delayed check · 1 / 3')).toBeVisible()
})

test('free Study route to two checkpoint passes and an optional permanent tree', async ({ page }) => {
  await page.goto('/#study')
  await expect(button(page, 'Lesson')).toHaveCount(9)
  for (const city of ['london', 'ibiza'] as const) {
    const t = course[city]
    await page
      .locator('article')
      .filter({ hasText: t.title })
      .getByRole('button', { name: 'Checkpoint' })
      .click()
    await button(page, 'Start 8 questions').click()
    for (let i = 0; i < 8; i++) {
      const pair = t.checkpoints[0][Math.floor(i / 2)]
      if (i < 2) {
        const prompt = await page.locator('.quote').innerText()
        await page.getByText(pair.find((l) => phrase(l) === prompt)![1], { exact: true }).click()
      } else if (i < 4) {
        await button(page, /Show transcript/).click()
        await page.locator('.choices button').first().click()
      } else {
        const english = await page.locator('.example strong').innerText()
        await page.getByLabel('Spanish answer').fill(target(pair.find((l) => l[1] === english)!))
      }
      await button(page, i === 7 ? 'Finish' : 'Continue').click()
    }
    await expect(page.getByText('6 / 8 independent')).toBeVisible()
    await button(page, 'Done').click()
  }
  await page.getByRole('link', { name: 'World', exact: true }).click()
  await expect(button(page, 'Tokyo, explore')).toBeVisible()
  await expect(button(page, 'Rio, explore')).toBeVisible()
  await page.getByRole('link', { name: 'Satchel', exact: true }).click()
  await button(page, '6 stones · View').click()
  await button(page, 'Spend 6 stones and unlock').click()
  await button(page, 'Several things').click()
  await expect(page.getByText('Me gustan las canciones.')).toBeVisible()
  await page.reload()
  await expect(page.getByLabel('8 Spirit Stones, open satchel')).toBeVisible()
  await button(page, 'Open').click()
  await expect(button(page, 'Several things')).toBeVisible()
})

test('mobile list, locked stop, free link, isolated profiles and no trial hints', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await page.goto('/')
  await button(page, 'List').click()
  await button(page, /Singapore/).click()
  await expect(page.getByText(/Unlock at Golden Core/)).toBeVisible()
  await button(page, 'Study for free').click()
  await button(page, 'Begin adventure').click()
  await expect(page.getByText('Find a route through the park')).toBeVisible()
  await button(page, 'Exit activity').click()
  await button(page, 'Explorer profile').click()
  await button(page, 'New profile').click()
  await expect(page.getByLabel('Explorer name')).toHaveValue('Explorer 2')
  await button(page, 'Save changes').click()
  await button(page, /Realm Awakening/).click()
  await button(page, 'Take trial').click()
  await button(page, 'Start 20 questions').click()
  await expect(button(page, /Ask |Show transcript/)).toHaveCount(0)
  await page.keyboard.press('Escape')
  await button(page, 'Leave activity').click()
  await expect(page.getByRole('dialog')).toHaveCount(0)
})

test('a speaking reflection stays separate, an unfinished tutorial can be reopened for free', async ({
  page,
}) => {
  await page.goto('/#study')
  const london = page.locator('article').first()
  await london.getByText('More practice').click()
  await london.getByText('Role-play').click()
  await button(page, 'Start challenges').click()
  for (let i = 0; i < 4; i++) {
    await button(page, 'Compare with model').click()
    await button(page, 'I said it').click()
    await button(page, i === 3 ? 'Finish' : 'Continue').click()
  }
  await expect(page.getByText('Speaking practice · Unscored')).toBeVisible()
  await button(page, 'Done').click()
  await london.getByText('Dictation').click()
  await button(page, 'Start 3 questions').click()
  for (let i = 0; i < 3; i++) {
    await page.getByLabel('Spanish answer').fill('practice')
    await button(page, 'Check answer').click()
    await button(page, i === 2 ? 'Finish' : 'Continue').click()
  }
  await button(page, 'Done').click()
  await page.getByLabel('4 Spirit Stones, open satchel').click()
  const tutorial = page.locator('article').filter({ hasText: 'Extended pet tutorial' })
  await tutorial.getByRole('button').click()
  await button(page, 'Spend 4 stones and start').click()
  await button(page, 'Exit activity').click()
  await page.reload()
  await tutorial.getByText('Open').click()
  await button(page, 'Start session').click()
  await button(page, 'Start challenges').click()
  await expect(page.getByText('Tell me you like one song. Which verb fits?')).toBeVisible()
})
