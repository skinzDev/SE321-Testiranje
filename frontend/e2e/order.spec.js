import { test, expect } from '@playwright/test';

test.describe('Jednostavan E2E Test', () => {

  test('Učitavanje početne stranice i dodavanje u korpu', async ({ page }) => {
    // 1. Odlazak na početnu stranicu
    await page.goto('/');
    
    // Provera da li se stranica učitala
    await expect(page.getByText('Pretraga')).toBeVisible();

    // 2. Dodavanje prvog dostupnog artikla u korpu
    const addToCartBtn = page.getByRole('button', { name: 'Dodaj u korpu' }).first();
    await addToCartBtn.click();

    // 3. Provera da li je ikonica korpe ažurirana na 1
    const cartBadge = page.locator('.cart-badge .badge');
    await expect(cartBadge).toHaveText('1');

    // 4. Odlazak u korpu
    await page.click('text=Korpa');
    
    // Provera da li smo na stranici za korpu
    await expect(page).toHaveURL(/.*\/cart/);
    await expect(page.getByRole('heading', { name: 'Korpa' })).toBeVisible();
  });

});
