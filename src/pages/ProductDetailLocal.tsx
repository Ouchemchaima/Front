import { useParams, useNavigate } from "react-router-dom";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { Button } from "@/components/ui/button";
import { useContentStore } from "@/stores/contentStore";
import { useCartStore } from "@/stores/useCartStore";
import { toast } from "sonner";
import { ArrowLeft, ShoppingCart, Package } from "lucide-react";
import { useState } from "react";

const ProductDetailLocal = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { products, categories } = useContentStore();
  const addItem = useCartStore(state => state.addItem);
  const [selectedVariantId, setSelectedVariantId] = useState<string>('');
  
  const product = products.find(p => p.id === id);
  const category = product ? categories.find(c => c.id === product.categoryId) : null;

  if (!product) {
    return (
      <div className="min-h-screen flex flex-col">
        <Header />
        <div className="flex-1 flex items-center justify-center">
          <div className="text-center">
            <p className="text-xl text-muted-foreground mb-4">Produit introuvable</p>
            <Button onClick={() => navigate('/products')}>Retour aux produits</Button>
          </div>
        </div>
        <Footer />
      </div>
    );
  }

  const selectedVariant = product.variants?.find(v => v.id === selectedVariantId);
  const displayPrice = selectedVariant ? selectedVariant.price : product.price;

  const handleAddToCart = () => {
    const variantName = selectedVariant?.name || 'Standard';
    
    const cartItem = {
      product: {
        node: {
          id: product.id,
          title: product.name,
          handle: product.id,
          description: product.description,
          priceRange: {
            minVariantPrice: {
              amount: displayPrice.toString(),
              currencyCode: 'TND'
            }
          },
          images: {
            edges: product.image ? [{
              node: {
                url: product.image,
                altText: product.name
              }
            }] : []
          },
          variants: {
            edges: []
          },
          options: []
        }
      },
      variantId: selectedVariantId || `${product.id}-default`,
      variantTitle: variantName,
      price: {
        amount: displayPrice.toString(),
        currencyCode: 'TND'
      },
      quantity: 1,
      selectedOptions: []
    };
    
    addItem(cartItem);
    toast.success("Produit ajouté au panier", {
      description: `${product.name} - ${variantName}`,
      position: "top-center",
    });
  };

  return (
    <div className="min-h-screen flex flex-col">
      <Header />
      
      <main className="flex-1 py-12">
        <div className="container mx-auto px-4">
          <Button
            variant="ghost"
            onClick={() => navigate('/products')}
            className="mb-6"
          >
            <ArrowLeft className="mr-2 h-4 w-4" />
            Retour aux produits
          </Button>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
            <div className="aspect-square rounded-lg overflow-hidden bg-secondary/20">
              {product.image ? (
                <img
                  src={product.image}
                  alt={product.name}
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center text-muted-foreground">
                  <Package className="h-24 w-24" />
                </div>
              )}
            </div>

            <div className="flex flex-col">
              <h1 className="text-4xl font-bold mb-4">{product.name}</h1>
              
              {category && (
                <div className="inline-block px-3 py-1 bg-primary/10 text-primary rounded-full text-sm font-semibold mb-4 w-fit">
                  {category.name}
                </div>
              )}

              {product.origin && (
                <p className="text-sm text-muted-foreground mb-4">
                  Origine: {product.origin}
                </p>
              )}
              
              <p className="text-3xl font-bold text-accent mb-6">
                {displayPrice.toFixed(2)} TND
              </p>
              
              <div className="mb-6">
                <p className="text-muted-foreground leading-relaxed whitespace-pre-wrap">
                  {product.description}
                </p>
              </div>

              {product.variants && product.variants.length > 0 && (
                <div className="mb-6">
                  <label className="block text-sm font-medium mb-2">Formats disponibles</label>
                  <div className="flex flex-wrap gap-2">
                    {product.variants.map((variant) => (
                      <Button
                        key={variant.id}
                        variant={selectedVariantId === variant.id ? "default" : "outline"}
                        onClick={() => setSelectedVariantId(variant.id)}
                      >
                        {variant.name} - {variant.price.toFixed(2)} TND
                      </Button>
                    ))}
                  </div>
                </div>
              )}

              <Button 
                size="lg"
                onClick={handleAddToCart}
                className="w-full md:w-auto"
              >
                <ShoppingCart className="mr-2 h-5 w-5" />
                Ajouter au panier
              </Button>
            </div>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
};

export default ProductDetailLocal;
