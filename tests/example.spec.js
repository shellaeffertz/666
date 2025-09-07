// @ts-check
import { test, expect, chromium } from '@playwright/test';

test(`test outlook`, async () => {
  const browser = await chromium.launch();
  const context = await browser.newContext();

  const page1 = await context.newPage();

  await page1.goto("https://www.google.com");

  const page2 = await context.newPage();

  await page2.goto("https://www.youtube.com");

  await page1.goto("https://www.playwright.dev");

  await page1.waitForTimeout(2000);
});