// src/pages/Index.tsx
import { useQuery } from "@tanstack/react-query";
import { Header } from "@/components/Header";
import { Hero } from "@/components/Hero";
import { Features } from "@/components/Features";
import { Articles } from "@/components/Articles";
import { Certificates } from "@/components/Certificates";
import { Publications } from "@/components/Publications";
import { Testimonials } from "@/components/Testimonials";
import { Footer } from "@/components/Footer";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ShoppingCart, Package } from "lucide-react";
import { toast } from "sonner";
import { apiClient, Product, Category } from "@/lib/api";
import { useCartStore } from "@/stores/useCartStore";
import { useNavigate } from "react-router-dom";
import { useState } from "react";

const Index = () => {
  const navigate = useNavigate();
  const addToCart = useCartStore(s => s.addToCart);

  const [selectedVariants, setSelectedVariants] = useState<{ [key: string]: string }>({});

  // Charger produits + catégories
  const { data: allProducts = [], isLoading: loadingProducts } = useQuery({
    queryKey: ['products'],
    queryFn: () => apiClient.products.getAll(),
  });

  const { data: categories = [] } = useQuery({
    queryKey: ['categories'],
    queryFn: () => apiClient.categories.getAll(),
  });

  const featuredProducts = allProducts.slice(0, 3);

  const handleAddToCart = async (product: Product, e: React.MouseEvent) => {
    e.stopPropagation();
    const variant = product.variants?.find(v => v.id?.toString() === selectedVariants[product.id]) || product.variants?.[0];
    const name = variant?.name || "Standard";
    try {
      await addToCart(product.id, name, 1);
      toast.success("Ajouté au panier !");
    } catch {
      toast.error("Échec de l'ajout");
    }
  };

  if (loadingProducts) {
    return (
      <div className="min-h-screen flex flex-col">
        <Header />
        <div className="flex-1 flex items-center justify-center">
          <Package className="h-12 w-12 animate-spin text-accent" />
        </div>
        <Footer />
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col">
      <Header />
      <Hero />
      <Features />

      {/* === SECTION PRODUITS (3 cartes IDENTIQUES à Products.tsx) === */}
      <section id="products" className="py-16 bg-background">
        <div className="container mx-auto px-4">
          <div className="text-center mb-12">
            <h2 className="text-4xl font-bold mb-4">Nos Produits</h2>
            <p className="text-xl text-muted-foreground">
              Découvrez notre sélection de produits artisanaux
            </p>
          </div>

          {featuredProducts.length === 0 ? (
            <div className="text-center py-20">
              <p className="text-xl text-muted-foreground">Aucun produit disponible</p>
            </div>
          ) : (
            <>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 max-w-6xl mx-auto">
                {featuredProducts.map((product) => {
                  const category = categories.find(c => c.id === product.categoryId);
                  const variant = product.variants?.find(v => v.id?.toString() === selectedVariants[product.id]) || product.variants?.[0];
                  const price = variant?.price || product.price;

                  return (
                    <Card
                      key={product.id}
                      className="overflow-hidden hover:shadow-lg cursor-pointer"
                      onClick={() => navigate(`/product/${product.id}`)}
                    >
                      <CardHeader className="p-0">
                        <div className="aspect-square bg-secondary/20">
                          {product.imageUrl ? (
                            <img
                              src={product.imageUrl}
                              alt={product.name}
                              className="w-full h-full object-cover group-hover:scale-105 transition"
                            />
                          ) : (
                            <div className="flex items-center justify-center h-full">
                              <Package className="h-16 w-16 text-muted-foreground" />
                            </div>
                          )}
                        </div>
                      </CardHeader>

                      <CardContent className="p-4">
                        <div className="flex justify-between mb-2">
                          <CardTitle className="text-lg">{product.name}</CardTitle>
                          {category && <Badge variant="secondary">Bio</Badge>}
                        </div>

                        {product.origin && (
                          <p className="text-xs text-muted-foreground mb-2">{product.origin}</p>
                        )}

                        <CardDescription className="line-clamp-2 mb-3">
                          {product.description}
                        </CardDescription>

                        {/* === SÉLECTEUR DE VARIANTES (comme dans Products.tsx) === */}
                        {product.variants && product.variants.length > 0 && (
                          <div className="mb-3" onClick={e => e.stopPropagation()}>
                            <p className="text-xs font-semibold mb-2 text-muted-foreground">Format:</p>
                            <div className="flex flex-wrap gap-2">
                              {product.variants.map((v) => (
                                <Button
                                  key={v.id}
                                  size="sm"
                                  variant={selectedVariants[product.id] === v.id?.toString() ? "default" : "outline"}
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    setSelectedVariants(p => ({ ...p, [product.id]: v.id!.toString() }));
                                  }}
                                  className="text-xs h-7"
                                >
                                  {v.name}
                                </Button>
                              ))}
                            </div>
                          </div>
                        )}

                        <p className="text-2xl font-bold text-accent">
                          {price.toFixed(2)} TND
                        </p>
                      </CardContent>

                      <CardFooter className="p-4 pt-0">
                        <Button
                          onClick={(e) => handleAddToCart(product, e)}
                          className="w-full"
                        >
                          <ShoppingCart className="mr-2 h-4 w-4" />
                          Ajouter
                        </Button>
                      </CardFooter>
                    </Card>
                  );
                })}
              </div>

              <div className="flex justify-center mt-12">
                <Button size="lg" onClick={() => navigate("/products")}>
                  Voir tous les produits
                </Button>
              </div>
            </>
          )}
        </div>
      </section>

      <Articles />
      <Certificates />
      <Publications />
      <Testimonials />
      <Footer />
    </div>
  );
};

export default Index;