import { test, expect } from '@playwright/test'

test.describe('Login', () => {
  test('login page loads', async ({ page }) => {
    await page.goto('/login')
    await expect(page.locator('h1')).toHaveText('Welcome back')
    await expect(page.locator('input[type="email"]')).toBeVisible()
    await expect(page.locator('input[type="password"]')).toBeVisible()
  })

  test('wrong password shows an error message', async ({ page }) => {
    await page.goto('/login')
    await page.fill('input[type="email"]', 'admin@beo.in')
    await page.fill('input[type="password"]', 'WrongPassword!')
    await page.click('button[type="submit"]')
    // The red status message box appears with some error text
    await expect(page.locator('.text-red-400')).toBeVisible()
  })

  test('admin can log in and reach the admin dashboard', async ({ page }) => {
    await page.goto('/login')
    await page.fill('input[type="email"]', 'admin@beo.in')
    await page.fill('input[type="password"]', 'Admin@123')
    await page.click('button[type="submit"]')
    await expect(page).toHaveURL(/\/admin/, { timeout: 15000 })
    // Sidebar shows the logged-in user
    await expect(page.getByText('BEO Admin')).toBeVisible()
  })
})
