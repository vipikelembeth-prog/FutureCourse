import { test, expect } from '@playwright/test'

// Logs in as admin once, then checks the API Monitor page really shows data.
test.describe('Admin API Monitor', () => {
  test('monitor page shows stats after login', async ({ page }) => {
    await page.goto('/login')
    await page.fill('input[type="email"]', 'admin@beo.in')
    await page.fill('input[type="password"]', 'Admin@123')
    await page.click('button[type="submit"]')
    await expect(page).toHaveURL(/\/admin/, { timeout: 15000 })

    await page.goto('/admin/monitor')
    await expect(page.locator('h1')).toHaveText('API Monitor')
    // Stat cards render (Total Requests, Avg Response, ...)
    await expect(page.getByText('Total Requests')).toBeVisible({ timeout: 15000 })
    await expect(page.getByText('Endpoint Breakdown')).toBeVisible()
  })
})
