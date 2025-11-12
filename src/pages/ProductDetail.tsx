// src/pages/ProductDetail.tsx
import { useParams, useNavigate } from "react-router-dom";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import { Loader2, ShoppingCart, ArrowLeft, Package } from "lucide-react";
import { useEffect, useState } from "react";
import axios from "axios";
import { useCartStore } from "@/stores/useCartStore";

// === Types ===
interface Variant {
  id?: number;
  name: string;
  price: number;
}

interface Product {
  id: number;
  name: string;
  description?: string;
  price: number;
  imageUrl?: string;
  origin?: string;
  variants?: Variant[];
}

// === Composant ===
const ProductDetail = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const addToCart = useCartStore((state) => state.addToCart);
  const itemCount = useCartStore((state) => state.itemCount); // Sélecteur pour itemCount
  const total = useCartStore((state) => state.total); // Sélecteur pour total

  const [product, setProduct] = useState<Product | null>(null);
  const [selectedVariant, setSelectedVariant] = useState<Variant | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(false);

  // === Charger le produit ===
  useEffect(() => {
    const fetchProduct = async () => {
      if (!id || isNaN(Number(id))) {
        setError(true);
        setIsLoading(false);
        return;
      }

      try {
        const response = await axios.get<Product>(
          `http://localhost:9090/api/products/${id}`
        );
        const prod = response.data;
        setProduct(prod);

        // Sélectionner la première variante par défaut
        if (prod.variants && prod.variants.length > 0) {
          setSelectedVariant(prod.variants[0]);
        } else {
          setSelectedVariant({ name: "Standard", price: prod.price });
        }
      } catch (err) {
        console.error("Erreur lors du chargement du produit:", err);
        setError(true);
      } finally {
        setIsLoading(false);
      }
    };

    fetchProduct();
  }, [id]);

  // === Ajouter au panier ===
  const handleAddToCart = async () => {
    if (!product || !selectedVariant) {
      toast.error("Sélectionnez une variante");
      return;
    }
    await addToCart(product.id, selectedVariant.name, 1);  // Utilise le produit et variante dynamiques

    // Récupère l'état mis à jour après l'ajout
    const updatedTotal = total; // État mis à jour via re-render
    const updatedItemCount = itemCount; // État mis à jour via re-render
    toast.success(`Ajouté au panier ! Total actuel: ${parseFloat(String(updatedTotal)).toFixed(2)} TND (${updatedItemCount} articles)`);
  };

  // === État de chargement ===
  if (isLoading) {
    return (
      <div className="min-h-screen flex flex-col">
        <Header />
        <div className="flex-1 flex items-center justify-center">
          <Loader2 className="h-8 w-8 animate-spin text-accent" />
        </div>
        <Footer />
      </div>
    );
  }

  // === Erreur ou produit introuvable ===
  if (error || !product) {
    return (
      <div className="min-h-screen flex flex-col">
        <Header />
        <div className="flex-1 flex items-center justify-center">
          <div className="text-center">
            <p className="text-xl text-muted-foreground mb-4">Produit introuvable</p>
            <Button onClick={() => navigate("/products")}>
              <ArrowLeft className="mr-2 h-4 w-4" />
              Retour aux produits
            </Button>
          </div>
        </div>
        <Footer />
      </div>
    );
  }

  // === Prix et image ===
  const price = selectedVariant ? selectedVariant.price : product.price;
  const imageUrl = product.imageUrl;

  // === Rendu principal ===
  return (
    <div className="min-h-screen flex flex-col">
      <Header />

      <main className="flex-1 py-12">
        <div className="container mx-auto px-4">
          <Button
            variant="ghost"
            onClick={() => navigate("/products")}
            className="mb-6"
          >
            <ArrowLeft className="mr-2 h-4 w-4" />
            Retour aux produits
          </Button>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
            {/* === Image === */}
            <div className="aspect-square rounded-lg overflow-hidden bg-secondary/20">
              {imageUrl ? (
                <img
                  src={imageUrl}
                  alt={product.name}
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center text-muted-foreground">
                  <Package className="h-24 w-24" />
                  <span className="ml-4">Pas d'image</span>
                </div>
              )}
            </div>

            {/* === Détails === */}
            <div className="flex flex-col">
              <h1 className="text-4xl font-bold mb-4">{product.name}</h1>

              <p className="text-3xl font-bold text-accent mb-6">
                {price.toFixed(2)} TND
              </p>

              {product.origin && (
                <p className="text-sm text-muted-foreground mb-4">
                  Location: {product.origin}
                </p>
              )}

              <div className="mb-6">
                <p className="text-muted-foreground leading-relaxed">
                  {product.description || "Produit artisanal de qualité premium"}
                </p>
              </div>

              {/* === Variantes === */}
              {product.variants && product.variants.length > 0 && (
                <div className="mb-6">
                  <label className="block text-sm font-medium mb-2">Format</label>
                  <div className="flex flex-wrap gap-2">
                    {product.variants.map((variant) => (
                      <Button
                        key={variant.id || variant.name}
                        variant={
                          selectedVariant?.name === variant.name
                            ? "default"
                            : "outline"
                        }
                        onClick={() => setSelectedVariant(variant)}
                        size="sm"
                      >
                        {variant.name}
                      </Button>
                    ))}
                  </div>
                </div>
              )}

              {/* === Bouton Ajouter === */}
              <Button
                size="lg"
                onClick={handleAddToCart}
                disabled={!selectedVariant}
                className="w-full md:w-auto"
              >
                <ShoppingCart className="mr-2 h-5 w-5" />
                Ajouter au panier
              </Button>

              {/* === Résumé Panier Global === */}
              {itemCount > 0 && (
                <div className="mt-6 p-4 bg-muted/50 rounded-lg">
                  <h3 className="font-semibold mb-2">Résumé panier</h3>
                  <div className="flex justify-between text-sm">
                    <span>{itemCount} article{itemCount > 1 ? "s" : ""}</span>
                    <span className="font-bold">{parseFloat(String(total)).toFixed(2)} TND</span>
                  </div>
                  <Button variant="link" size="sm" onClick={() => window.location.href = "/cart"} className="mt-2 p-0 h-auto">
                    Voir le panier
                  </Button>
                </div>
              )}
            </div>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
};

export default ProductDetail;