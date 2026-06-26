import { setupServer } from 'msw/node';
import { http, HttpResponse } from 'msw';

export const handlers = [
  // GET /users/wallet/balances
  http.get('*/users/wallet/balances', () => {
    return HttpResponse.json([
      { currency: 'NGN', balance: '15000000' },
      { currency: 'USD', balance: '2500.50' },
    ]);
  }),

  // GET /users/profile
  http.get('*/users/profile', () => {
    return HttpResponse.json({
      id: 'user-1',
      firstName: 'Test',
      lastName: 'User',
      email: 'test@example.com',
      walletAddress: '0x1234567890abcdef1234567890abcdef12345678',
    });
  }),

  // GET /api/exchange-rates
  http.get('*/api/exchange-rates', ({ request }) => {
    const url = new URL(request.url);
    const from = url.searchParams.get('from');
    const to = url.searchParams.get('to');
    return HttpResponse.json({ rate: 1500 });
  }),

  // POST /transactions/swap
  http.post('*/transactions/swap', () => {
    return HttpResponse.json({
      transactionId: 'tx-1',
      status: 'success',
      toAmount: 1000,
      exchangeRate: 1500,
    });
  }),

  // GET /notifications/unread-count
  http.get('*/notifications/unread-count', () => {
    return HttpResponse.json({ count: 3 });
  }),

  // GET /notifications
  http.get('*/notifications', () => {
    return HttpResponse.json([]);
  }),
];

export const server = setupServer(...handlers);