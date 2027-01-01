import type { CategoryConfig } from './adminStore';

const KEY = 'starkbuy:storefront-categories:v1';

export function isCategorySnapshot(value: unknown): value is CategoryConfig[] {
  return Array.isArray(value) && value.length > 0 && value.every(category =>
    category && typeof category.label === 'string' && typeof category.to === 'string' &&
    typeof category.img === 'string' && typeof category.enabled === 'boolean',
  );
}

export function readCategorySnapshot(): CategoryConfig[] | null {
  try {
    const value: unknown = JSON.parse(localStorage.getItem(KEY) ?? 'null');
    return isCategorySnapshot(value) ? value : null;
  } catch {
    return null;
  }
}

export function saveCategorySnapshot(value: CategoryConfig[]): void {
  try {
    localStorage.setItem(KEY, JSON.stringify(value));
  } catch {
    // The current page can still display the live snapshot if storage is unavailable.
  }
}
