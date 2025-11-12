import { ShoppingBag } from "lucide-react";

export const Footer = () => {
  return (
    <footer className="border-t border-border bg-card mt-20">
      <div className="container mx-auto px-4 py-12">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          <div>
            <div className="flex items-center gap-2 mb-4">
              <ShoppingBag className="h-6 w-6 text-accent" />
              <span className="text-xl font-bold">BioTrésor</span>
            </div>
            <p className="text-muted-foreground">
              Votre source de produits artisanaux méditerranéens de qualité premium.
            </p>
          </div>
          
          <div>
            <h3 className="font-semibold mb-4">Navigation</h3>
            <ul className="space-y-2 text-muted-foreground">
              <li><a href="/" className="hover:text-accent transition-colors">Accueil</a></li>
              <li><a href="/#products" className="hover:text-accent transition-colors">Produits</a></li>
            </ul>
          </div>
          
          <div>
            <h3 className="font-semibold mb-4">Contact</h3>
            <ul className="space-y-2 text-muted-foreground">
              <li>📧 contact@biotresor.tn</li>
              <li>📱 +216 XX XXX XXX</li>
              <li>📍 Kairouan, Tunisie</li>
            </ul>
          </div>
        </div>
        
        <div className="border-t border-border mt-8 pt-8 text-center text-muted-foreground">
          <p>&copy; {new Date().getFullYear()} BioTrésor. Tous droits réservés.</p>
        </div>
      </div>
    </footer>
  );
};
