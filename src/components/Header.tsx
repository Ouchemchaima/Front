// src/components/Header.tsx
import { ShoppingBag, User, ShieldCheck, LogOut, Package, Menu, X } from "lucide-react";
import { CartDrawer } from "./CartDrawer";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useAuthStore } from "@/stores/authStore";
import { useNavigate } from "react-router-dom";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";

// HOOK MAGIQUE POUR LE BADGE
import { useCartBadge } from "@/hooks/useCartBadge";
import { useState } from "react";

export const Header = () => {
  const { user, isAuthenticated, logout } = useAuthStore();
  const navigate = useNavigate();
  const { itemCount } = useCartBadge();
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleLogout = () => {
    logout();
    navigate('/', { replace: true });
    setMobileOpen(false);
  };

  const goToAdmin = () => {
    navigate("/admin");
    setMobileOpen(false);
  };

  const goTo = (path: string) => {
    navigate(path);
    setMobileOpen(false);
  };

  return (
    <header className="sticky top-0 z-50 w-full border-b border-border bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="container mx-auto px-4 py-4 flex items-center justify-between">
        {/* Logo */}
        <button
          onClick={() => goTo("/")}
          className="flex items-center gap-2 focus:outline-none"
        >
          <img src="/src/assets/TC.png" alt="Logo" className="h-12 w-auto object-contain" />
          <span className="text-xl font-bold text-foreground">
            Les Trésors de Carthage<br />
            <span className="text-sm font-normal">chez Sebri</span>
          </span>
        </button>

        {/* Desktop Nav */}
        <nav className="hidden md:flex items-center gap-6">
          <button
            onClick={() => goTo("/")}
            className="text-sm font-medium hover:text-accent transition-colors focus:outline-none"
          >
            Accueil
          </button>
          <button
            onClick={() => goTo("/products")}
            className="text-sm font-medium hover:text-accent transition-colors focus:outline-none"
          >
            Produits
          </button>
        </nav>

        {/* Right Actions */}
        <div className="flex items-center gap-3">
          {/* Cart */}
          <div className="relative">
            <CartDrawer />
            {itemCount > 0 && (
              <Badge className="absolute -top-2 -right-2 h-5 w-5 rounded-full p-0 flex items-center justify-center text-xs font-bold">
                {itemCount}
              </Badge>
            )}
          </div>

          {/* Mobile Menu */}
          <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
            <SheetTrigger asChild className="md:hidden">
              <Button variant="ghost" size="icon">
                <Menu className="h-6 w-6" />
              </Button>
            </SheetTrigger>
            <SheetContent side="right" className="w-[300px] sm:w-[400px]">
              <div className="flex flex-col gap-6 mt-8">
                <button
                  onClick={() => goTo("/")}
                  className="text-lg font-medium hover:text-accent transition-colors text-left"
                >
                  Accueil
                </button>
                <button
                  onClick={() => goTo("/products")}
                  className="text-lg font-medium hover:text-accent transition-colors text-left"
                >
                  Produits
                </button>

                <div className="h-px bg-border my-2" />

                {isAuthenticated ? (
                  <>
                    <div className="px-2">
                      <p className="font-medium">{user?.name}</p>
                      <p className="text-sm text-muted-foreground">{user?.email}</p>
                    </div>
                    <button
                      onClick={() => goTo("/orders")}
                      className="text-left flex items-center gap-2 text-sm hover:text-accent"
                    >
                      <Package className="h-4 w-4" />
                      Mes commandes
                    </button>
                    {user?.isAdmin && (
                      <button
                        onClick={goToAdmin}
                        className="text-left flex items-center gap-2 text-sm hover:text-accent"
                      >
                        <ShieldCheck className="h-4 w-4" />
                        Administration
                      </button>
                    )}
                    <button
                      onClick={handleLogout}
                      className="text-left flex items-center gap-2 text-sm text-destructive hover:text-destructive"
                    >
                      <LogOut className="h-4 w-4" />
                      Déconnexion
                    </button>
                  </>
                ) : (
                  <Button onClick={() => goTo("/auth")} className="w-full">
                    <User className="mr-2 h-4 w-4" />
                    Connexion
                  </Button>
                )}
              </div>
            </SheetContent>
          </Sheet>

          {/* Desktop Profil */}
          <div className="hidden md:block">
            {isAuthenticated ? (
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="outline" size="icon">
                    <User className="h-5 w-5" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end">
                  <div className="px-2 py-1.5 text-sm">
                    <p className="font-medium">{user?.name}</p>
                    <p className="text-muted-foreground text-xs">{user?.email}</p>
                  </div>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem onClick={() => goTo("/orders")}>
                    <Package className="mr-2 h-4 w-4" />
                    Mes commandes
                  </DropdownMenuItem>
                  {user?.isAdmin && (
                    <>
                      <DropdownMenuSeparator />
                      <DropdownMenuItem onClick={goToAdmin}>
                        <ShieldCheck className="mr-2 h-4 w-4" />
                        Administration
                      </DropdownMenuItem>
                    </>
                  )}
                  <DropdownMenuSeparator />
                  <DropdownMenuItem onClick={handleLogout}>
                    <LogOut className="mr-2 h-4 w-4" />
                    Déconnexion
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            ) : (
              <Button variant="outline" onClick={() => navigate('/auth')}>
                <User className="mr-2 h-4 w-4" />
                Connexion
              </Button>
            )}
          </div>
        </div>
      </div>
    </header>
  );
};