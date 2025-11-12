import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';

export interface Category {
  id: string;
  name: string;
  description: string;
}

export interface Certificate {
  id: string;
  title: string;
  issuer: string;
  date: string;
  description: string;
  image: string;
}

export interface Publication {
  id: string;
  title: string;
  location: string;
  date: string;
  description: string;
  image: string;
}

export interface Article {
  id: string;
  title: string;
  date: string;
  excerpt: string;
  image: string;
  content: string;
}

export interface ProductVariant {
  id: string;
  name: string;
  price: number;
}

export interface Product {
  id: string;
  name: string;
  description: string;
  price: number;
  image: string;
  categoryId: string;
  origin?: string;
  variants?: ProductVariant[];
}

export interface Feedback {
  id: string;
  name: string;
  email: string;
  rating: number;
  comment: string;
  date: string;
  approved: boolean;
}

interface ContentStore {
  categories: Category[];
  certificates: Certificate[];
  publications: Publication[];
  articles: Article[];
  products: Product[];
  feedbacks: Feedback[];
  
  // Categories
  addCategory: (category: Omit<Category, 'id'>) => void;
  updateCategory: (id: string, category: Partial<Category>) => void;
  deleteCategory: (id: string) => void;
  
  // Certificates
  addCertificate: (cert: Omit<Certificate, 'id'>) => void;
  updateCertificate: (id: string, cert: Partial<Certificate>) => void;
  deleteCertificate: (id: string) => void;
  
  // Publications
  addPublication: (pub: Omit<Publication, 'id'>) => void;
  updatePublication: (id: string, pub: Partial<Publication>) => void;
  deletePublication: (id: string) => void;
  
  // Articles
  addArticle: (article: Omit<Article, 'id'>) => void;
  updateArticle: (id: string, article: Partial<Article>) => void;
  deleteArticle: (id: string) => void;
  
  // Products
  addProduct: (product: Omit<Product, 'id'>) => void;
  updateProduct: (id: string, product: Partial<Product>) => void;
  deleteProduct: (id: string) => void;
  
  // Feedbacks
  addFeedback: (feedback: Omit<Feedback, 'id' | 'date' | 'approved'>) => void;
  approveFeedback: (id: string) => void;
  deleteFeedback: (id: string) => void;
}

export const useContentStore = create<ContentStore>()(
  persist(
    (set) => ({
      categories: [],
      certificates: [],
      publications: [],
      articles: [],
      products: [],
      feedbacks: [],
      
      // Categories
      addCategory: (category) =>
        set((state) => ({
          categories: [...state.categories, { ...category, id: Date.now().toString() }],
        })),
      updateCategory: (id, category) =>
        set((state) => ({
          categories: state.categories.map((c) =>
            c.id === id ? { ...c, ...category } : c
          ),
        })),
      deleteCategory: (id) =>
        set((state) => ({
          categories: state.categories.filter((c) => c.id !== id),
        })),
      
      // Certificates
      addCertificate: (cert) =>
        set((state) => ({
          certificates: [...state.certificates, { ...cert, id: Date.now().toString() }],
        })),
      updateCertificate: (id, cert) =>
        set((state) => ({
          certificates: state.certificates.map((c) =>
            c.id === id ? { ...c, ...cert } : c
          ),
        })),
      deleteCertificate: (id) =>
        set((state) => ({
          certificates: state.certificates.filter((c) => c.id !== id),
        })),
      
      // Publications
      addPublication: (pub) =>
        set((state) => ({
          publications: [...state.publications, { ...pub, id: Date.now().toString() }],
        })),
      updatePublication: (id, pub) =>
        set((state) => ({
          publications: state.publications.map((p) =>
            p.id === id ? { ...p, ...pub } : p
          ),
        })),
      deletePublication: (id) =>
        set((state) => ({
          publications: state.publications.filter((p) => p.id !== id),
        })),
      
      // Articles
      addArticle: (article) =>
        set((state) => ({
          articles: [...state.articles, { ...article, id: Date.now().toString() }],
        })),
      updateArticle: (id, article) =>
        set((state) => ({
          articles: state.articles.map((a) =>
            a.id === id ? { ...a, ...article } : a
          ),
        })),
      deleteArticle: (id) =>
        set((state) => ({
          articles: state.articles.filter((a) => a.id !== id),
        })),
      
      // Products
      addProduct: (product) =>
        set((state) => ({
          products: [...state.products, { ...product, id: Date.now().toString() }],
        })),
      updateProduct: (id, product) =>
        set((state) => ({
          products: state.products.map((p) =>
            p.id === id ? { ...p, ...product } : p
          ),
        })),
      deleteProduct: (id) =>
        set((state) => ({
          products: state.products.filter((p) => p.id !== id),
        })),
      
      // Feedbacks
      addFeedback: (feedback) =>
        set((state) => ({
          feedbacks: [...state.feedbacks, {
            ...feedback,
            id: Date.now().toString(),
            date: new Date().toLocaleDateString('fr-FR'),
            approved: false,
          }],
        })),
      approveFeedback: (id) =>
        set((state) => ({
          feedbacks: state.feedbacks.map((f) =>
            f.id === id ? { ...f, approved: true } : f
          ),
        })),
      deleteFeedback: (id) =>
        set((state) => ({
          feedbacks: state.feedbacks.filter((f) => f.id !== id),
        })),
    }),
    {
      name: 'content-storage',
      storage: createJSONStorage(() => localStorage),
    }
  )
);
