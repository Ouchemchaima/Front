// src/lib/adminApi.ts
import axios from "axios";
import { toast } from "sonner";

// === CONFIGURATION AXIOS ===
const api = axios.create({
  baseURL: "http://localhost:9090/api",
  timeout: 15000,
  headers: {
    "Content-Type": "application/json",
  },
});

// === INTERCEPTEUR : AJOUTE LE TOKEN ===
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem("token");
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// === INTERCEPTEUR : GESTION 401 / 403 ===
api.interceptors.response.use(
  (response) => response,
  (error) => {
    const status = error.response?.status;
    const url = error.config?.url;

    if (status === 401 && !url?.includes("/auth/")) {
      localStorage.removeItem("token");
      localStorage.removeItem("user");
      toast.error("Session expirée. Veuillez vous reconnecter.");
      window.location.href = "/auth";
    }

    if (status === 403) {
      toast.error("Accès refusé : vous n'êtes pas administrateur");
      window.location.href = "/";
    }

    return Promise.reject(error);
  }
);

// === GESTION D'ERREUR GÉNÉRIQUE ===
const handleApiError = (error: any, action: string) => {
  const msg = error.response?.data?.message || error.message || "Erreur inconnue";
  toast.error(`${action} : ${msg}`);
  throw error;
};

// === TYPES ===
export interface Order {
  id: number;
  status: 'pending' | 'confirmed' | 'cancelled';
  createdAt: string;
  userName: string;
  userEmail: string;
  phone: string;
  address: string;
  currency: string;
  total: number;
  items: Array<{
    variantId: string;
    product: { node: { title: string } };
    selectedOptions: Array<{ value: string }>;
    quantity: number;
    price: { currencyCode: string; amount: string };
  }>;
}

export interface Variant { id?: number; name: string; price: number; }
export interface Product {
  id: number; name: string; description?: string; price: number; stock: number;
  categoryId: number; imageUrl?: string; variants?: Variant[]; origin?: string;
}
export interface Category { id: number; name: string; description?: string; }
export interface Article { id: number; title: string; date: string; summary: string; content: string; imageUrl?: string; }
export interface Publication { id: number; title: string; location: string; date: string; description: string; imageUrl?: string; }
export interface Certificat { id: number; title: string; issuer: string; date: string; description: string; imageUrl?: string; }
export interface Feedback { id: number; name: string; email: string; date: string; rating: number; comment: string; approved: boolean; }

// === ADMIN API ===
export const adminApi = {
  // --- COMMANDES ---
  getOrders: async (): Promise<Order[]> => {
    try {
      const res = await api.get("/admin/orders");
      return res.data;
    } catch (error) {
      handleApiError(error, "Chargement des commandes");
      return [];
    }
  },

  updateOrderStatus: async (id: number, status: 'confirmed' | 'cancelled'): Promise<void> => {
    try {
      await api.put(`/admin/orders/${id}/status`, { status });
      toast.success(`Commande ${status === 'confirmed' ? 'confirmée' : 'annulée'}`);
    } catch (error) {
      handleApiError(error, "Mise à jour du statut");
    }
  },

  // --- PRODUITS ---
  getProducts: async (): Promise<Product[]> => {
    try {
      const res = await api.get("/products");
      return res.data;
    } catch (error) {
      handleApiError(error, "Chargement des produits");
      return [];
    }
  },

  createProduct: async (formData: FormData): Promise<Product> => {
    try {
      const res = await api.post("/admin/products", formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      toast.success("Produit ajouté");
      return res.data;
    } catch (error) {
      handleApiError(error, "Ajout du produit");
      throw error;
    }
  },

  updateProduct: async (id: number, formData: FormData): Promise<Product> => {
    try {
      const res = await api.put(`/admin/products/${id}`, formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      toast.success("Produit modifié");
      return res.data;
    } catch (error) {
      handleApiError(error, "Modification du produit");
      throw error;
    }
  },

  deleteProduct: async (id: number): Promise<void> => {
    try {
      await api.delete(`/admin/products/${id}`);
      toast.success("Produit supprimé");
    } catch (error) {
      handleApiError(error, "Suppression du produit");
    }
  },

  // --- CATÉGORIES ---
  getCategories: async (): Promise<Category[]> => {
    try {
      const res = await api.get("/categories");
      return res.data;
    } catch (error) {
      handleApiError(error, "Chargement des catégories");
      return [];
    }
  },

  createCategory: async (data: { name: string; description?: string }): Promise<Category> => {
    try {
      const res = await api.post("/admin/categories", data);
      toast.success("Catégorie ajoutée");
      return res.data;
    } catch (error) {
      handleApiError(error, "Ajout de la catégorie");
      throw error;
    }
  },

  updateCategory: async (id: number, data: { name: string; description?: string }): Promise<Category> => {
    try {
      const res = await api.put(`/admin/categories/${id}`, data);
      toast.success("Catégorie modifiée");
      return res.data;
    } catch (error) {
      handleApiError(error, "Modification de la catégorie");
      throw error;
    }
  },

  deleteCategory: async (id: number): Promise<void> => {
    try {
      await api.delete(`/admin/categories/${id}`);
      toast.success("Catégorie supprimée");
    } catch (error) {
      handleApiError(error, "Suppression de la catégorie");
    }
  },

  // --- ARTICLES ---
  getArticles: async (): Promise<Article[]> => {
    try {
      const res = await api.get("/articles");
      return res.data;
    } catch (error) {
      handleApiError(error, "Chargement des articles");
      return [];
    }
  },

  createArticle: async (formData: FormData): Promise<Article> => {
    try {
      const res = await api.post("/admin/articles", formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      toast.success("Article ajouté");
      return res.data;
    } catch (error) {
      handleApiError(error, "Ajout de l'article");
      throw error;
    }
  },

  updateArticle: async (id: number, formData: FormData): Promise<Article> => {
    try {
      const res = await api.put(`/admin/articles/${id}`, formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      toast.success("Article modifié");
      return res.data;
    } catch (error) {
      handleApiError(error, "Modification de l'article");
      throw error;
    }
  },

  deleteArticle: async (id: number): Promise<void> => {
    try {
      await api.delete(`/admin/articles/${id}`);
      toast.success("Article supprimé");
    } catch (error) {
      handleApiError(error, "Suppression de l'article");
    }
  },

  // --- PUBLICATIONS ---
  getPublications: async (): Promise<Publication[]> => {
    try {
      const res = await api.get("/publications");
      return res.data;
    } catch (error) {
      handleApiError(error, "Chargement des publications");
      return [];
    }
  },

  createPublication: async (formData: FormData): Promise<Publication> => {
    try {
      const res = await api.post("/admin/publications", formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      toast.success("Publication ajoutée");
      return res.data;
    } catch (error) {
      handleApiError(error, "Ajout de la publication");
      throw error;
    }
  },

  updatePublication: async (id: number, formData: FormData): Promise<Publication> => {
    try {
      const res = await api.put(`/admin/publications/${id}`, formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      toast.success("Publication modifiée");
      return res.data;
    } catch (error) {
      handleApiError(error, "Modification de la publication");
      throw error;
    }
  },

  deletePublication: async (id: number): Promise<void> => {
    try {
      await api.delete(`/admin/publications/${id}`);
      toast.success("Publication supprimée");
    } catch (error) {
      handleApiError(error, "Suppression de la publication");
    }
  },

  // --- CERTIFICATS ---
  getCertificates: async (): Promise<Certificat[]> => {
    try {
      const res = await api.get("/certificats");
      return res.data;
    } catch (error) {
      handleApiError(error, "Chargement des certificats");
      return [];
    }
  },

  createCertificate: async (formData: FormData): Promise<Certificat> => {
    try {
      const res = await api.post("/admin/certificats", formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      toast.success("Certificat ajouté");
      return res.data;
    } catch (error) {
      handleApiError(error, "Ajout du certificat");
      throw error;
    }
  },

  updateCertificate: async (id: number, formData: FormData): Promise<Certificat> => {
    try {
      const res = await api.put(`/admin/certificats/${id}`, formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      toast.success("Certificat modifié");
      return res.data;
    } catch (error) {
      handleApiError(error, "Modification du certificat");
      throw error;
    }
  },

  deleteCertificate: async (id: number): Promise<void> => {
    try {
      await api.delete(`/admin/certificats/${id}`);
      toast.success("Certificat supprimé");
    } catch (error) {
      handleApiError(error, "Suppression du certificat");
    }
  },

  // --- FEEDBACKS ---
  getFeedbacks: async (): Promise<Feedback[]> => {
    try {
      const res = await api.get("/feedbacks");
      return res.data;
    } catch (error) {
      handleApiError(error, "Chargement des avis");
      return [];
    }
  },

  approveFeedback: async (id: number): Promise<void> => {
    try {
      await api.patch(`/admin/feedbacks/${id}/approve`);
      toast.success("Avis approuvé");
    } catch (error) {
      handleApiError(error, "Approbation de l'avis");
    }
  },

  deleteFeedback: async (id: number): Promise<void> => {
    try {
      await api.delete(`/admin/feedbacks/${id}`);
      toast.success("Avis supprimé");
    } catch (error) {
      handleApiError(error, "Suppression de l'avis");
    }
  },
};