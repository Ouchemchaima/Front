// src/pages/Orders.tsx
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Package, Loader2 } from "lucide-react";
import { toast } from "sonner";

const API = "http://localhost:9090/api/orders";

export default function Orders() {
  const navigate = useNavigate();
  const [orders, setOrders] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchOrders = async () => {
      try {
        const res = await fetch(API, {
          credentials: "include", // Pour la session
        });
        if (!res.ok) throw new Error("Erreur serveur");
        const data = await res.json();
        setOrders(data);
      } catch (error) {
        toast.error("Impossible de charger les commandes");
        console.error(error);
      } finally {
        setLoading(false);
      }
    };

    fetchOrders();
  }, []);

  // === BADGE DE STATUT ===
  const getStatusBadge = (status: string) => {
    const map: Record<string, { variant: "default" | "secondary" | "destructive"; label: string }> = {
      PENDING: { variant: "secondary", label: "En attente" },
      CONFIRMED: { variant: "default", label: "Confirmée" },
      CANCELLED: { variant: "destructive", label: "Annulée" },
    };
    const config = map[status.toUpperCase()] || map.PENDING;
    return <Badge variant={config.variant}>{config.label}</Badge>;
  };

  // === CHARGEMENT ===
  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <Loader2 className="h-12 w-12 animate-spin text-amber-700" />
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-gray-50">
      <Header />

      <main className="flex-1 py-12">
        <div className="container mx-auto px-4 max-w-5xl">
          {/* === TITRE === */}
          <div className="flex items-center gap-3 mb-10">
            <Package className="h-10 w-10 text-amber-700" />
            <h1 className="text-4xl font-bold text-gray-900">Mes commandes</h1>
          </div>

          {/* === AUCUNE COMMANDE === */}
          {orders.length === 0 ? (
            <Card className="border-dashed">
              <CardContent className="py-20 text-center">
                <Package className="h-20 w-20 mx-auto mb-5 text-gray-300" />
                <p className="text-lg text-muted-foreground">
                  Aucune commande pour le moment
                </p>
                <p className="text-sm text-muted-foreground mt-2">
                  Parcourez nos produits et passez votre première commande !
                </p>
              </CardContent>
            </Card>
          ) : (
            /* === LISTE DES COMMANDES === */
            <div className="space-y-8">
              {orders
                .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
                .map((order) => (
                  <Card key={order.id} className="overflow-hidden shadow-sm hover:shadow-md transition-shadow">
                    {/* === EN-TÊTE === */}
                    <CardHeader className="bg-gradient-to-r from-amber-50 to-amber-100">
                      <div className="flex justify-between items-start">
                        <div>
                          <p className="text-xl font-bold text-amber-900">
                            Commande #{order.id}
                          </p>
                          <p className="text-sm text-amber-700 mt-1">
                            {new Date(order.createdAt).toLocaleDateString("fr-FR", {
                              year: "numeric",
                              month: "long",
                              day: "numeric",
                              hour: "2-digit",
                              minute: "2-digit",
                            })}
                          </p>
                        </div>
                        {getStatusBadge(order.status)}
                      </div>
                    </CardHeader>

                    {/* === CONTENU === */}
                    <CardContent className="pt-6 space-y-6">
                      {/* === ADRESSE === */}
                      <div>
                        <p className="text-sm font-semibold text-gray-700 mb-1">
                          Adresse de livraison
                        </p>
                        <p className="text-sm text-gray-600">{order.address}</p>
                      </div>

                      <Separator />

                      {/* === PRODUITS === */}
                      <div>
                        <p className="text-sm font-semibold text-gray-700 mb-3">
                          Produits commandés
                        </p>
                        <div className="space-y-3">
                          {order.items.map((item: any) => (
                            <div
                              key={`${item.productId}-${item.variantName}`}
                              className="flex justify-between items-center text-sm bg:bg-gray-50 p-3 rounded-lg"
                            >
                              <div className="flex items-center gap-3">
                                {/* === IMAGE === */}
                                <div className="w-12 h-12 rounded-md overflow-hidden bg-gray-100 flex-shrink-0 relative">
                                  {item.imageUrl ? (
                                    <img
                                      src={item.imageUrl} // URL COMPLÈTE
                                      alt={item.productName}
                                      className="w-full h-full object-cover"
                                      loading="lazy"
                                      onError={(e) => {
                                        const img = e.currentTarget;
                                        img.style.display = "none";
                                        img.nextElementSibling?.classList.remove("hidden");
                                      }}
                                    />
                                  ) : null}

                                  {/* Fallback */}
                                  <div
                                    className={`absolute inset-0 flex items-center justify-center text-xs font-medium text-gray-500 bg-gray-100 ${
                                      item.imageUrl ? "hidden" : ""
                                    }`}
                                  >
                                    <Package className="h-5 w-5" />
                                  </div>
                                </div>

                                {/* === INFOS === */}
                                <div>
                                  <p className="font-medium text-gray-800">
                                    {item.productName}
                                  </p>
                                  <p className="text-xs text-gray-500">
                                    {item.variantName} × {item.quantity}
                                  </p>
                                </div>
                              </div>

                              {/* === PRIX === */}
                              <p className="font-semibold text-amber-700">
                                {item.subtotal.toFixed(2)} TND
                              </p>
                            </div>
                          ))}
                        </div>
                      </div>

                      <Separator />

                      {/* === TOTAL === */}
                      <div className="flex justify-between items-center pt-3">
                        <span className="text-lg font-bold text-gray-900">Total</span>
                        <span className="text-2xl font-bold text-amber-700">
                          {order.total.toFixed(2)} TND
                        </span>
                      </div>

                      {/* === INFOS LIVRAISON === */}
                      <div className="text-xs text-gray-500 bg-amber-50 p-3 rounded-lg">
                        <p>Paiement à la livraison</p>
                        <p>Livraison sous 24 à 48h</p>
                      </div>
                    </CardContent>
                  </Card>
                ))}
            </div>
          )}
        </div>
      </main>

      <Footer />
    </div>
  );
}