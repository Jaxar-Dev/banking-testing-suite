import { Given, When, Then, BeforeAll, AfterAll } from '@cucumber/cucumber';
import axios from 'axios';
import { expect } from 'expect';
import app from '../../../src/app.js';
import db from '../../../src/repositories/db.js';

let server;
const baseURL = 'http://localhost:3333';
const apiClient = axios.create({ baseURL, validateStatus: false });

BeforeAll(async () => {
  // Start server on a specific port for testing
  server = app.listen(3333);
  await db.migrate.latest();
  await db.seed.run();
});

AfterAll(async () => {
  await db.destroy();
  server.close();
});

let currentMerchantId = '550e8400-e29b-41d4-a716-446655440000';
let currentPaymentId = null;
let lastResponse = null;

Given('un marchand actif', async function () {
  // Assumed from seed
  currentMerchantId = '550e8400-e29b-41d4-a716-446655440000';
});

When('il crée un paiement de {int} EUR', async function (amount) {
  lastResponse = await apiClient.post('/payments', {
    merchantId: currentMerchantId,
    amount: amount * 100, // cents
    currency: 'EUR',
    captureMode: 'manual'
  }, {
    headers: { 'Idempotency-Key': `cucumber-${Date.now()}` }
  });
  currentPaymentId = lastResponse.data.id;
});

Then('le paiement est créé avec le statut {string}', function (status) {
  expect(lastResponse.status).toBe(201);
  expect(lastResponse.data.status).toBe(status);
});

Given('un paiement de {int} EUR avec le statut {string}', async function (amount, status) {
  // Create it first
  const createRes = await apiClient.post('/payments', {
    merchantId: currentMerchantId,
    amount: amount * 100,
    currency: 'EUR',
    captureMode: 'manual'
  }, {
    headers: { 'Idempotency-Key': `cucumber-setup-${Date.now()}` }
  });
  currentPaymentId = createRes.data.id;
  
  // Transition if needed (this is a bit simplified for the demo)
  if (status === 'authorized') {
    await apiClient.post(`/payments/${currentPaymentId}/authorize`);
  } else if (status === 'captured') {
    await apiClient.post(`/payments/${currentPaymentId}/authorize`);
    await apiClient.post(`/payments/${currentPaymentId}/capture`);
  }
});

When('le marchand autorise le paiement', async function () {
  lastResponse = await apiClient.post(`/payments/${currentPaymentId}/authorize`);
});

When('le marchand capture le paiement pour le montant total', async function () {
  lastResponse = await apiClient.post(`/payments/${currentPaymentId}/capture`);
});

When('le marchand rembourse le paiement pour le montant total', async function () {
  const payment = await db('payments').where({ id: currentPaymentId }).first();
  lastResponse = await apiClient.post(`/payments/${currentPaymentId}/refunds`, {
    amount: payment.amount,
    reason: 'Cucumber test refund'
  }, {
    headers: { 'Idempotency-Key': `refund-${Date.now()}` }
  });
});

Then('le paiement passe au statut {string}', async function (status) {
  const res = await apiClient.get(`/payments/${currentPaymentId}`);
  expect(res.data.status).toBe(status);
});
