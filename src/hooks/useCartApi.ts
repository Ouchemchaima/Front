// src/hooks/useCartApi.ts
const API_BASE = "http://localhost:9090/api/cart";

export const useCartApi = () => {
  const fetchCart = async (): Promise<any> => {
    const res = await fetch(API_BASE, { credentials: "include" });
    if (!res.ok) throw new Error("Erreur chargement");
    return res.json();
  };

  const addToCart = async (productId: number, variant: string, quantity: number = 1) => {
    const formData = new FormData();
    formData.append("productId", productId.toString());
    formData.append("variant", variant);
    formData.append("quantity", quantity.toString());

    const res = await fetch(API_BASE + "/add", {
      method: "POST",
   //   credentials: "include",
      body: formData,  // ← FORM-DATA (pas query params !)
    });

    if (!res.ok) throw new Error("Erreur ajout");
    return res.json();
  };

  const updateQuantity = async (productId: number, variant: string, quantity: number) => {
    const formData = new FormData();
    formData.append("productId", productId.toString());
    formData.append("variant", variant);
    formData.append("quantity", quantity.toString());

    const res = await fetch(API_BASE + "/update", {
      method: "PUT",
      credentials: "include",
      body: formData,
    });

    if (!res.ok) throw new Error("Erreur mise à jour");
    return res.json();
  };

  const removeItem = async (productId: number, variant: string) => {
    const formData = new FormData();
    formData.append("productId", productId.toString());
    formData.append("variant", variant);

    const res = await fetch(API_BASE + "/remove", {
      method: "DELETE",
      credentials: "include",
      body: formData,
    });

    if (!res.ok) throw new Error("Erreur suppression");
    return res.json();
  };

  return { fetchCart, addToCart, updateQuantity, removeItem };
};