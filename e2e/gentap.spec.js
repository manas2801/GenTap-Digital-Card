import { test, expect } from '@playwright/test'

test.describe('GenTap Application', () => {
  test('opens the GenTap application', async ({ page }) => {
    await page.goto('/')
    await expect(page.locator('.page-shell')).toBeVisible()
  })

  test('loads without a browser page error', async ({ page }) => {
    const pageErrors = []

    page.on('pageerror', error => {
      pageErrors.push(error.message)
    })

    await page.goto('/')
    await expect(page.locator('.page-shell')).toBeVisible()

    expect(pageErrors).toEqual([])
  })

  test('displays correctly on a mobile screen', async ({ page }) => {
    await page.setViewportSize({
      width: 390,
      height: 844,
    })

    await page.goto('/')
    await expect(page.locator('.page-shell')).toBeVisible()
  })
})