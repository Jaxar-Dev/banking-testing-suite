import { PactV3, MatchersV3 } from '@pact-foundation/pact';
import path from 'path';
import { describe, it } from 'vitest';
import axios from 'axios';

const provider = new PactV3({
  consumer: 'PaymentApp',
  provider: 'PaymentService',
  dir: path.resolve(process.cwd(), 'tests/contract/pacts'),
});

describe('Payment API Contract Test (Consumer)', () => {
  it('should receive a valid payment response', () => {
    // Arrange
    provider
      .given('a merchant exists')
      .uponReceiving('a request to create a payment')
      .withRequest({
        method: 'POST',
        path: '/payments',
        headers: {
          'Content-Type': 'application/json',
          'Idempotency-Key': MatchersV3.string('idemp-unique-123'),
        },
        body: {
          merchantId: '550e8400-e29b-41d4-a716-446655440000',
          amount: MatchersV3.integer(100),
          currency: 'EUR',
          captureMode: 'manual',
        },
      })
      .willRespondWith({
        status: 201,
        body: {
          id: MatchersV3.uuid(),
          status: 'created',
          amount: MatchersV3.integer(100),
          currency: 'EUR',
        },
      });

    // Act & Assert
    return provider.executeTest(async (mockServer) => {
      const response = await axios.post(`${mockServer.url}/payments`, {
        merchantId: '550e8400-e29b-41d4-a716-446655440000',
        amount: 100,
        currency: 'EUR',
        captureMode: 'manual',
      }, {
        headers: { 'Idempotency-Key': 'idemp-unique-123' }
      });

      expect(response.status).toBe(201);
    });
  });
});
