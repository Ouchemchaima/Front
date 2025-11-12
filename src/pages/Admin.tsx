import { useEffect, useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { useAuthStore } from "@/stores/authStore";
import { toast } from "sonner";
import { adminApi } from "@/lib/adminApi";
import { ShieldCheck, Package, CheckCircle, FileText, Save, X } from "lucide-react";

interface Order {
  id: number;
  status: string;
  createdAt: string;
  customerName: string;
  email: string;
  phone: string;
  address: string;
  total: number;
  items: Array<{
    productId: number;
    productName: string;
    variantName?: string;
    quantity: number;
    unitPrice: number;
    subtotal: number;
    imageUrl?: string;
  }>;
}

const Admin = () => {
  const navigate = useNavigate();
  const { user, isAuthenticated } = useAuthStore();
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [editingOrderId, setEditingOrderId] = useState<number | null>(null);
  const [statusChanges, setStatusChanges] = useState<Record<number, string>>({});

  useEffect(() => {
    if (!isAuthenticated || !user?.isAdmin) {
      toast.error("Accès refusé");
      navigate('/');
      return;
    }
    loadOrders();
  }, [isAuthenticated, user, navigate]);

  const loadOrders = async () => {
    try {
      setLoading(true);
      const data = await adminApi.getOrders();
      setOrders(data || []);
    } catch (error) {
      toast.error("Erreur lors du chargement des commandes");
    } finally {
      setLoading(false);
    }
  };

  const handleStatusChange = (orderId: number, newStatus: string) => {
    setStatusChanges(prev => ({ ...prev, [orderId]: newStatus }));
  };

  const handleSaveStatus = async (orderId: number) => {
    const newStatus = statusChanges[orderId];
    const currentOrder = orders.find(o => o.id === orderId);
    if (!newStatus || !currentOrder || newStatus === currentOrder.status) {
      setEditingOrderId(null);
      setStatusChanges(prev => {
        const { [orderId]: _, ...rest } = prev;
        return rest;
      });
      return;
    }

    try {
      await adminApi.updateOrderStatus(orderId, newStatus.toLowerCase() as 'confirmed' | 'cancelled');
      toast.success(`Statut mis à jour vers ${getStatusLabel(newStatus)}`);
      await loadOrders();
      setEditingOrderId(null);
      setStatusChanges(prev => {
        const { [orderId]: _, ...rest } = prev;
        return rest;
      });
    } catch (error) {
      toast.error("Erreur lors de la mise à jour du statut");
    }
  };

  const getStatusBadge = (status: string) => {
    const variants: Record<string, { variant: any; label: string }> = {
      PENDING: { variant: 'secondary', label: 'En attente' },
      CONFIRMED: { variant: 'default', label: 'Confirmée' },
      SHIPPED: { variant: 'secondary', label: 'Expédiée' },
      DELIVERED: { variant: 'default', label: 'Livrée' },
      CANCELLED: { variant: 'destructive', label: 'Annulée' },
    };
    const config = variants[status.toUpperCase()] || variants['PENDING'];
    return <Badge variant={config.variant}>{config.label}</Badge>;
  };

  const getStatusLabel = (status: string) => {
    const labels: Record<string, string> = {
      PENDING: 'En attente',
      CONFIRMED: 'Confirmée',
      SHIPPED: 'Expédiée',
      DELIVERED: 'Livrée',
      CANCELLED: 'Annulée',
    };
    return labels[status.toUpperCase()] || status;
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('fr-FR', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  if (!isAuthenticated || !user?.isAdmin) return null;

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="flex flex-col items-center gap-4">
          <Package className="h-8 w-8 animate-spin text-accent" />
          <p>Chargement...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col">
      <Header />
      <main className="flex-1 py-12">
        <div className="container mx-auto px-4">
          <div className="flex items-center justify-between mb-8">
            <div className="flex items-center gap-3">
              <ShieldCheck className="h-8 w-8 text-accent" />
              <h1 className="text-4xl font-bold">Administration</h1>
            </div>
            <Link to="/admin/content">
              <Button>
                <FileText className="h-4 w-4 mr-2" />
                Gérer le Contenu
              </Button>
            </Link>
          </div>

          {/* Stats */}
          <div className="grid gap-4 md:grid-cols-3 mb-8">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Total</CardTitle>
                <Package className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{orders.length}</div>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">En attente</CardTitle>
                <Package className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">
                  {orders.filter(o => o.status === 'PENDING').length}
                </div>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Confirmées</CardTitle>
                <CheckCircle className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">
                  {orders.filter(o => o.status === 'CONFIRMED').length}
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Orders */}
          <Card>
            <CardHeader>
              <CardTitle>Commandes</CardTitle>
            </CardHeader>
            <CardContent>
              {orders.length === 0 ? (
                <p className=" ftext-center text-muted-foreground py-8">Aucune commande</p>
              ) : (
                <div className="space-y-6">
                  {orders
                    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
                    .map((order) => {
                      const isEditing = editingOrderId === order.id;
                      const currentStatus = order.status;

                      return (
                        <div key={order.id} className="border rounded-lg p-4">
                          <div className="flex justify-between items-start mb-4">
                            <div>
                              <h3 className="font-semibold text-lg">Commande #{order.id}</h3>
                              <p className="text-sm text-muted-foreground">{formatDate(order.createdAt)}</p>
                            </div>

                            {isEditing ? (
                              <div className="flex items-center gap-2">
                                {/* Popover Custom */}
                                <Popover>
                                  <PopoverTrigger asChild>
                                    <Button variant="outline" className="w-[180px] justify-start text-left font-normal">
                                      {statusChanges[order.id] ? getStatusBadge(statusChanges[order.id]) : getStatusBadge(currentStatus)}
                                    </Button>
                                  </PopoverTrigger>
                                  <PopoverContent className="w-[180px] p-0 z-50" align="end">
                                    <div className="flex flex-col">
                                      {['PENDING', 'CONFIRMED', 'SHIPPED', 'DELIVERED', 'CANCELLED'].map((status) => (
                                        <button
                                          key={status}
                                          className="px-3 py-2 text-left hover:bg-accent hover:text-accent-foreground text-sm flex items-center gap-2"
                                          onClick={() => {
                                            handleStatusChange(order.id, status);
                                            document.body.click(); // ferme
                                          }}
                                        >
                                          {getStatusBadge(status)}
                                        </button>
                                      ))}
                                    </div>
                                  </PopoverContent>
                                </Popover>

                                <Button
                                  size="sm"
                                  onClick={() => handleSaveStatus(order.id)}
                                  disabled={!statusChanges[order.id] || statusChanges[order.id] === currentStatus}
                                >
                                  <Save className="h-4 w-4 mr-1" />
                                  OK
                                </Button>
                                <Button
                                  size="sm"
                                  variant="outline"
                                  onClick={() => {
                                    setEditingOrderId(null);
                                    setStatusChanges(prev => {
                                      const { [order.id]: _, ...rest } = prev;
                                      return rest;
                                    });
                                  }}
                                >
                                  <X className="h-4 w-4" />
                                </Button>
                              </div>
                            ) : (
                              getStatusBadge(currentStatus)
                            )}
                          </div>

                          {/* Client */}
                          <div className="mb-4">
                            <p className="text-sm font-medium mb-2">Client</p>
                            <div className="grid grid-cols-2 gap-1 text-sm">
                              <span className="font-bold">Nom:</span>
                              <span>{order.customerName}</span>
                              <span className="font-bold">Email:</span>
                              <span className="text-muted-foreground">{order.email}</span>
                              <span className="font-bold">Téléphone:</span>
                              <span className="text-muted-foreground">{order.phone}</span>
                              <span className="font-bold">Adresse:</span>
                              <span className="text-muted-foreground">{order.address}</span>
                            </div>
                          </div>

                          <Separator className="my-4" />

                          {/* Items */}
                          <div className="space-y-2 mb-4">
                            <p className="text-sm font-medium">Produits</p>
                            {order.items.map((item, index) => (
                              <div
                                key={`${order.id}-${item.productId}-${index}`}
                                className="flex items-center justify-between text-sm"
                              >
                                <div className="flex items-center gap-3">
                                  {item.imageUrl ? (
                                    <img
                                      src={item.imageUrl}
                                      alt={item.productName}
                                      className="w-8 h-8 object-cover rounded"
                                      onError={(e) => e.currentTarget.style.display = "none"}
                                    />
                                  ) : (
                                    <div className="w-8 h-8 bg-muted rounded flex items-center justify-center">
                                      <Package className="h-4 w-4 text-muted-foreground" />
                                    </div>
                                  )}
                                  <span>
                                    {item.productName} {item.variantName && `(${item.variantName})`} × {item.quantity}
                                  </span>
                                </div>
                                <span>TND {item.subtotal.toFixed(2)}</span>
                              </div>
                            ))}
                          </div>

                          <div className="flex justify-between items-center pt-4 border-t">
                            <span className="font-bold">Total: TND {order.total.toFixed(2)}</span>
                            {!isEditing && (
                              <Button size="sm" variant="outline" onClick={() => setEditingOrderId(order.id)}>
                                Modifier
                              </Button>
                            )}
                          </div>
                        </div>
                      );
                    })}
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </main>
      <Footer />
    </div>
  );
};

export default Admin;