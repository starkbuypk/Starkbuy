import { describe, expect, it } from 'vitest';
import { BOXES_CATEGORY, getCategoryConfig, handleBoxesImageError } from '../../src/utils/adminStore';

describe('Boxes category configuration', () => {
  it('shows Boxes immediately after Couple in the default storefront', () => {
    const categories = getCategoryConfig(null);
    const coupleIndex = categories.findIndex(category => category.label === 'Couple');
    expect(coupleIndex).toBeGreaterThanOrEqual(0);
    expect(categories[coupleIndex + 1]).toEqual(BOXES_CATEGORY);
  });

  it('adds Boxes to saved categories without altering their custom settings', () => {
    const couple = { label: 'Couple Watches', to: '/collections/couple', img: '/custom.webp', enabled: true };
    const other = { label: 'Analog', to: '/collections/analog', img: '', enabled: false };
    const saved = [couple, other];
    expect(getCategoryConfig(saved)).toEqual([couple, BOXES_CATEGORY, other]);
    expect(saved).toEqual([couple, other]);
  });

  it('ignores saved image, name, and visibility overrides without adding duplicate Boxes tiles', () => {
    const stale = { ...BOXES_CATEGORY, label: 'Old Box Name', img: '/custom-boxes.webp', enabled: false };
    const saved = [stale, { ...BOXES_CATEGORY }];
    expect(getCategoryConfig(saved)).toEqual([BOXES_CATEGORY]);
    expect(saved[0]).toEqual(stale);
  });

  it('keeps Boxes visible when the saved category list is empty', () => {
    expect(getCategoryConfig([])).toEqual([BOXES_CATEGORY]);
  });

  it('uses the bundled Premium Box photo only if the Supabase product image fails', () => {
    const image = {
      src: BOXES_CATEGORY.img as string,
      hidden: false,
      getAttribute() { return this.src; },
    };
    handleBoxesImageError(image as unknown as HTMLImageElement);
    expect(image.src).toBe('/premium-box.jpg');
    expect(image.hidden).toBe(false);
    handleBoxesImageError(image as unknown as HTMLImageElement);
    expect(image.hidden).toBe(true);
  });
});
