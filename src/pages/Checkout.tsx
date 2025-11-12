// src/pages/Checkout.tsx
import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { toast } from "sonner";
import { ShoppingCart, ArrowLeft, Loader2 } from "lucide-react";
import { useCartStore } from "@/stores/useCartStore";

const API = "http://localhost:9090/api/orders/checkout";

export default function Checkout() {
  const navigate = useNavigate();
  const { items, itemCount, loading, fetchCart, total: cartTotal, clearCart } = useCartStore();
  const [formLoading, setFormLoading] = useState(false);

  const [form, setForm] = useState({
    customerName: "",
    email: "",
    phone: "",
    address: "",
  });

  // Vérifie si panier vide
  useEffect(() => {
    const loadCart = async () => {
      if (loading) return;
      if (itemCount === 0) {
        await fetchCart();
        const { itemCount: refreshedCount } = useCartStore.getState();
        if (refreshedCount === 0) {
          toast.error("Votre panier est vide");
          navigate("/products", { replace: true });
        }
      }
    };
    loadCart();
  }, [loading, itemCount, fetchCart, navigate]);

  // Total comme nombre
  const total = items.reduce((sum, i) => sum + Number(i.price) * i.quantity, 0);

  // Soumission
  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (formLoading || !items || items.length === 0) return;

    const payload = {
      customerName: form.customerName,
      email: form.email,
      phone: form.phone,
      address: form.address,
      total: total, // nombre
      items: items.map((i) => ({
        productId: i.productId,
        productName: i.productName,
        variantName: i.variantName,
        quantity: i.quantity,
        unitPrice: Number(i.price), // nombre
        subtotal: Number(i.price) * i.quantity, // nombre
        imageUrl: i.imageUrl || null,
      })),
    };

    console.log("Payload envoyé :", JSON.stringify(payload, null, 2));

    setFormLoading(true);
    try {
      const res = await fetch(API, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include", // Session panier
        body: JSON.stringify(payload),
      });

      if (!res.ok) {
        const errText = await res.text();
        console.error("Erreur HTTP :", res.status, errText);
        throw new Error(`Erreur ${res.status}: ${errText || "Échec de la commande"}`);
      }

      const data = await res.json();
      console.log("Commande créée :", data);

      toast.success("Commande passée avec succès !", {
        description: `N° ${data.id || "..."}`,
      });
// Après toast.success
await clearCart();
await useCartStore.getState().fetchCart(); // Rafraîchit le badge
navigate("/orders");
       navigate("/orders");
    } catch (err: any) {
      console.error("Erreur commande :", err);
     // toast.error(err.message || "Échec de la commande. Réessayez.");
    } finally {
      setFormLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <Loader2 className="h-12 w-12 animate-spin text-amber-700" />
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col">
      <Header />
      <main className="flex-1 py-12">
        <div className="container mx-auto px-4 max-w-5xl">
          <Button variant="ghost" onClick={() => navigate(-1)} className="mb-8">
            <ArrowLeft className="mr-2 h-4 w-4" />
            Continuer mes achats
          </Button>

          <div className="grid md:grid-cols-2 gap-10">
            {/* FORMULAIRE */}
            <Card>
              <CardHeader>
                <CardTitle className="text-2xl">Livraison</CardTitle>
                <CardDescription>Remplissez vos coordonnées</CardDescription>
              </CardHeader>
              <CardContent>
                <form onSubmit={submit} className="space-y-5">
                  <div>
                    <Label>Nom complet *</Label>
                    <Input
                      required
                      value={form.customerName}
                      onChange={(e) => setForm({ ...form, customerName: e.target.value })}
                      placeholder="Jean Dupont"
                    />
                  </div>
                  <div>
                    <Label>Email *</Label>
                    <Input
                      required
                      type="email"
                      value={form.email}
                      onChange={(e) => setForm({ ...form, email: e.target.value })}
                      placeholder="jean@example.com"
                    />
                  </div>
                  <div>
                    <Label>Téléphone *</Label>
                    <Input
                      required
                      type="tel"
                      value={form.phone}
                      onChange={(e) => setForm({ ...form, phone: e.target.value })}
                      placeholder="55 123 456"
                    />
                  </div>
                  <div>
                    <Label>Adresse complète *</Label>
                    <Input
                      required
                      value={form.address}
                      onChange={(e) => setForm({ ...form, address: e.target.value })}
                      placeholder="12 Rue des Oliviers, Tunis 1000"
                    />
                  </div>

                  <Button
                    type="submit"
                    size="lg"
                    className="w-full h-14 text-lg font-bold bg-amber-700 hover:bg-amber-800"
                    disabled={formLoading}
                  >
                    {formLoading ? (
                      <>
                        <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                        Envoi...
                      </>
                    ) : (
                      "Confirmer & Payer"
                    )}
                  </Button>
                </form>
              </CardContent>
            </Card>

            {/* RÉSUMÉ */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-2xl">
                  <ShoppingCart className="h-6 w-6" />
                  Résumé
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-5">
                {items.map((i) => (
                  <div key={`${i.productId}-${i.variantName}`} className="flex justify-between">
                    <div>
                      <p className="font-medium">{i.productName}</p>
                      <p className="text-sm text-muted-foreground">
                        {i.variantName} × {i.quantity}
                      </p>
                    </div>
                    <p className="font-bold">
                      {(Number(i.price) * i.quantity).toFixed(2)} TND
                    </p>
                  </div>
                ))}

                <Separator />

                <div className="flex justify-between text-xl font-bold">
                  <span>Total</span>
                  <span className="text-amber-700">{total.toFixed(2)} TND</span>
                </div>

                <div className="text-sm text-muted-foreground pt-4 border-t">
                  <p>Paiement à la livraison</p>
                  <p>Livraison 24-48h</p>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}