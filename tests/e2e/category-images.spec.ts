import { expect, test } from '@playwright/test';

const names = ['Analog', 'Automatic', 'Chronograph', 'Sports', 'A+ Replica', 'Ladies', 'Couple'];
const paths = ['analog', 'automatic', 'chronograph', 'sports', 'replica', 'ladies', 'couple'];
const categories = names.map((label, index) => ({
  label, to: `/collections/${paths[index]}`,
  img: `https://category-images.test/${paths[index]}.svg`, enabled: true,
}));

for (const width of [390, 1440]) {
  test(`keeps saved category images through refresh at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    const errors: string[] = [];
    page.on('pageerror', error => errors.push(error.message));
    let respond: (() => void) | undefined;
    let nextRequest = new Promise<void>(resolve => { respond = resolve; });
    let failConfig = false;
    await page.route('**/rest/v1/**', async route => {
      const url = new URL(route.request().url());
      if (url.pathname.endsWith('/site_config') && url.searchParams.get('key') === 'eq.categories') {
        await nextRequest;
        await route.fulfill({ status: failConfig ? 503 : 200, json: failConfig ? { message: 'Unavailable' } : { value: categories } });
      } else {
        await route.fulfill({ json: [] });
      }
    });
    await page.route('**/*', async route => {
      if (route.request().resourceType() !== 'image') return route.fallback();
      await route.fulfill({ contentType: 'image/svg+xml', body: '<svg xmlns="http://www.w3.org/2000/svg" width="32" height="32"><rect width="32" height="32" fill="tan"/></svg>' });
    });

    await page.goto('/');
    const strip = page.getByRole('region', { name: 'Browse by category' });
    await expect(strip.getByRole('status')).toHaveText('Loading categories…');
    await expect(strip.getByRole('link', { name: 'Analog', exact: true })).toHaveCount(0);
    await expect(strip.locator('img')).toHaveCount(1);
    respond?.();

    const links = strip.getByRole('link').filter({ has: page.locator('img') });
    await expect(links).toHaveText([...names, 'Boxes']);
    for (const category of categories) {
      const link = strip.getByRole('link', { name: category.label, exact: true });
      await expect(link).toHaveAttribute('href', category.to);
      await link.scrollIntoViewIfNeeded();
      const img = link.locator('img');
      await expect(img).toHaveAttribute('src', category.img);
      await expect.poll(() => img.evaluate((node: HTMLImageElement) => node.naturalWidth)).toBeGreaterThan(0);
    }
    const boxes = strip.getByRole('link', { name: 'Boxes', exact: true });
    await expect(boxes.locator('img')).toHaveAttribute('src', /product-images\/1798642135052-sn1uhesx8h\.jpg$/);
    await boxes.scrollIntoViewIfNeeded();
    await expect.poll(() => boxes.locator('img').evaluate((node: HTMLImageElement) => node.naturalWidth)).toBeGreaterThan(0);

    nextRequest = new Promise<void>(resolve => { respond = resolve; });
    failConfig = true;
    await page.reload();
    await expect(links).toHaveText([...names, 'Boxes']);
    await expect(links.first().locator('img')).toHaveAttribute('src', categories[0].img);
    respond?.();
    const overflows = await strip.evaluate(node => node.scrollWidth > node.clientWidth);
    expect(overflows).toBe(false);

    for (const category of [...categories, { label: 'Boxes', to: '/collections/boxes' }]) {
      await strip.getByRole('link', { name: category.label, exact: true }).click();
      await expect(page).toHaveURL(new RegExp(`${category.to}$`));
      await expect(page.getByRole('heading', { level: 1 }).filter({ hasText: category.label })).toBeVisible();
      await page.goBack();
      await expect(links).toHaveText([...names, 'Boxes']);
    }

    await page.route(categories[0].img, route => route.fulfill({ status: 404, body: '' }));
    await page.reload();
    const failedImage = strip.getByRole('link', { name: 'Analog', exact: true }).locator('img');
    await failedImage.locator('..').scrollIntoViewIfNeeded();
    await expect(failedImage).toHaveJSProperty('hidden', true);
    await expect(failedImage).toHaveAttribute('src', categories[0].img);
    expect(errors).toEqual([]);
  });
}
