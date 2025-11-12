// src/pages/Products.tsx
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ShoppingCart, Package } from "lucide-react";
import { toast } from "sonner";
import { apiClient, Category, Product } from "@/lib/api"; // ← NOUVEL API
import { useCartStore } from "@/stores/useCartStore";

const Products = () => {
  const navigate = useNavigate();
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [selectedCategory, setSelectedCategory] = useState<string>("all");
  const [selectedVariants, setSelectedVariants] = useState<{ [key: string]: string }>({});
  const [loading, setLoading] = useState(true);

  const addToCart = useCartStore(s => s.addToCart);
  const fetchCart = useCartStore(s => s.fetchCart);

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      try {
        const [prods, cats] = await Promise.all([
          apiClient.products.getAll(),
          apiClient.categories.getAll(),
        ]);
        setProducts(prods);
        setCategories(cats);
        await fetchCart();
      } catch {
        toast.error("Erreur chargement");
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [fetchCart]);

  useEffect(() => {
    const loadByCat = async () => {
      setLoading(true);
      try {
        const prods = selectedCategory === "all"
          ? await apiClient.products.getAll()
          : await apiClient.products.getAll(Number(selectedCategory));
        setProducts(prods);
      } finally {
        setLoading(false);
      }
    };
    loadByCat();
  }, [selectedCategory]);

  const handleAddToCart = async (product: Product, e: React.MouseEvent) => {
    e.stopPropagation();
    const variant = product.variants?.find(v => v.id?.toString() === selectedVariants[product.id]) || product.variants?.[0];
    const name = variant?.name || "Standard";
    try {
      await addToCart(product.id, name, 1);
      toast.success("Ajouté !");
    } catch {
      toast.error("Échec");
    }
  };

  if (loading) return <div className="min-h-screen flex items-center justify-center"><Package className="h-12 w-12 animate-spin" /></div>;

  return (
    <div className="min-h-screen flex flex-col">
      <Header />
      <main className="flex-1 py-12">
        <div className="container mx-auto px-4">
          <div className="text-center mb-8">
            <h1 className="text-4xl font-bold mb-4">Nos Produits Bio</h1>
            <p className="text-xl text-muted-foreground">Huiles et miels artisanaux</p>
          </div>

          <div className="flex flex-wrap gap-3 justify-center mb-12">
            <Button variant={selectedCategory === "all" ? "default" : "outline"} onClick={() => setSelectedCategory("all")} className="rounded-full">Tous</Button>
            {categories.map(cat => (
              <Button key={cat.id} variant={selectedCategory === cat.id.toString() ? "default" : "outline"} onClick={() => setSelectedCategory(cat.id.toString())} className="rounded-full">
                {cat.name}
              </Button>
            ))}
          </div>

          {products.length === 0 ? (
            <p className="text-center py-20 text-xl text-muted-foreground">Aucun produit</p>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              {products.map(product => {
                const category = categories.find(c => c.id === product.categoryId);
                const variant = product.variants?.find(v => v.id?.toString() === selectedVariants[product.id]) || product.variants?.[0];
                const price = variant?.price || product.price;

                return (
                  <Card key={product.id} className="overflow-hidden hover:shadow-lg cursor-pointer" onClick={() => navigate(`/product/${product.id}`)}>
                    <CardHeader className="p-0">
                      <div className="aspect-square bg-secondary/20">
                        {product.imageUrl ? (
                          <img src={product.imageUrl} alt={product.name} className="w-full h-full object-cover group-hover:scale-105 transition" />
                        ) : (
                          <div className="flex items-center justify-center h-full"><Package className="h-16 w-16 text-muted-foreground" /></div>
                        )}
                      </div>
                    </CardHeader>
                    <CardContent className="p-4">
                      <div className="flex justify-between mb-2">
                        <CardTitle className="text-lg">{product.name}</CardTitle>
                        {category && <Badge variant="secondary">Bio</Badge>}
                      </div>
                      {product.origin && <p className="text-xs text-muted-foreground mb-2">{product.origin}</p>}
                      <CardDescription className="line-clamp-2 mb-3">{product.description}</CardDescription>

                      {product.variants && product.variants.length > 0 && (
                        <div className="mb-3" onClick={e => e.stopPropagation()}>
                          <p className="text-xs font-semibold mb-2 text-muted-foreground">Format:</p>
                          <div className="flex flex-wrap gap-2">
                            {product.variants.map(v => (
                              <Button
                                key={v.id}
                                size="sm"
                                variant={selectedVariants[product.id] === v.id?.toString() ? "default" : "outline"}
                                onClick={e => { e.stopPropagation(); setSelectedVariants(p => ({ ...p, [product.id]: v.id!.toString() })); }}
                                className="text-xs h-7"
                              >
                                {v.name}
                              </Button>
                            ))}
                          </div>
                        </div>
                      )}

                      <p className="text-2xl font-bold text-accent">{price.toFixed(2)} TND</p>
                    </CardContent>
                    <CardFooter className="p-4 pt-0">
                      <Button onClick={e => handleAddToCart(product, e)} className="w-full">
                        <ShoppingCart className="mr-2 h-4 w-4" /> Ajouter
                      </Button>
                    </CardFooter>
                  </Card>
                );
              })}
            </div>
          )}
        </div>
      </main>
      <Footer />
    </div>
  );
};

export default Products;