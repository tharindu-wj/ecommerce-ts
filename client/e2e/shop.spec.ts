import { test, expect } from '@playwright/test';

test.describe('Storefront Browsing Flow', () => {
    test('User can navigate from home to product details', async ({ page }) => {
        // 1. Home Page
        await page.goto('/');
        await expect(page).toHaveTitle(/Vite/); // Default Vite title, might need changing later
        await expect(page.getByText('Effortless Style')).toBeVisible();

        // 2. Navigate to Shop
        await page.getByRole('link', { name: 'Shop Collection' }).click();
        await expect(page).toHaveURL(/.*products/);
        await expect(page.getByRole('heading', { name: 'All Products' })).toBeVisible();

        // 3. Check Product Grid
        // Wait for products to load (skeleton gone)
        await expect(page.getByText('Loading...').or(page.locator('.animate-pulse'))).not.toBeVisible();

        // Check at least one product card exists (using the "Relaxed Oxford Shirt" from seed)
        const productCard = page.locator('a').filter({ hasText: 'Relaxed Oxford Shirt' }).first();
        await expect(productCard).toBeVisible();

        // 4. Navigate to Product Detail
        await productCard.click();
        await expect(page).toHaveURL(/.*products\/.+/);

        // 5. Verify Detail Page
        await expect(page.getByRole('heading', { name: 'Relaxed Oxford Shirt' })).toBeVisible();
        await expect(page.getByText('$89.00')).toBeVisible();

        // 6. Interaction
        const addToCartBtn = page.getByRole('button', { name: 'Add to Cart' });
        await expect(addToCartBtn).toBeDisabled(); // No size selected

        await page.getByRole('button', { name: 'M', exact: true }).click();
        await expect(addToCartBtn).toBeEnabled();
    });
});
