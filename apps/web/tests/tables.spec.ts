import { expect, test } from 'playwright/test';

test('tables page groups the table pages like the tftips hub', async ({ page }) => {
  await page.goto('/en/tables');

  for (const heading of ['System', 'Traits', 'Augments', 'Items', 'Champions', 'Encounters']) {
    await expect(page.getByRole('heading', { name: heading, exact: false })).toBeVisible();
  }
  await expect(page.getByRole('link', { name: 'Warpath', exact: true })).toHaveAttribute('href', '/en/tables/warpath');
});

test('shop odds and the champion pool live in their own table pages, not on the index', async ({ page }) => {
  await page.goto('/en/tables');
  await expect(page.getByText('Shop appearance odds by level')).toHaveCount(0);

  await page.goto('/en/tables/shop-odds');
  await expect(page.getByRole('heading', { name: 'Shop Odds' })).toBeVisible();
  await expect(page.getByRole('row', { name: /^7/ })).toContainText('43%');

  await page.goto('/en/tables/tier-bag');
  await expect(page.getByRole('heading', { name: 'Champion Pool' })).toBeVisible();
  await expect(page.getByText('Pool / Type')).toBeVisible();
});

test('gold income has its own page with the income tables', async ({ page }) => {
  await page.goto('/en/tables');
  await page.getByRole('link', { name: 'Gold income', exact: true }).click();

  await expect(page).toHaveURL(/\/en\/tables\/gold-income$/);
  await expect(page.getByRole('heading', { name: 'Gold income' })).toBeVisible();
  await expect(page.getByText('Base per round')).toBeVisible();
  await expect(page.getByText('Interest (per 10 held, max 5)')).toBeVisible();
});

test('loot assets are served locally, not hotlinked from tftips', async ({ page }) => {
  await page.goto('/en/tables/warpath');

  const remote = await page.evaluate(() =>
    [...document.querySelectorAll('img')]
      .map((img) => img.getAttribute('src') ?? '')
      .filter((src) => src.startsWith('http'))
  );
  expect(remote).toEqual([]);
  expect(await page.locator('img[src^="/tft/tables/"]').count()).toBeGreaterThan(0);
});

test('every loot table page renders without a broken image', async ({ page }) => {
  for (const slug of ['orb', 'loot-distribution', 'prismatic-tours', 'thiefs-gloves', 'shop-odds']) {
    await page.goto(`/en/tables/${slug}`);
    const broken = await page.evaluate(() =>
      [...document.querySelectorAll('img')]
        .filter((img) => img.complete && img.naturalWidth === 0)
        .map((img) => img.getAttribute('src'))
    );
    expect(broken, `broken images on /tables/${slug}`).toEqual([]);
  }
});

test('loot table page renders the weighted outcomes', async ({ page }) => {
  await page.goto('/en/tables/magic-roll');

  await expect(page.getByText('36%').first()).toBeVisible();
  await expect(page.getByText('2-star 1 Cost').first()).toBeVisible();
  await expect(page.getByText('25%').first()).toBeVisible();
});

test('card lists render with their reward art', async ({ page }) => {
  await page.goto('/en/tables/prismatic-tours');

  await expect(page.getByRole('heading', { name: 'Heartsteel' })).toBeVisible();
  await expect(page.getByText('Heartsteel Prismatic Tour').first()).toBeVisible();
  await expect(page.getByText('Ezreal').first()).toBeVisible();
});

test('loot table page has no horizontal overflow on mobile', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });

  for (const route of ['/vi/tables/warpath', '/en/tables/thiefs-gloves']) {
    await page.goto(route);
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth > document.documentElement.clientWidth
    );
    expect(overflow, `horizontal overflow on ${route}`).toBe(false);
  }
});
