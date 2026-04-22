import { Given, When, Then } from '@cucumber/cucumber';
import { request, expect } from '@playwright/test';

let apiRequest;
let paymentId;
let merchantId = '550e8400-e29b-41d4-a716-446655440000';
const baseURL = 'http://localhost:3000';

Given('que l\'API et le PSP sont opérationnels', async function () {
  apiRequest = await request.newContext({ baseURL });
  const health = await apiRequest.get('/health');
  expect(health.ok()).toBeTruthy();
});

When('le marchand crée un paiement de {int} EUR', async function (amount) {
  const res = await apiRequest.post('/payments', {
    data: {
      merchantId,
      amount: amount * 100,
      currency: 'EUR',
      captureMode: 'manual'
    },
    headers: { 'Idempotency-Key': `e2e-${Date.now()}` }
  });
  const body = await res.json();
  paymentId = body.id;
  expect(res.status()).toBe(201);
});

When('il autorise le paiement via l\'API', async function () {
  const res = await apiRequest.post(`/payments/${paymentId}/authorize`);
  expect(res.ok()).toBeTruthy();
});

When('il capture le paiement via l\'API', async function () {
  const res = await apiRequest.post(`/payments/${paymentId}/capture`);
  expect(res.ok()).toBeTruthy();
});

Then('le statut final du paiement en base est {string}', async function (expectedStatus) {
  const res = await apiRequest.get(`/payments/${paymentId}`);
  const body = await res.json();
  expect(body.status).toBe(expectedStatus);
});
