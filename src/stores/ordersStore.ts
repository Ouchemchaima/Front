import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import { CartItem } from './useCartStore';

export interface Order {
  id: string;
  userId: string;
  userName: string;
  userEmail: string;
  phone: string;
  address: string;
  items: CartItem[];
  total: number;
  currency: string;
  status: 'pending' | 'confirmed' | 'cancelled';
  createdAt: string;
}

interface OrdersStore {
  orders: Order[];
  createOrder: (order: Omit<Order, 'id' | 'status' | 'createdAt'>) => string;
  updateOrderStatus: (orderId: string, status: Order['status']) => void;
  getUserOrders: (userId: string) => Order[];
  getAllOrders: () => Order[];
}

export const useOrdersStore = create<OrdersStore>()(
  persist(
    (set, get) => ({
      orders: [],

      createOrder: (orderData) => {
        const order: Order = {
          ...orderData,
          id: Date.now().toString(),
          status: 'pending',
          createdAt: new Date().toISOString(),
        };
        
        set({ orders: [...get().orders, order] });
        return order.id;
      },

      updateOrderStatus: (orderId, status) => {
        set({
          orders: get().orders.map(order =>
            order.id === orderId ? { ...order, status } : order
          ),
        });
      },

      getUserOrders: (userId) => {
        return get().orders.filter(order => order.userId === userId);
      },

      getAllOrders: () => {
        return get().orders;
      },
    }),
    {
      name: 'orders-storage',
      storage: createJSONStorage(() => localStorage),
    }
  )
);
