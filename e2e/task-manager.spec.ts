import { expect, test } from '@playwright/test'

function uniqueEmail() {
  return `e2e-${Date.now()}-${Math.floor(Math.random() * 100000)}@example.com`
}

test('register, manage tasks through the full lifecycle, filter, and log out', async ({
  page,
}) => {
  const email = uniqueEmail()

  await page.goto('/')

  // Register a new account
  await page.getByText("Don't have an account? Register").click()
  await page.getByLabel('Email').fill(email)
  await page.getByLabel('Password').fill('password123')
  await page.getByRole('button', { name: 'Create account' }).click()

  await expect(page.getByText(email)).toBeVisible()
  await expect(page.getByText('No tasks here')).toBeVisible()

  // Create tasks
  const titleInput = page.getByPlaceholder('What needs to be done?')
  for (const title of ['Buy milk', 'Write report', 'Walk the dog']) {
    await titleInput.fill(title)
    await page.getByRole('button', { name: 'Add task' }).click()
    await expect(page.getByText(title)).toBeVisible()
  }

  await expect(page.getByRole('listitem')).toHaveCount(3)

  // Mark one task completed
  const dogRow = page.getByRole('listitem').filter({ hasText: 'Walk the dog' })
  await dogRow.getByRole('checkbox').check()
  await expect(dogRow.getByText('Walk the dog')).toHaveClass(/line-through/)

  // Filter: Active hides the completed task
  await page.getByRole('button', { name: 'Active' }).click()
  await expect(page.getByText('Walk the dog')).toHaveCount(0)
  await expect(page.getByRole('listitem')).toHaveCount(2)

  // Filter: Completed shows only the completed task
  await page.getByRole('button', { name: 'Completed' }).click()
  await expect(page.getByRole('listitem')).toHaveCount(1)
  await expect(page.getByText('Walk the dog')).toBeVisible()

  // Back to All, then delete a task
  await page.getByRole('button', { name: 'All' }).click()
  await expect(page.getByRole('listitem')).toHaveCount(3)

  const milkRow = page.getByRole('listitem').filter({ hasText: 'Buy milk' })
  await milkRow.getByRole('button', { name: /delete/i }).click()
  await expect(page.getByRole('listitem')).toHaveCount(2)
  await expect(page.getByText('Buy milk')).toHaveCount(0)

  // Log out returns to the auth screen
  await page.getByRole('button', { name: 'Log out' }).click()
  await expect(page.getByRole('button', { name: 'Log in' })).toBeVisible()

  // Log back in and confirm tasks persisted
  await page.getByLabel('Email').fill(email)
  await page.getByLabel('Password').fill('password123')
  await page.getByRole('button', { name: 'Log in' }).click()

  await expect(page.getByRole('listitem')).toHaveCount(2)
  await expect(page.getByText('Write report')).toBeVisible()
  await expect(page.getByText('Walk the dog')).toBeVisible()
})
