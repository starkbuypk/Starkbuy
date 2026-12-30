import { describe, expect, it } from 'vitest';
import { BOXES_CATEGORY, getCategoryConfig } from '../../src/utils/adminStore';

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

  it('keeps an already configured Boxes tile instead of duplicating it', () => {
    const saved = [{ ...BOXES_CATEGORY, img: '/custom-boxes.webp', enabled: false }];
    expect(getCategoryConfig(saved)).toEqual(saved);
  });

  it('fills in the default photo for a saved Boxes tile with no image', () => {
    const saved = [{ ...BOXES_CATEGORY, img: '', enabled: false }];
    expect(getCategoryConfig(saved)).toEqual([{ ...BOXES_CATEGORY, enabled: false }]);
    expect(saved[0].img).toBe('');
  });
});
