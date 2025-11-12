// src/components/CartDrawer.tsx
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetDescription,
  SheetTrigger,
} from "@/components/ui/sheet";
import { ShoppingCart, Minus, Plus, Trash2, Package } from "lucide-react";
import { useCartStore } from "@/stores/useCartStore";

export const CartDrawer = () => {
  const [isOpen, setIsOpen] = useState(false);
  const navigate = useNavigate();

  const {
    items,
    total,
    itemCount,
    loading,
    fetchCart,
    updateQuantity,
    removeItem,
  } = useCartStore();

  useEffect(() => {
    if (isOpen) fetchCart();
  }, [isOpen, fetchCart]);

  const handleCheckout = () => {
    setIsOpen(false);
    navigate("/checkout");
  };

  const totalPrice = parseFloat(String(total)) || 0;

  return (
    <Sheet open={isOpen} onOpenChange={setIsOpen}>
      <SheetTrigger asChild>
        <Button variant="outline" size="icon" className="relative">
          <ShoppingCart className="h-5 w-5" />
          {itemCount > 0 && (
            <Badge className="absolute -top-2 -right-2 h-5 w-5 rounded-full p-0 flex items-center justify-center text-xs bg-red-500 text-white">
              {itemCount}
            </Badge>
          )}
        </Button>
      </SheetTrigger>

      <SheetContent className="w-full sm:max-w-lg flex flex-col" aria-describedby="cart-desc">
        <SheetHeader>
          <SheetTitle className="text-2xl font-bold">Panier</SheetTitle>
          <SheetDescription id="cart-desc">
            {itemCount === 0
              ? "Votre panier est vide"
              : `${itemCount} article${itemCount > 1 ? "s" : ""} dans votre panier`}
          </SheetDescription>
        </SheetHeader>

        {/* === LISTE DES ARTICLES === */}
        <div className="flex-1 overflow-y-auto pt-6 -mr-4 pr-4">
          {items.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-full text-center py-12">
              <div className="w-20 h-20 rounded-full bg-amber-100 flex items-center justify-center mb-4">
                <ShoppingCart className="h-10 w-10 text-amber-700" />
              </div>
              <p className="text-lg text-muted-foreground">Votre panier est vide</p>
              <p className="text-sm text-muted-foreground mt-2">Ajoutez des produits pour commencer !</p>
            </div>
          ) : (
            <div className="space-y-4">
              {items.map((item) => (
                <div
                  key={`${item.productId}-${item.variantName || 'default'}`}
                  className="flex gap-4 p-4 bg-card rounded-xl border transition-all hover:shadow-sm"
                >
                  {/* === IMAGE DU PRODUIT === */}
                  <div className="w-20 h-20 rounded-lg overflow-hidden bg-secondary/20 flex-shrink-0 relative">
                    {item.imageUrl ? (
                      <img
                        src={item.imageUrl} // URL ABSOLUE DIRECTE
                        alt={`${item.productName} ${item.variantName || ''}`.trim()}
                        className="w-full h-full object-cover"
                        loading="lazy"
                        onError={(e) => {
                          const img = e.currentTarget;
                          img.style.display = 'none';
                          img.nextElementSibling?.classList.remove('hidden');
                        }}
                      />
                    ) : null}

                    {/* Fallback visuel */}
                    <div
                      className={`absolute inset-0 flex items-center justify-center text-muted-foreground bg-secondary/10 ${
                        item.imageUrl ? 'hidden' : ''
                      }`}
                    >
                      <div className="text-center">
                        <div className="w-10 h-10 mx-auto mb-1 rounded-full bg-amber-100 flex items-center justify-center">
                          <Package className="h-5 w-5 text-amber-700" />
                        </div>
                        <span className="text-[10px] font-medium">Produit</span>
                      </div>
                    </div>
                  </div>

                  {/* === INFOS PRODUIT === */}
                  <div className="flex-1 min-w-0">
                    <h4 className="font-semibold text-lg truncate pr-2">
                      {item.productName}
                    </h4>
                    {item.variantName && (
                      <p className="text-sm text-muted-foreground truncate">
                        {item.variantName}
                      </p>
                    )}
                    <p className="font-bold text-amber-700 mt-1">
                      {parseFloat(String(item.price)).toFixed(2)} TND
                    </p>
                  </div>

                  {/* === ACTIONS === */}
                  <div className="flex flex-col items-end gap-3">
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-7 w-7 text-destructive hover:bg-destructive/10"
                      onClick={() => removeItem(item.productId, item.variantName)}
                      disabled={loading}
                      aria-label="Supprimer l'article"
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>

                    <div className="flex items-center bg-secondary/20 rounded-full">
                      <Button
                        variant="outline"
                        size="icon"
                        className="h-8 w-8 rounded-l-full border-0"
                        onClick={() =>
                          updateQuantity(item.productId, item.variantName, item.quantity - 1)
                        }
                        disabled={loading || item.quantity <= 1}
                        aria-label="Diminuer la quantité"
                      >
                        <Minus className="h-3 w-3" />
                      </Button>
                      <span className="w-10 text-center font-bold text-sm">
                        {item.quantity}
                      </span>
                      <Button
                        variant="outline"
                        size="icon"
                        className="h-8 w-8 rounded-r-full border-0"
                        onClick={() =>
                          updateQuantity(item.productId, item.variantName, item.quantity + 1)
                        }
                        disabled={loading}
                        aria-label="Augmenter la quantité"
                      >
                        <Plus className="h-3 w-3" />
                      </Button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* === TOTAL & BOUTON === */}
        <div className="border-t pt-6 space-y-4 bg-background">
          <div className="flex justify-between items-center">
            <span className="text-xl font-bold">Total</span>
            <span className="text-2xl font-bold text-amber-700">
              {totalPrice.toFixed(2)} TND
            </span>
          </div>

          <Button
            onClick={handleCheckout}
            className="w-full h-14 text-lg font-bold bg-amber-700 hover:bg-amber-800 transition-colors"
            size="lg"
            disabled={items.length === 0 || loading}
          >
            {loading ? "Chargement..." : "Commander"}
          </Button>
        </div>
      </SheetContent>
    </Sheet>
  );
};