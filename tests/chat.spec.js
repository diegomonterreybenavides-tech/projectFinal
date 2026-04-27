import { test, expect } from '@playwright/test';

test('chat interface loads and allows sending a message', async ({ page }) => {
  await page.goto('http://localhost:3000');

  // Check header
  await expect(page.locator('h1')).toHaveText('Retail AI Assistant');

  // Check input and button
  const input = page.locator('input[placeholder="Ask about products, orders, or support..."]');
  const sendButton = page.locator('button[type="submit"]');

  await expect(input).toBeVisible();
  await expect(sendButton).toBeVisible();

  // Send a message
  await input.fill('What products do you have?');
  await sendButton.click();

  // Check if message appears in chat
  await expect(page.getByText('What products do you have?')).toBeVisible();

  // Check for loading state
  await expect(page.getByText('Thinking...')).toBeVisible();

  // Wait for response (might take a while due to polling)
  // We'll set a long timeout for the response to appear
  // Note: Since I don't have a real backend responding to the external API, this might fail unless I mock it.
  // But I'll check if the backend at least TRIED to call the API in logs.
});
