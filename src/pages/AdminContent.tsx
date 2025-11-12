import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useAuthStore } from "@/stores/authStore";
import { toast } from "sonner";
import { ShieldCheck, Plus, Trash2, Edit, Save, X, Loader2 } from "lucide-react";
import { adminApi } from "@/lib/Adminapi";

// Types
interface Variant { id?: number; name: string; price: number; }
interface Product {
  id: number;
  name: string;
  description?: string;
  price: number;
  stock: number;
  categoryId: number;
  image?: string;
  variants?: Variant[];
  origin?: string;
}
interface Category { id: number; name: string; description?: string; }
interface Article { id: number; title: string; excerpt: string; content: string; date: string; imageUrl?: string; }
interface Publication { id: number; title: string; location: string; date: string; description: string; imageUrl?: string; }
interface Certificate { id: number; title: string; issuer: string; date: string; description: string; image?: string; }
interface Feedback { id: number; name: string; email: string; date: string; rating: number; comment: string; approved: boolean; }

const AdminContent = () => {
  const navigate = useNavigate();
  const { user, isAuthenticated } = useAuthStore();

  // Local states for data
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [articles, setArticles] = useState<Article[]>([]);
  const [publications, setPublications] = useState<Publication[]>([]);
  const [certificates, setCertificates] = useState<Certificate[]>([]);
  const [feedbacks, setFeedbacks] = useState<Feedback[]>([]);

  const [loading, setLoading] = useState(true);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [showForm, setShowForm] = useState<{ [key: string]: boolean }>({});
  const [productVariants, setProductVariants] = useState<Array<{ id?: number; name: string; price: number }>>([]);
  const [editFormData, setEditFormData] = useState<any>(null);
  const [selectedCategory, setSelectedCategory] = useState<number | null>(null);
  const [selectedCategoryEdit, setSelectedCategoryEdit] = useState<number | null>(null);

  // Article form state
  const [articleForm, setArticleForm] = useState({ title: '', excerpt: '', content: '', date: '', imageUrl: '' });

  // Fetch all data on mount
  useEffect(() => {
    const fetchAllData = async () => {
      if (!isAuthenticated || !user?.isAdmin) return;
      try {
        setLoading(true);
        const [prods, cats, arts, pubs, certs] = await Promise.all([
          adminApi.getProducts(),
          adminApi.getCategories(),
          adminApi.getArticles(),
          adminApi.getPublications(),
          adminApi.getCertificates(),
        ]);
        setProducts(prods || []);
        setCategories(cats || []);
        setArticles(arts || []);
        setPublications(pubs || []);
        setCertificates(certs || []);
      } catch (error) {
        toast.error("Erreur lors du chargement des données");
        console.error(error);
      } finally {
        setLoading(false);
      }
    };
    fetchAllData();
  }, [isAuthenticated, user]);

  if (!isAuthenticated || !user?.isAdmin) {
    toast.error("Accès refusé");
    navigate('/');
    return null;
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="flex flex-col items-center gap-4">
          <Loader2 className="h-8 w-8 animate-spin text-accent" />
          <p>Chargement du contenu...</p>
        </div>
      </div>
    );
  }

  // Helper for appending variants to FormData
  const appendVariantsToFormData = (formData: FormData, variants: Array<{ id?: number; name: string; price: number }>) => {
    variants.forEach((v, i) => {
      if (v.id) formData.append(`variantIds[${i}]`, v.id.toString());
      formData.append(`variantNames[${i}]`, v.name || '');
      formData.append(`variantPrices[${i}]`, (v.price || 0).toString());
    });
  };

  // Refresh functions
  const refreshProducts = async () => {
    try {
      const fetched = await adminApi.getProducts();
      setProducts(fetched || []);
    } catch (error) {
      toast.error("Erreur lors du rafraîchissement des produits");
    }
  };

  const refreshCategories = async () => {
    try {
      const fetched = await adminApi.getCategories();
      setCategories(fetched || []);
    } catch (error) {
      toast.error("Erreur lors du rafraîchissement des catégories");
    }
  };

  const refreshArticles = async () => {
    try {
      const fetched = await adminApi.getArticles();
      setArticles(fetched || []);
    } catch (error) {
      toast.error("Erreur lors du rafraîchissement des articles");
    }
  };

  const refreshPublications = async () => {
    try {
      const fetched = await adminApi.getPublications();
      setPublications(fetched || []);
    } catch (error) {
      toast.error("Erreur lors du rafraîchissement des publications");
    }
  };

  const refreshCertificates = async () => {
    try {
      const fetched = await adminApi.getCertificates();
      setCertificates(fetched || []);
    } catch (error) {
      toast.error("Erreur lors du rafraîchissement des certificats");
    }
  };

  // Handle image upload to base64 for articles
  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>): Promise<string> => {
    return new Promise((resolve) => {
      const file = e.target.files?.[0];
      if (file) {
        const reader = new FileReader();
        reader.onloadend = () => {
          resolve(reader.result as string);
        };
        reader.readAsDataURL(file);
      } else {
        resolve('');
      }
    });
  };

  return (
    <div className="min-h-screen flex flex-col">
      <Header />
      
      <main className="flex-1 py-12">
        <div className="container mx-auto px-4">
          <div className="flex items-center gap-3 mb-8">
            <ShieldCheck className="h-8 w-8 text-accent" />
            <h1 className="text-4xl font-bold">Gestion du Contenu</h1>
          </div>

          <Tabs defaultValue="products" className="space-y-6">
            <TabsList className="grid w-full grid-cols-6">
              <TabsTrigger value="products">Produits ({products.length})</TabsTrigger>
              <TabsTrigger value="articles">Articles ({articles.length})</TabsTrigger>
              <TabsTrigger value="certificates">Certificats ({certificates.length})</TabsTrigger>
              <TabsTrigger value="publications">Publications ({publications.length})</TabsTrigger>
              <TabsTrigger value="categories">Catégories ({categories.length})</TabsTrigger>
              <TabsTrigger value="feedbacks">Avis Clients ({feedbacks.length})</TabsTrigger>
            </TabsList>

            {/* Products Tab */}
            <TabsContent value="products">
              <Card>
                <CardHeader className="flex flex-row items-center justify-between">
                  <CardTitle>Produits</CardTitle>
                  <Button onClick={() => setShowForm({ ...showForm, product: !showForm.product })}>
                    <Plus className="h-4 w-4 mr-2" />
                    Nouveau Produit
                  </Button>
                </CardHeader>
                <CardContent>
                  {showForm.product && (
                    <form onSubmit={async (e) => {
                      e.preventDefault();
                      const formData = new FormData(e.currentTarget);
                      if (!selectedCategory) {
                        toast.error("Veuillez sélectionner une catégorie");
                        return;
                      }
                      formData.append("categoryId", selectedCategory.toString());
                      appendVariantsToFormData(formData, productVariants);
                      
                      try {
                        await adminApi.createProduct(formData);
                        await refreshProducts();
                        toast.success("Produit ajouté");
                        setShowForm({ ...showForm, product: false });
                        setProductVariants([]);
                        setSelectedCategory(null);
                        e.currentTarget.reset();
                      } catch (error) {
                        toast.error("Erreur lors de l'ajout du produit");
                      }
                    }} className="space-y-4 mb-6 p-4 border rounded-lg">
                      <div>
                        <Label htmlFor="prod-name">Nom du produit</Label>
                        <Input id="prod-name" name="name" required />
                      </div>
                      <div>
                        <Label htmlFor="prod-description">Description</Label>
                        <Textarea id="prod-description" name="description" />
                      </div>
                      <div>
                        <Label htmlFor="prod-price">Prix de base (TND)</Label>
                        <Input id="prod-price" name="price" type="number" step="0.01" min="0" required />
                      </div>
                      <div>
                        <Label htmlFor="prod-stock">Stock</Label>
                        <Input id="prod-stock" name="stock" type="number" min="0" required />
                      </div>
                      
                      {/* Variants Section */}
                      <div className="border rounded-lg p-4 space-y-3">
                        <Label>Formats / Variantes (optionnel)</Label>
                        <p className="text-xs text-muted-foreground">Ajoutez différents formats avec leurs prix</p>
                        
                        {productVariants.map((variant, index) => (
                          <div key={index} className="flex gap-2 items-end">
                            <div className="flex-1">
                              <Label className="text-xs">Format</Label>
                              <Input
                                value={variant.name}
                                onChange={(e) => {
                                  const updated = [...productVariants];
                                  updated[index].name = e.target.value;
                                  setProductVariants(updated);
                                }}
                                placeholder="Ex: 500ml"
                              />
                            </div>
                            <div className="flex-1">
                              <Label className="text-xs">Prix (TND)</Label>
                              <Input
                                type="number"
                                step="0.01"
                                min="0"
                                value={variant.price}
                                onChange={(e) => {
                                  const updated = [...productVariants];
                                  updated[index].price = parseFloat(e.target.value) || 0;
                                  setProductVariants(updated);
                                }}
                                placeholder="22.00"
                              />
                            </div>
                            <Button
                              type="button"
                              size="sm"
                              variant="destructive"
                              onClick={() => {
                                setProductVariants(productVariants.filter((_, i) => i !== index));
                              }}
                            >
                              <Trash2 className="h-4 w-4" />
                            </Button>
                          </div>
                        ))}
                        
                        <Button
                          type="button"
                          size="sm"
                          variant="outline"
                          onClick={() => setProductVariants([...productVariants, { name: '', price: 0 }])}
                        >
                          <Plus className="h-4 w-4 mr-2" />
                          Ajouter un format
                        </Button>
                      </div>
                      
                      <div>
                        <Label htmlFor="prod-category">Catégorie</Label>
                        <Select value={selectedCategory?.toString() || ''} onValueChange={(value) => setSelectedCategory(parseInt(value) || null)} required>
                          <SelectTrigger className="w-full">
                            <SelectValue placeholder="Sélectionner une catégorie" />
                          </SelectTrigger>
                          <SelectContent>
                            {categories.map((cat) => (
                              <SelectItem key={cat.id} value={cat.id.toString()}>{cat.name}</SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>
                      <div>
                        <Label htmlFor="prod-origin">Origine (optionnel)</Label>
                        <Input id="prod-origin" name="origin" placeholder="Ex: Sélection France" />
                      </div>
                      <div>
                        <Label htmlFor="prod-image">Image du produit</Label>
                        <Input id="prod-image" name="image" type="file" accept="image/*" />
                      </div>
                      <div className="flex gap-2">
                        <Button type="submit">Ajouter</Button>
                        <Button type="button" variant="outline" onClick={() => {
                          setShowForm({ ...showForm, product: false });
                          setProductVariants([]);
                          setSelectedCategory(null);
                        }}>
                          Annuler
                        </Button>
                      </div>
                    </form>
                  )}

                  <div className="space-y-4">
                    {products.map((product) => {
                      const category = categories.find(c => c.id === product.categoryId);
                      const isEditing = editingId === product.id;
                      
                      if (isEditing) {
                        return (
                          <form key={product.id} onSubmit={async (e) => {
                            e.preventDefault();
                            const formData = new FormData(e.currentTarget);
                            if (!selectedCategoryEdit) {
                              toast.error("Veuillez sélectionner une catégorie");
                              return;
                            }
                            formData.append('categoryId', selectedCategoryEdit.toString());
                            appendVariantsToFormData(formData, productVariants);
                            
                            try {
                              await adminApi.updateProduct(product.id, formData);
                              await refreshProducts();
                              toast.success("Produit modifié");
                              setEditingId(null);
                              setEditFormData(null);
                              setProductVariants([]);
                              setSelectedCategoryEdit(null);
                            } catch (error) {
                              toast.error("Erreur lors de la modification du produit");
                            }
                          }} className="space-y-4 p-4 border rounded-lg bg-muted/30">
                            <div>
                              <Label>Nom du produit</Label>
                              <Input name="name" defaultValue={editFormData?.name || ''} required />
                            </div>
                            <div>
                              <Label>Description</Label>
                              <Textarea name="description" defaultValue={editFormData?.description || ''} />
                            </div>
                            <div>
                              <Label>Prix de base (TND)</Label>
                              <Input name="price" type="number" step="0.01" min="0" defaultValue={editFormData?.price || ''} required />
                            </div>
                            <div>
                              <Label>Stock</Label>
                              <Input name="stock" type="number" min="0" defaultValue={editFormData?.stock || ''} required />
                            </div>
                            <div className="border rounded-lg p-4 space-y-3">
                              <Label>Formats / Variantes</Label>
                              {productVariants.map((variant, index) => (
                                <div key={index} className="flex gap-2 items-end">
                                  <div className="flex-1">
                                    <Input
                                      value={variant.name}
                                      onChange={(e) => {
                                        const updated = [...productVariants];
                                        updated[index].name = e.target.value;
                                        setProductVariants(updated);
                                      }}
                                      placeholder="Ex: 500ml"
                                    />
                                  </div>
                                  <div className="flex-1">
                                    <Input
                                      type="number"
                                      step="0.01"
                                      min="0"
                                      value={variant.price}
                                      onChange={(e) => {
                                        const updated = [...productVariants];
                                        updated[index].price = parseFloat(e.target.value) || 0;
                                        setProductVariants(updated);
                                      }}
                                    />
                                  </div>
                                  <Button
                                    type="button"
                                    size="sm"
                                    variant="destructive"
                                    onClick={() => {
                                      setProductVariants(productVariants.filter((_, i) => i !== index));
                                    }}
                                  >
                                    <Trash2 className="h-4 w-4" />
                                  </Button>
                                </div>
                              ))}
                              <Button
                                type="button"
                                size="sm"
                                variant="outline"
                                onClick={() => setProductVariants([...productVariants, { name: '', price: 0 }])}
                              >
                                <Plus className="h-4 w-4 mr-2" />
                                Ajouter un format
                              </Button>
                            </div>
                            <div>
                              <Label>Catégorie</Label>
                              <Select value={selectedCategoryEdit?.toString() || ''} onValueChange={(value) => setSelectedCategoryEdit(parseInt(value) || null)} required>
                                <SelectTrigger className="w-full">
                                  <SelectValue placeholder="Sélectionner une catégorie" />
                                </SelectTrigger>
                                <SelectContent>
                                  {categories.map((cat) => (
                                    <SelectItem key={cat.id} value={cat.id.toString()}>{cat.name}</SelectItem>
                                  ))}
                                </SelectContent>
                              </Select>
                            </div>
                            <div>
                              <Label>Origine (optionnel)</Label>
                              <Input name="origin" defaultValue={editFormData?.origin || ''} />
                            </div>
                            <div>
                              <Label>Image (laisser vide pour conserver)</Label>
                              <Input name="image" type="file" accept="image/*" />
                            </div>
                            <div className="flex gap-2">
                              <Button type="submit">
                                <Save className="h-4 w-4 mr-2" />
                                Enregistrer
                              </Button>
                              <Button type="button" variant="outline" onClick={() => {
                                setEditingId(null);
                                setEditFormData(null);
                                setProductVariants([]);
                                setSelectedCategoryEdit(null);
                              }}>
                                <X className="h-4 w-4 mr-2" />
                                Annuler
                              </Button>
                            </div>
                          </form>
                        );
                      }
                      
                      return (
                        <div key={product.id} className="border rounded-lg p-4">
                          <div className="flex justify-between items-start gap-4">
                            {product.image && (
                              <img src={product.image} alt={product.name} className="w-24 h-24 object-cover rounded" />
                            )}
                            <div className="flex-1">
                              <h3 className="font-semibold text-lg">{product.name}</h3>
                              <p className="text-sm text-muted-foreground">
                                {category?.name} • {product.price} TND • Stock: {product.stock}
                              </p>
                              {product.origin && <p className="text-sm text-muted-foreground">Origine: {product.origin}</p>}
                              <p className="text-sm mt-1">{product.description}</p>
                              {product.variants && product.variants.length > 0 && (
                                <p className="text-xs text-muted-foreground mt-1">Variantes: {product.variants.map(v => `${v.name} (${v.price} TND)`).join(', ')}</p>
                              )}
                            </div>
                            <div className="flex gap-2">
                              <Button size="sm" variant="outline" onClick={() => {
                                setEditingId(product.id);
                                setEditFormData(product);
                                setProductVariants(product.variants ? product.variants.map(v => ({ id: v.id, name: v.name, price: v.price })) : []);
                                setSelectedCategoryEdit(product.categoryId);
                              }}>
                                <Edit className="h-4 w-4" />
                              </Button>
                              <Button size="sm" variant="destructive" onClick={async () => {
                                if (confirm("Êtes-vous sûr de vouloir supprimer ce produit ?")) {
                                  try {
                                    await adminApi.deleteProduct(product.id);
                                    await refreshProducts();
                                    toast.success("Produit supprimé");
                                  } catch (error) {
                                    toast.error("Erreur lors de la suppression du produit");
                                  }
                                }
                              }}>
                                <Trash2 className="h-4 w-4" />
                              </Button>
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            {/* Articles Tab */}
         {/* Articles Tab */}
<TabsContent value="articles">
  <Card>
    <CardHeader className="flex flex-row items-center justify-between">
      <CardTitle>Articles</CardTitle>
      <Button onClick={() => setShowForm({ ...showForm, article: !showForm.article })}>
        <Plus className="h-4 w-4 mr-2" />
        Nouvel Article
      </Button>
    </CardHeader>
    <CardContent>
      {/* Formulaire de création d'article */}
      {showForm.article && (
        <form
          onSubmit={async (e) => {
            e.preventDefault();
            const formData = new FormData(e.currentTarget);

            try {
              await adminApi.createArticle(formData);
              await refreshArticles();
              toast.success("Article ajouté avec succès");
              setShowForm({ ...showForm, article: false });
              e.currentTarget.reset();
            } catch (error) {
              toast.error("Erreur lors de l'ajout de l'article");
            }
          }}
          className="space-y-4 mb-6 p-4 border rounded-lg bg-muted/20"
        >
          <div>
            <Label htmlFor="article-title">Titre</Label>
            <Input id="article-title" name="title" required placeholder="Mon super article" />
          </div>
          <div>
            <Label htmlFor="article-summary">Résumé (extrait)</Label>
            <Textarea
              id="article-summary"
              name="summary"
              required
              placeholder="Un résumé court affiché en liste..."
              rows={2}
            />
          </div>
          <div>
            <Label htmlFor="article-content">Contenu complet</Label>
            <Textarea
              id="article-content"
              name="content"
              required
              placeholder="Contenu détaillé de l'article..."
              rows={6}
            />
          </div>
          <div>
            <Label htmlFor="article-date">Date de publication</Label>
            <Input id="article-date" name="date" type="date" required />
          </div>
          <div>
            <Label htmlFor="article-image">Image de l'article</Label>
            <Input id="article-image" name="image" type="file" accept="image/*" />
          </div>
          <div className="flex gap-2">
            <Button type="submit">
              <Save className="h-4 w-4 mr-2" />
              Publier
            </Button>
            <Button
              type="button"
              variant="outline"
              onClick={() => setShowForm({ ...showForm, article: false })}
            >
              <X className="h-4 w-4 mr-2" />
              Annuler
            </Button>
          </div>
        </form>
      )}

      {/* Liste des articles */}
      <div className="space-y-4">
        {articles.length === 0 ? (
          <p className="text-center text-muted-foreground py-8">Aucun article pour le moment.</p>
        ) : (
          articles.map((article) => {
            const isEditing = editingId === article.id;

            if (isEditing) {
              return (
                <form
                  key={article.id}
                  onSubmit={async (e) => {
                    e.preventDefault();
                    const formData = new FormData(e.currentTarget);

                    try {
                      await adminApi.updateArticle(article.id, formData);
                      await refreshArticles();
                      toast.success("Article modifié avec succès");
                      setEditingId(null);
                      setEditFormData(null);
                    } catch (error) {
                      toast.error("Erreur lors de la modification");
                    }
                  }}
                  className="space-y-4 p-4 border rounded-lg bg-muted/30"
                >
                  <div>
                    <Label>Titre</Label>
                    <Input name="title" defaultValue={editFormData?.title || ''} required />
                  </div>
                  <div>
                    <Label>Résumé</Label>
                    <Textarea
                      name="summary"
                      defaultValue={editFormData?.summary || ''}
                      required
                      rows={2}
                    />
                  </div>
                  <div>
                    <Label>Contenu</Label>
                    <Textarea
                      name="content"
                      defaultValue={editFormData?.content || ''}
                      required
                      rows={6}
                    />
                  </div>
                  <div>
                    <Label>Date</Label>
                    <Input
                      name="date"
                      type="date"
                      defaultValue={editFormData?.date || ''}
                      required
                    />
                  </div>
                  <div>
                    <Label>Image (laisser vide pour conserver)</Label>
                    <Input name="image" type="file" accept="image/*" />
                  </div>
                  <div className="flex gap-2">
                    <Button type="submit">
                      <Save className="h-4 w-4 mr-2" />
                      Enregistrer
                    </Button>
                    <Button
                      type="button"
                      variant="outline"
                      onClick={() => {
                        setEditingId(null);
                        setEditFormData(null);
                      }}
                    >
                      <X className="h-4 w-4 mr-2" />
                      Annuler
                    </Button>
                  </div>
                </form>
              );
            }

            return (
              <div key={article.id} className="border rounded-lg p-4">
                <div className="flex justify-between items-start gap-4">
                  {article.imageUrl && (
                    <img
                      src={article.imageUrl}
                      alt={article.title}
                      className="w-24 h-24 object-cover rounded"
                    />
                  )}
                  <div className="flex-1">
                    <h3 className="font-semibold text-lg">{article.title}</h3>
                    <p className="text-sm text-muted-foreground">{article.date}</p>
                    <p className="text-sm mt-1 line-clamp-2">{article.summary}</p>
                  </div>
                  <div className="flex gap-2">
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => {
                        setEditingId(article.id);
                        setEditFormData(article);
                      }}
                    >
                      <Edit className="h-4 w-4" />
                    </Button>
                    <Button
                      size="sm"
                      variant="destructive"
                      onClick={async () => {
                        if (confirm("Supprimer cet article ?")) {
                          try {
                            await adminApi.deleteArticle(article.id);
                            await refreshArticles();
                            toast.success("Article supprimé");
                          } catch (error) {
                            toast.error("Erreur lors de la suppression");
                          }
                        }
                      }}
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>
    </CardContent>
  </Card>
</TabsContent>
            {/* Certificates Tab */}
            <TabsContent value="certificates">
              <Card>
                <CardHeader className="flex flex-row items-center justify-between">
                  <CardTitle>Certificats</CardTitle>
                  <Button onClick={() => setShowForm({ ...showForm, certificate: !showForm.certificate })}>
                    <Plus className="h-4 w-4 mr-2" />
                    Nouveau Certificat
                  </Button>
                </CardHeader>
                <CardContent>
                  {showForm.certificate && (
                    <form onSubmit={async (e) => {
                      e.preventDefault();
                      const formData = new FormData(e.currentTarget);
                      
                      try {
                        await adminApi.createCertificate(formData);
                        await refreshCertificates();
                        toast.success("Certificat ajouté");
                        setShowForm({ ...showForm, certificate: false });
                        e.currentTarget.reset();
                      } catch (error) {
                        toast.error("Erreur lors de l'ajout du certificat");
                      }
                    }} className="space-y-4 mb-6 p-4 border rounded-lg">
                      <div>
                        <Label htmlFor="cert-title">Titre</Label>
                        <Input id="cert-title" name="title" required />
                      </div>
                      <div>
                        <Label htmlFor="cert-issuer">Émetteur</Label>
                        <Input id="cert-issuer" name="issuer" required />
                      </div>
                      <div>
                        <Label htmlFor="cert-date">Date</Label>
                        <Input id="cert-date" name="date" type="date" required />
                      </div>
                      <div>
                        <Label htmlFor="cert-description">Description</Label>
                        <Textarea id="cert-description" name="description" required />
                      </div>
                      <div>
                        <Label htmlFor="cert-image">Image</Label>
                        <Input id="cert-image" name="image" type="file" accept="image/*" />
                      </div>
                      <div className="flex gap-2">
                        <Button type="submit">Ajouter</Button>
                        <Button type="button" variant="outline" onClick={() => setShowForm({ ...showForm, certificate: false })}>
                          Annuler
                        </Button>
                      </div>
                    </form>
                  )}

                  <div className="space-y-4">
                    {certificates.map((cert) => {
                      const isEditing = editingId === cert.id;
                      
                      if (isEditing) {
                        return (
                          <form key={cert.id} onSubmit={async (e) => {
                            e.preventDefault();
                            const formData = new FormData(e.currentTarget);
                            
                            try {
                              await adminApi.updateCertificate(cert.id, formData);
                              await refreshCertificates();
                              toast.success("Certificat modifié");
                              setEditingId(null);
                              setEditFormData(null);
                            } catch (error) {
                              toast.error("Erreur lors de la modification du certificat");
                            }
                          }} className="space-y-4 p-4 border rounded-lg bg-muted/30">
                            <div>
                              <Label>Titre</Label>
                              <Input name="title" defaultValue={editFormData?.title || ''} required />
                            </div>
                            <div>
                              <Label>Émetteur</Label>
                              <Input name="issuer" defaultValue={editFormData?.issuer || ''} required />
                            </div>
                            <div>
                              <Label>Date</Label>
                              <Input name="date" type="date" defaultValue={editFormData?.date || ''} required />
                            </div>
                            <div>
                              <Label>Description</Label>
                              <Textarea name="description" defaultValue={editFormData?.description || ''} required />
                            </div>
                            <div>
                              <Label>Image (laisser vide pour conserver)</Label>
                              <Input name="image" type="file" accept="image/*" />
                            </div>
                            <div className="flex gap-2">
                              <Button type="submit">
                                <Save className="h-4 w-4 mr-2" />
                                Enregistrer
                              </Button>
                              <Button type="button" variant="outline" onClick={() => {
                                setEditingId(null);
                                setEditFormData(null);
                              }}>
                                <X className="h-4 w-4 mr-2" />
                                Annuler
                              </Button>
                            </div>
                          </form>
                        );
                      }
                      
                      return (
                        <div key={cert.id} className="border rounded-lg p-4">
                          <div className="flex justify-between items-start gap-4">
                            {cert.image && (
                              <img src={cert.image} alt={cert.title} className="w-24 h-24 object-cover rounded" />
                            )}
                            <div className="flex-1">
                              <h3 className="font-semibold text-lg">{cert.title}</h3>
                              <p className="text-sm text-muted-foreground">{cert.issuer} - {cert.date}</p>
                              <p className="text-sm mt-2">{cert.description}</p>
                            </div>
                            <div className="flex gap-2">
                              <Button size="sm" variant="outline" onClick={() => {
                                setEditingId(cert.id);
                                setEditFormData(cert);
                              }}>
                                <Edit className="h-4 w-4" />
                              </Button>
                              <Button size="sm" variant="destructive" onClick={async () => {
                                if (confirm("Êtes-vous sûr ?")) {
                                  try {
                                    await adminApi.deleteCertificate(cert.id);
                                    await refreshCertificates();
                                    toast.success("Certificat supprimé");
                                  } catch (error) {
                                    toast.error("Erreur lors de la suppression du certificat");
                                  }
                                }
                              }}>
                                <Trash2 className="h-4 w-4" />
                              </Button>
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            {/* Publications Tab */}
            <TabsContent value="publications">
              <Card>
                <CardHeader className="flex flex-row items-center justify-between">
                  <CardTitle>Publications</CardTitle>
                  <Button onClick={() => setShowForm({ ...showForm, publication: !showForm.publication })}>
                    <Plus className="h-4 w-4 mr-2" />
                    Nouvelle Publication
                  </Button>
                </CardHeader>
                <CardContent>
                  {showForm.publication && (
                    <form onSubmit={async (e) => {
                      e.preventDefault();
                      const formData = new FormData(e.currentTarget);
                      
                      try {
                        await adminApi.createPublication(formData);
                        await refreshPublications();
                        toast.success("Publication ajoutée");
                        setShowForm({ ...showForm, publication: false });
                        e.currentTarget.reset();
                      } catch (error) {
                        toast.error("Erreur lors de l'ajout de la publication");
                      }
                    }} className="space-y-4 mb-6 p-4 border rounded-lg">
                      <div>
                        <Label htmlFor="pub-title">Titre</Label>
                        <Input id="pub-title" name="title" required />
                      </div>
                      <div>
                        <Label htmlFor="pub-location">Lieu</Label>
                        <Input id="pub-location" name="location" required />
                      </div>
                      <div>
                        <Label htmlFor="pub-date">Date</Label>
                        <Input id="pub-date" name="date" type="date" required />
                      </div>
                      <div>
                        <Label htmlFor="pub-description">Description</Label>
                        <Textarea id="pub-description" name="description" required />
                      </div>
                      <div>
                        <Label htmlFor="pub-image">Image</Label>
                        <Input id="pub-image" name="image" type="file" accept="image/*" />
                      </div>
                      <div className="flex gap-2">
                        <Button type="submit">Ajouter</Button>
                        <Button type="button" variant="outline" onClick={() => setShowForm({ ...showForm, publication: false })}>
                          Annuler
                        </Button>
                      </div>
                    </form>
                  )}

                  <div className="space-y-4">
                    {publications.map((pub) => {
                      const isEditing = editingId === pub.id;
                      
                      if (isEditing) {
                        return (
                          <form key={pub.id} onSubmit={async (e) => {
                            e.preventDefault();
                            const formData = new FormData(e.currentTarget);
                            
                            try {
                              await adminApi.updatePublication(pub.id, formData);
                              await refreshPublications();
                              toast.success("Publication modifiée");
                              setEditingId(null);
                              setEditFormData(null);
                            } catch (error) {
                              toast.error("Erreur lors de la modification de la publication");
                            }
                          }} className="space-y-4 p-4 border rounded-lg bg-muted/30">
                            <div>
                              <Label>Titre</Label>
                              <Input name="title" defaultValue={editFormData?.title || ''} required />
                            </div>
                            <div>
                              <Label>Lieu</Label>
                              <Input name="location" defaultValue={editFormData?.location || ''} required />
                            </div>
                            <div>
                              <Label>Date</Label>
                              <Input name="date" type="date" defaultValue={editFormData?.date || ''} required />
                            </div>
                            <div>
                              <Label>Description</Label>
                              <Textarea name="description" defaultValue={editFormData?.description || ''} required />
                            </div>
                            <div>
                              <Label>Image (laisser vide pour conserver)</Label>
                              <Input name="image" type="file" accept="image/*" />
                            </div>
                            <div className="flex gap-2">
                              <Button type="submit">
                                <Save className="h-4 w-4 mr-2" />
                                Enregistrer
                              </Button>
                              <Button type="button" variant="outline" onClick={() => {
                                setEditingId(null);
                                setEditFormData(null);
                              }}>
                                <X className="h-4 w-4 mr-2" />
                                Annuler
                              </Button>
                            </div>
                          </form>
                        );
                      }
                      
                      return (
                        <div key={pub.id} className="border rounded-lg p-4">
                          <div className="flex justify-between items-start gap-4">
                            {pub.imageUrl && (
                              <img src={pub.imageUrl} alt={pub.title} className="w-24 h-24 object-cover rounded" />
                            )}
                            <div className="flex-1">
                              <h3 className="font-semibold text-lg">{pub.title}</h3>
                              <p className="text-sm text-muted-foreground">{pub.location} - {pub.date}</p>
                              <p className="text-sm mt-2">{pub.description}</p>
                            </div>
                            <div className="flex gap-2">
                              <Button size="sm" variant="outline" onClick={() => {
                                setEditingId(pub.id);
                                setEditFormData(pub);
                              }}>
                                <Edit className="h-4 w-4" />
                              </Button>
                              <Button size="sm" variant="destructive" onClick={async () => {
                                if (confirm("Êtes-vous sûr ?")) {
                                  try {
                                    await adminApi.deletePublication(pub.id);
                                    await refreshPublications();
                                    toast.success("Publication supprimée");
                                  } catch (error) {
                                    toast.error("Erreur lors de la suppression de la publication");
                                  }
                                }
                              }}>
                                <Trash2 className="h-4 w-4" />
                              </Button>
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            {/* Categories Tab */}
            <TabsContent value="categories">
              <Card>
                <CardHeader className="flex flex-row items-center justify-between">
                  <CardTitle>Catégories</CardTitle>
                  <Button onClick={() => setShowForm({ ...showForm, category: !showForm.category })}>
                    <Plus className="h-4 w-4 mr-2" />
                    Nouvelle Catégorie
                  </Button>
                </CardHeader>
                <CardContent>
                  {showForm.category && (
                    <form onSubmit={async (e) => {
                      e.preventDefault();
                      const formData = new FormData(e.currentTarget);
                      const data = {
                        name: formData.get('name') as string,
                        description: formData.get('description') as string || undefined,
                      };
                      
                      try {
                        await adminApi.createCategory(data);
                        await refreshCategories();
                        toast.success("Catégorie ajoutée");
                        setShowForm({ ...showForm, category: false });
                        e.currentTarget.reset();
                      } catch (error) {
                        toast.error("Erreur lors de l'ajout de la catégorie");
                      }
                    }} className="space-y-4 mb-6 p-4 border rounded-lg">
                      <div>
                        <Label htmlFor="cat-name">Nom</Label>
                        <Input id="cat-name" name="name" required />
                      </div>
                      <div>
                        <Label htmlFor="cat-description">Description</Label>
                        <Textarea id="cat-description" name="description" />
                      </div>
                      <div className="flex gap-2">
                        <Button type="submit">Ajouter</Button>
                        <Button type="button" variant="outline" onClick={() => setShowForm({ ...showForm, category: false })}>
                          Annuler
                        </Button>
                      </div>
                    </form>
                  )}

                  <div className="space-y-4">
                    {categories.map((cat) => {
                      const isEditing = editingId === cat.id;
                      
                      if (isEditing) {
                        return (
                          <form key={cat.id} onSubmit={async (e) => {
                            e.preventDefault();
                            const formData = new FormData(e.currentTarget);
                            const data = {
                              name: formData.get('name') as string,
                              description: formData.get('description') as string || undefined,
                            };
                            
                            try {
                              await adminApi.updateCategory(cat.id, data);
                              await refreshCategories();
                              toast.success("Catégorie modifiée");
                              setEditingId(null);
                              setEditFormData(null);
                            } catch (error) {
                              toast.error("Erreur lors de la modification de la catégorie");
                            }
                          }} className="space-y-4 p-4 border rounded-lg bg-muted/30">
                            <div>
                              <Label>Nom</Label>
                              <Input name="name" defaultValue={editFormData?.name || ''} required />
                            </div>
                            <div>
                              <Label>Description</Label>
                              <Textarea name="description" defaultValue={editFormData?.description || ''} />
                            </div>
                            <div className="flex gap-2">
                              <Button type="submit">
                                <Save className="h-4 w-4 mr-2" />
                                Enregistrer
                              </Button>
                              <Button type="button" variant="outline" onClick={() => {
                                setEditingId(null);
                                setEditFormData(null);
                              }}>
                                <X className="h-4 w-4 mr-2" />
                                Annuler
                              </Button>
                            </div>
                          </form>
                        );
                      }
                      
                      return (
                        <div key={cat.id} className="border rounded-lg p-4">
                          <div className="flex justify-between items-start">
                            <div>
                              <h3 className="font-semibold text-lg">{cat.name}</h3>
                              <p className="text-sm text-muted-foreground">{cat.description}</p>
                            </div>
                            <div className="flex gap-2">
                              <Button size="sm" variant="outline" onClick={() => {
                                setEditingId(cat.id);
                                setEditFormData(cat);
                              }}>
                                <Edit className="h-4 w-4" />
                              </Button>
                              <Button size="sm" variant="destructive" onClick={async () => {
                                if (confirm("Êtes-vous sûr ?")) {
                                  try {
                                    await adminApi.deleteCategory(cat.id);
                                    await refreshCategories();
                                    toast.success("Catégorie supprimée");
                                  } catch (error) {
                                    toast.error("Erreur lors de la suppression de la catégorie");
                                  }
                                }
                              }}>
                                <Trash2 className="h-4 w-4" />
                              </Button>
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            {/* Feedbacks Tab */}
            <TabsContent value="feedbacks">
              <Card>
                <CardHeader>
                  <CardTitle>Avis Clients</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <h3 className="font-semibold">Avis en Attente ({feedbacks.filter(f => !f.approved).length})</h3>
                    {feedbacks.filter(f => !f.approved).length === 0 ? (
                      <p className="text-muted-foreground text-center py-8">Aucun avis en attente de validation</p>
                    ) : (
                      feedbacks.filter(f => !f.approved).map((feedback) => (
                        <div key={feedback.id} className="border rounded-lg p-4">
                          <div className="flex items-start justify-between mb-3">
                            <div>
                              <p className="font-semibold">{feedback.name}</p>
                              <p className="text-sm text-muted-foreground">{feedback.email}</p>
                              <p className="text-xs text-muted-foreground mt-1">{feedback.date}</p>
                            </div>
                            <div className="flex items-center gap-1">
                              {[...Array(feedback.rating)].map((_, i) => (
                                <span key={i} className="text-accent">★</span>
                              ))}
                            </div>
                          </div>
                          <p className="text-sm mb-4">{feedback.comment}</p>
                          <div className="flex gap-2">
                            <Button 
                              size="sm"
                              onClick={async () => {
                                try {
                                  await adminApi.approveFeedback(feedback.id);
                                  toast.success("Avis approuvé");
                                } catch (error) {
                                  toast.error("Erreur lors de l'approbation de l'avis");
                                }
                              }}
                            >
                              Approuver
                            </Button>
                            <Button 
                              size="sm" 
                              variant="destructive"
                              onClick={async () => {
                                if (confirm("Êtes-vous sûr ?")) {
                                  try {
                                    await adminApi.deleteFeedback(feedback.id);
                                    toast.success("Avis supprimé");
                                  } catch (error) {
                                    toast.error("Erreur lors de la suppression de l'avis");
                                  }
                                }
                              }}
                            >
                              <Trash2 className="h-4 w-4" />
                            </Button>
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                  
                  <div className="mt-8 space-y-4">
                    <h3 className="font-semibold">Avis Approuvés ({feedbacks.filter(f => f.approved).length})</h3>
                    {feedbacks.filter(f => f.approved).length === 0 ? (
                      <p className="text-muted-foreground text-center py-4">Aucun avis approuvé</p>
                    ) : (
                      feedbacks.filter(f => f.approved).map((feedback) => (
                        <div key={feedback.id} className="border rounded-lg p-3 bg-muted/30">
                          <div className="flex items-start justify-between">
                            <div className="flex-1">
                              <p className="font-semibold text-sm">{feedback.name}</p>
                              <p className="text-xs text-muted-foreground">{feedback.date}</p>
                              <p className="text-sm mt-1">{feedback.comment}</p>
                              <div className="flex items-center gap-1 mt-1">
                                {[...Array(feedback.rating)].map((_, i) => (
                                  <span key={i} className="text-accent">★</span>
                                ))}
                              </div>
                            </div>
                            <Button 
                              size="sm" 
                              variant="ghost"
                              onClick={async () => {
                                if (confirm("Êtes-vous sûr ?")) {
                                  try {
                                    await adminApi.deleteFeedback(feedback.id);
                                    toast.success("Avis supprimé");
                                  } catch (error) {
                                    toast.error("Erreur lors de la suppression de l'avis");
                                  }
                                }
                              }}
                            >
                              <Trash2 className="h-4 w-4" />
                            </Button>
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>
        </div>
      </main>
      
      <Footer />
    </div>
  );
};

export default AdminContent;