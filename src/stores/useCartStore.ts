// src/stores/useCartStore.ts
import { create } from 'zustand';
import { toast } from 'sonner';

const API_BASE = "http://localhost:9090/api/cart";

export interface CartItem {
  variantId: Key;
  product: any;
  selectedOptions: any;
  productId: number;
  productName: string;
  variantName: string;
  price: string | number;
  quantity: number;
  imageUrl?: string | null;
  subtotal?: string | number;
}

interface CartState {
  items: CartItem[];
  total: string | number;
  itemCount: number;
  loading: boolean;
  fetchCart: () => Promise<void>;
  addToCart: (productId: number, variant: string, quantity?: number) => Promise<void>;
  updateQuantity: (productId: number, variant: string, quantity: number) => Promise<void>;
  removeItem: (productId: number, variant: string) => Promise<void>;
  clearCart: () => Promise<void>;
}

const apiCall = async (endpoint: string, options: RequestInit): Promise<any> => {
  const res = await fetch(`${API_BASE}${endpoint}`, {
    ...options,
    credentials: "include", 
         
       
  });
  if (!res.ok) throw new Error('Erreur API');
  return res.json();
};

// Mapper items : Parse prix/subtotal
const mapItems = (rawItems: any[]): CartItem[] => 
  (rawItems || []).map((item: any) => ({
    productId: item.productId || 0, 
    productName: item.productName || '',
    variantName: item.variantName || '',
    price: item.price || 0,
    quantity: item.quantity || 0,
    imageUrl: item.imageUrl || null,
    subtotal: item.subtotal || 0,
  }));

export const useCartStore = create<CartState>((set, get) => ({
  items: [],
  total: 0,
  itemCount: 0,
  loading: false,

  fetchCart: async () => {
    set({ loading: true });
    try {
      const data = await apiCall('', { method: 'GET' });
      set({
        items: mapItems(data.items),
        total: data.total || 0,
        itemCount: data.itemCount || 0,
        loading: false,
      });
    } catch {
      toast.error("Erreur chargement panier");
      set({ loading: false });
    }
  },

  addToCart: async (productId: number, variant: string, quantity = 1) => {
    set({ loading: true });
    try {
      const formData = new FormData();
      formData.append('productId', productId.toString());
      formData.append('variant', variant);
      formData.append('quantity', quantity.toString());

      const data = await apiCall('/add', { method: 'POST', body: formData });
      set({
        items: mapItems(data.items),
        total: data.total || 0,
        itemCount: data.itemCount || 0,
        loading: false,
      });
      toast.success(`Ajouté ×${quantity} !`);
    } catch {
      toast.error('Erreur ajout');
      set({ loading: false });
    }
  },

  updateQuantity: async (productId: number, variant: string, quantity: number) => {
    if (quantity <= 0) return get().removeItem(productId, variant);

    set({ loading: true });
    try {
      const formData = new FormData();
      formData.append('productId', productId.toString());
      formData.append('variant', variant);
      formData.append('quantity', quantity.toString());

      const data = await apiCall('/update', { method: 'PUT', body: formData });
      set({
        items: mapItems(data.items),
        total: data.total || 0,
        itemCount: data.itemCount || 0,
        loading: false,
      });
    } catch {
      toast.error('Mise à jour échouée');
      set({ loading: false });
    }
  },

  removeItem: async (productId: number, variant: string) => {
    set({ loading: true });
    try {
      const formData = new FormData();
      formData.append('productId', productId.toString());
      formData.append('variant', variant);

      const data = await apiCall('/remove', { method: 'DELETE', body: formData });
      set({
        items: mapItems(data.items),
        total: data.total || 0,
        itemCount: data.itemCount || 0,
        loading: false,
      });
      toast.success('Article retiré');
    } catch {
      toast.error('Erreur suppression');
      set({ loading: false });
    }
  },

  clearCart: async () => {
  set({ items: [], total: 0, itemCount: 0, loading: false });

  try {
    const res = await fetch(`${API_BASE}/clear`, {
      method: 'DELETE',
      credentials: "include",
    });

    if (!res.ok) throw new Error(await res.text());

    const data = await res.json();
    set({
      items: data.items || [],
      total: data.total || 0,
      itemCount: data.itemCount || 0,
    });
  } catch (err) {
    console.warn("Panier vidé localement (serveur OK)", err);
  }
},
}));