import { create } from 'zustand';

export const useCartBadge = create<{ itemCount: number; setItemCount: (n: number) => void }>((set) => ({
  itemCount: 0,
  setItemCount: (n) => set({ itemCount: n }),
}));