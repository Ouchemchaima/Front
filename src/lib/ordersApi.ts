// src/lib/api.ts
const API_BASE = 'http://localhost:9090';

export const orderApi = {
  cart: {
    get: () => fetch(`${API_BASE}/api/cart`).then(r => r.json()),
    add: (productId: number, variant: string, quantity: number = 1) =>
      fetch(`${API_BASE}/api/cart/add?productId=${productId}&variant=${variant}&quantity=${quantity}`, {
        method: 'POST',
      }).then(r => r.json()),
    update: (productId: number, variant: string, quantity: number) =>
      fetch(`${API_BASE}/api/cart/update?productId=${productId}&variant=${variant}&quantity=${quantity}`, {
        method: 'PUT',
      }).then(r => r.json()),
    remove: (productId: number, variant: string) =>
      fetch(`${API_BASE}/api/cart/remove?productId=${productId}&variant=${variant}`, {
        method: 'DELETE',
      }).then(r => r.json()),
    clear: () => fetch(`${API_BASE}/api/cart/clear`, { method: 'DELETE' }).then(r => r.json()),
  },
  orders: {
    create: (dto: any) =>
      fetch(`${API_BASE}/api/orders/checkout`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(dto),
      }).then(r => r.json()),
    getUserOrders: (userId: number) =>
      fetch(`${API_BASE}/api/orders?userId=${userId}`).then(r => r.json()), // à adapter si besoin
  },
};