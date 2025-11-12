// src/context/CartContext.tsx
import {
  createContext,
  useContext,
  useState,
  useCallback,
  ReactNode,
} from "react";

export interface CartItem {
  productId: number;
  productName: string;
  variantName: string;
  price: string;          // BigDecimal → string
  quantity: number;
  imageUrl?: string;
}

export interface CartResponse {
  items: CartItem[];
  total: string;
  itemCount: number;
}

interface CartContextValue {
  cart: CartResponse;
  loading: boolean;
  fetchCart: () => Promise<void>;
  addToCart: (productId: number, variant: string, qty?: number) => Promise<boolean>;
  updateQuantity: (productId: number, variant: string, qty: number) => Promise<void>;
  removeItem: (productId: number, variant: string) => Promise<void>;
}

const CartContext = createContext<CartContextValue | null>(null);

const API_BASE = "http://localhost:9090/api/cart";   // <-- TON PORT

export const CartProvider = ({ children }: { children: ReactNode }) => {
  const [cart, setCart] = useState<CartResponse>({
    items: [],
    total: "0",
    itemCount: 0,
  });
  const [loading, setLoading] = useState(false);

  const fetchCart = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch(API_BASE);
      if (!res.ok) throw new Error(`GET ${res.status}`);
      const data: CartResponse = await res.json();
      setCart(data);
    } catch (e) {
      console.error("[Cart] fetch error →", e);
    } finally {
      setLoading(false);
    }
  }, []);

  const addToCart = async (
    productId: number,
    variant: string,
    qty = 1
  ): Promise<boolean> => {
    try {
      const res = await fetch(`${API_BASE}/add`, {
        method: "POST",
        headers: { "Content-Type": "application/x-www-form-urlencoded" },
        body: new URLSearchParams({
          productId: productId.toString(),
          variant,
          quantity: qty.toString(),
        }),
      });
      if (!res.ok) throw new Error(`POST ${res.status}`);
      await fetchCart();               // <-- RECHARGE IMMÉDIATEMENT
      return true;
    } catch (e) {
      console.error("[Cart] add error →", e);
      return false;
    }
  };

  const updateQuantity = async (productId: number, variant: string, qty: number) => {
    if (qty <= 0) return removeItem(productId, variant);
    try {
      await fetch(
        `${API_BASE}/update?productId=${productId}&variant=${encodeURIComponent(
          variant
        )}&quantity=${qty}`,
        { method: "PUT" }
      );
      await fetchCart();
    } catch (e) {
      console.error("[Cart] update error →", e);
    }
  };

  const removeItem = async (productId: number, variant: string) => {
    try {
      await fetch(
        `${API_BASE}/remove?productId=${productId}&variant=${encodeURIComponent(
          variant
        )}`,
        { method: "DELETE" }
      );
      await fetchCart();
    } catch (e) {
      console.error("[Cart] remove error →", e);
    }
  };

  return (
    <CartContext.Provider
      value={{ cart, loading, fetchCart, addToCart, updateQuantity, removeItem }}
    >
      {children}
    </CartContext.Provider>
  );
};

export const useCart = (): CartContextValue => {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error("useCart must be used within CartProvider");
  return ctx;
};