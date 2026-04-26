import { test, expect } from '@playwright/test';

const CREDENTIALS = {
  username: 'standard_user',
  password: 'secret_sauce',
};

const SHIPPING = {
  firstName: 'Leo',
  lastName:  'Tec',
  postalCode: '64000',
};

const PRODUCT_NAME = 'Sauce Labs Backpack';

test.describe('Flujo de Compra — SauceDemo', () => {

  test('TC-1 | Login con credenciales válidas @CALIDAD-1', async ({ page }) => {
    await test.step('Navegar a la página principal', async () => {
      await page.goto('/');
      await expect(page).toHaveTitle(/Swag Labs/);
    });

    await test.step('Ingresar credenciales y hacer login', async () => {
      await page.fill('#user-name', CREDENTIALS.username);
      await page.fill('#password',  CREDENTIALS.password);
      await page.click('#login-button');
    });

    await test.step('Verificar redirección al inventario', async () => {
      await expect(page).toHaveURL(/inventory/);
      await expect(page.locator('.title')).toHaveText('Products');
    });
  });

  test('TC-2 | Botón Add to Cart visible en inventario @CALIDAD-2', async ({ page }) => {
    await test.step('Iniciar sesión', async () => {
      await page.goto('/');
      await page.fill('#user-name', CREDENTIALS.username);
      await page.fill('#password',  CREDENTIALS.password);
      await page.click('#login-button');
      await expect(page).toHaveURL(/inventory/);
    });

    await test.step('Verificar que existen botones Add to Cart', async () => {
      const addButtons = page.locator('button[data-test^="add-to-cart"]');
      await expect(addButtons.first()).toBeVisible();
      const count = await addButtons.count();
      expect(count).toBeGreaterThan(0);
    });
  });

  test('TC-3 | Agregar producto al carrito @CALIDAD-3', async ({ page }) => {
    await test.step('Iniciar sesión', async () => {
      await page.goto('/');
      await page.fill('#user-name', CREDENTIALS.username);
      await page.fill('#password',  CREDENTIALS.password);
      await page.click('#login-button');
    });

    await test.step('Agregar producto al carrito', async () => {
      const productCard = page.locator('.inventory_item').filter({
        hasText: PRODUCT_NAME,
      });
      await productCard.locator('button[data-test^="add-to-cart"]').click();
    });

    await test.step('Verificar badge del carrito = 1', async () => {
      await expect(page.locator('.shopping_cart_badge')).toHaveText('1');
    });
  });

  test('TC-4 | Flujo completo de compra @CALIDAD-4', async ({ page }) => {

    await test.step('1. Login', async () => {
      await page.goto('/');
      await page.fill('#user-name', CREDENTIALS.username);
      await page.fill('#password',  CREDENTIALS.password);
      await page.click('#login-button');
      await expect(page).toHaveURL(/inventory/);
    });

    await test.step('2. Agregar producto al carrito', async () => {
      const productCard = page.locator('.inventory_item').filter({
        hasText: PRODUCT_NAME,
      });
      await productCard.locator('button[data-test^="add-to-cart"]').click();
      await expect(page.locator('.shopping_cart_badge')).toHaveText('1');
    });

    await test.step('3. Abrir el carrito', async () => {
      await page.click('.shopping_cart_link');
      await expect(page).toHaveURL(/cart/);
      await expect(page.locator('.inventory_item_name')).toContainText(PRODUCT_NAME);
    });

    await test.step('4. Proceder al Checkout', async () => {
      await page.click('[data-test="checkout"]');
      await expect(page).toHaveURL(/checkout-step-one/);
    });

    await test.step('5. Ingresar datos de envío', async () => {
      await page.fill('[data-test="firstName"]', SHIPPING.firstName);
      await page.fill('[data-test="lastName"]',  SHIPPING.lastName);
      await page.fill('[data-test="postalCode"]', SHIPPING.postalCode);
      await page.click('[data-test="continue"]');
      await expect(page).toHaveURL(/checkout-step-two/);
    });

    await test.step('6. Revisar resumen del pedido', async () => {
      await expect(page.locator('.summary_info')).toBeVisible();
      await expect(page.locator('.inventory_item_name')).toContainText(PRODUCT_NAME);
    });

    await test.step('7. Finalizar compra', async () => {
      await page.click('[data-test="finish"]');
      await expect(page).toHaveURL(/checkout-complete/);
    });

    await test.step('8. Verificar confirmación de pedido', async () => {
      await expect(page.locator('[data-test="complete-header"]'))
        .toHaveText('Thank you for your order!');
      await expect(page.locator('[data-test="complete-text"]')).toBeVisible();
    });
  });

  test('TC-5 | Login con credenciales inválidas muestra error @CALIDAD-5', async ({ page }) => {
    await test.step('Intentar login con contraseña incorrecta', async () => {
      await page.goto('/');
      await page.fill('#user-name', 'standard_user');
      await page.fill('#password',  'wrong_password');
      await page.click('#login-button');
    });

    await test.step('Verificar mensaje de error', async () => {
      const error = page.locator('[data-test="error"]');
      await expect(error).toBeVisible();
      await expect(error).toContainText('Username and password do not match');
    });
  });

});