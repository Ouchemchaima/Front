// src/lib/api.ts
import axios from "axios";

// === AXIOS ===
const api = axios.create({
  baseURL: "http://localhost:9090/api",
  timeout: 10000,
});

// === INTERCEPTEUR TOKEN ===
api.interceptors.request.use((config) => {
  const token = localStorage.getItem("token");
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// === TYPES ===
export interface Variant { id?: number; name: string; price: number; }
export interface Product {
  id: number; name: string; description?: string; price: number; stock: number;
  categoryId: number; imageUrl: string; variants?: Variant[]; origin?: string;
}
export interface Category { id: number; name: string; description?: string; }
export interface Article { id: number; title: string; date: string; excerpt: string; content: string; imageUrl?: string; }
export interface Publication { id: number; title: string; location: string; date: string; description: string; imageUrl?: string; }

// === DÉTECTION ADMIN (seulement pour adminApi) ===
const isAdmin = () => {
  const user = localStorage.getItem("user");
  if (!user) return false;
  try { return JSON.parse(user).isAdmin === true; } catch { return false; }
};

// === API CLIENT : TOUJOURS PUBLIC POUR CONSULTATION ===
export const apiClient = {
  products: {
    getAll: async (categoryId?: number): Promise<Product[]> => {
      const res = await api.get("/products", { params: { categoryId } }); // TOUJOURS PUBLIC
      return res.data;
    },
    getById: async (id: number): Promise<Product> => {
      const res = await api.get(`/products/${id}`); // TOUJOURS PUBLIC
      return res.data;
    },
  },
  categories: {
    getAll: async (): Promise<Category[]> => {
      const res = await api.get("/categories"); // PUBLIC
      return res.data;
    },
  },
  articles: {
    getAll: async (): Promise<Article[]> => {
      const res = await api.get("/articles");
      return res.data;
    },
    getById: async (id: number): Promise<Article> => {
      const res = await api.get(`/articles/${id}`);
      return res.data;
    },
  },
  publications: {
    getAll: async (): Promise<Publication[]> => {
      const res = await api.get("/publications");
      return res.data;
    },
    getById: async (id: number): Promise<Publication> => {
      const res = await api.get(`/publications/${id}`);
      return res.data;
    },
  },
};

// === ADMIN API : UNIQUEMENT POUR CRUD (dans AdminContent) ===
export const adminApi = {
  products: {
    getAll: async () => isAdmin() ? await api.get("/admin/products") : null,
    create: async (data: FormData) => isAdmin() ? await api.post("/admin/products", data, { headers: { "Content-Type": "multipart/form-data" } }) : null,
    update: async (id: number, data: FormData) => isAdmin() ? await api.put(`/admin/products/${id}`, data, { headers: { "Content-Type": "multipart/form-data" } }) : null,
    delete: async (id: number) => isAdmin() ? await api.delete(`/admin/products/${id}`) : null,
  },
  categories: {
    getAll: async () => isAdmin() ? await api.get("/admin/categories") : null,
    create: async (data: any) => isAdmin() ? await api.post("/admin/categories", data) : null,
    update: async (id: number, data: any) => isAdmin() ? await api.put(`/admin/categories/${id}`, data) : null,
    delete: async (id: number) => isAdmin() ? await api.delete(`/admin/categories/${id}`) : null,
  },
  // ... autres CRUD
};