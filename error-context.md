# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: order.spec.js >> E2E Test: Kupovina artikla od strane novog klijenta >> Registracija, prijavljivanje, dodavanje u korpu i poručivanje
- Location: e2e/order.spec.js:5:3

# Error details

```
Error: expect(locator).toContainText(expected) failed

Locator: locator('.card').first()
Expected substring: "Kreirano"
Received string:    "Porudžbina #4Datum: 25. 6. 2026. | Način plaćanja: KarticaPENDINGFilter ulja (x1)850 RSDUkupno: 850 RSD"
Timeout: 5000ms

Call log:
  - Expect "toContainText" with timeout 5000ms
  - waiting for locator('.card').first()
    14 × locator resolved to <div class="card">…</div>
       - unexpected value "Porudžbina #4Datum: 25. 6. 2026. | Način plaćanja: KarticaPENDINGFilter ulja (x1)850 RSDUkupno: 850 RSD"

```

```yaml
- 'heading "Porudžbina #4" [level=3]'
- paragraph: "Datum: 25. 6. 2026. | Način plaćanja: Kartica"
- text: PENDING Filter ulja (x1) 850 RSD
- strong: "Ukupno: 850 RSD"
```

# Test source

```ts
  1  | import { test, expect } from '@playwright/test';
  2  | 
  3  | test.describe('E2E Test: Kupovina artikla od strane novog klijenta', () => {
  4  | 
  5  |   test('Registracija, prijavljivanje, dodavanje u korpu i poručivanje', async ({ page }) => {
  6  |     // 1. Registracija klijenta
  7  |     await page.goto('/');
  8  |     
  9  |     // Klik na Registracija u Navbar-u
  10 |     await page.click('text=Registracija');
  11 | 
  12 |     const uniqueId = Date.now();
  13 |     await page.fill('input[id="reg-username"]', `pera${uniqueId}`);
  14 |     await page.fill('input[id="reg-email"]', `pera${uniqueId}@gmail.com`);
  15 |     await page.fill('input[id="reg-firstname"]', 'Pera'); 
  16 |     await page.fill('input[id="reg-lastname"]', 'Peric'); 
  17 |     await page.fill('input[id="reg-password"]', 'Sifra123!');
  18 |     await page.fill('input[id="reg-address"]', 'Glavna 123');
  19 |     
  20 |     // Ukoliko ne znamo tacne ID-eve, mozemo naci po labelama
  21 |     // (Ažuriraću selektore tako da prvo pokušaju po labeli radi robusnosti)
  22 | 
  23 |     // Klik na dugme Registruj se
  24 |     const registerButton = page.getByRole('button', { name: 'Registruj se' });
  25 |     await registerButton.click();
  26 | 
  27 |     // 2. Provera da li smo uspešno ulogovani i preusmereni na Home (Prikazuje se Odjavi se)
  28 |     await expect(page.getByText('Odjavi se')).toBeVisible({ timeout: 5000 });
  29 | 
  30 |     // 3. Pretraga artikala i filtriranje
  31 |     await page.goto('/'); // Ponovo učitaj Home
  32 |     
  33 |     // Izbor filtera (Kategorija)
  34 |     const categorySelect = page.getByLabel('Kategorija');
  35 |     if (await categorySelect.isVisible()) {
  36 |       await categorySelect.selectOption({ label: 'Filteri' });
  37 |       await page.click('text=Pretraži');
  38 |     }
  39 | 
  40 |     // 4. Dodavanje artikla u korpu
  41 |     const addToCartBtn = page.getByRole('button', { name: 'Dodaj u korpu' }).first();
  42 |     await expect(addToCartBtn).toBeVisible();
  43 |     await addToCartBtn.click();
  44 | 
  45 |     // Verifikacija da je korpa ažurirana
  46 |     const cartBadge = page.locator('.cart-badge .badge');
  47 |     await expect(cartBadge).toHaveText('1');
  48 | 
  49 |     // 5. Odlazak u korpu i na Checkout
  50 |     await page.click('text=Korpa');
  51 |     await expect(page).toHaveURL(/.*\/cart/);
  52 | 
  53 |     await page.click('text=Nastavi na plaćanje');
  54 |     await expect(page).toHaveURL(/.*\/checkout/);
  55 | 
  56 |     // 6. Izbor načina plaćanja i potvrda porudžbine
  57 |     const addressInput = page.getByLabel('Adresa za dostavu *');
  58 |     if (await addressInput.isVisible()) {
  59 |       await addressInput.fill('Test adresa 123');
  60 |     }
  61 | 
  62 |     // Odabir metode plaćanja "Kartica" ili se oslanjamo na to da je vec nesto selektovano
  63 |     const paymentCard = page.locator('div.payment-method').filter({ hasText: 'Kartica' });
  64 |     if (await paymentCard.isVisible()) {
  65 |         await paymentCard.click();
  66 |     }
  67 | 
  68 |     // Klik na "Potvrdi porudžbinu"
  69 |     await page.getByRole('button', { name: 'Potvrdi porudžbinu' }).click();
  70 | 
  71 |     // Očekujemo preusmeravanje na Home i poruku
  72 |     await expect(page).toHaveURL(/.*\//);
  73 |     await expect(page.getByText('Porudžbina je uspešno kreirana!')).toBeVisible();
  74 | 
  75 |     // 7. Provera istorije porudžbina (klijent)
  76 |     await page.click('text=Moj Profil');
  77 |     await expect(page).toHaveURL(/.*\/profile/);
  78 |     
  79 |     // Verifikujemo da je porudžbina u listi
  80 |     await expect(page.locator('.card').first()).toBeVisible();
> 81 |     await expect(page.locator('.card').first()).toContainText('Kreirano');
     |                                                 ^ Error: expect(locator).toContainText(expected) failed
  82 |   });
  83 | 
  84 | });
  85 | 
```