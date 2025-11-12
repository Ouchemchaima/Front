import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { ShoppingCart } from "lucide-react";
import { useCartStore } from "@/stores/useCartStore";
import { toast } from "sonner";
import type { ShopifyProduct } from "@/lib/shopify";
import { useNavigate } from "react-router-dom";

interface ProductCardProps {
  product: ShopifyProduct;
}
const TOKEN = localStorage.getItem('token'); // Replace with actual token handling

export const ProductCard = ({ product }: ProductCardProps) => {
  const addItem = useCartStore(state => state.addItem);
  const navigate = useNavigate();
  
  const { node } = product;
  const price = parseFloat(node.priceRange.minVariantPrice.amount);
  const currency = node.priceRange.minVariantPrice.currencyCode;
  const imageUrl = node.images.edges[0]?.node.url;
  const defaultVariant = node.variants.edges[0]?.node;

  const handleAddToCart = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (!defaultVariant) return;

    const cartItem = {
      product,
      variantId: defaultVariant.id,
      variantTitle: defaultVariant.title,
      price: {
        amount: defaultVariant.price.amount,
        currencyCode: defaultVariant.price.currencyCode,
      },
      quantity: 1,
      selectedOptions: defaultVariant.selectedOptions,
    };
    
    addItem(cartItem);
    toast.success("Produit ajouté au panier", {
      description: node.title,
      position: "top-center",
    });
  };

  const handleCardClick = () => {
    navigate(`/product/${node.handle}`);
  };

  return (
    <Card 
      className="overflow-hidden hover:shadow-lg transition-all duration-300 cursor-pointer group"
      onClick={handleCardClick}
    >
      <CardHeader className="p-0">
        <div className="aspect-square overflow-hidden bg-secondary/20">
          {imageUrl ? (
            <img
              src={imageUrl}
              alt={node.title}
              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center text-muted-foreground">
              Pas d'image
            </div>
          )}
        </div>
      </CardHeader>
      <CardContent className="p-4">
        <CardTitle className="text-lg mb-2 line-clamp-1">{node.title}</CardTitle>
        <CardDescription className="line-clamp-2 mb-3">
          {node.description || "Produit artisanal de qualité premium"}
        </CardDescription>
        <p className="text-2xl font-bold text-accent">
          {price.toFixed(2)} TND
        </p>
      </CardContent>
      <CardFooter className="p-4 pt-0">
        <Button 
          onClick={handleAddToCart}
          className="w-full"
          disabled={!defaultVariant?.availableForSale}
        >
          <ShoppingCart className="mr-2 h-4 w-4" />
          Ajouter au panier
        </Button>
      </CardFooter>
    </Card>
  );
};
