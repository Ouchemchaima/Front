import { Leaf, Award, Truck } from "lucide-react";

const features = [
  {
    icon: Leaf,
    title: "100% Naturel",
    description: "Produits biologiques sans additifs ni conservateurs"
  },
  {
    icon: Award,
    title: "Qualité Premium",
    description: "Sélection rigoureuse des meilleurs producteurs"
  },
  {
    icon: Truck,
    title: "Livraison Soignée",
    description: "Emballage sécurisé et livraison rapide"
  }
];

export const Features = () => {
  return (
    <section className="py-16 bg-muted/30">
      <div className="container mx-auto px-4">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {features.map((feature, index) => (
            <div 
              key={index}
              className="flex flex-col items-center text-center p-6 rounded-lg bg-card hover:shadow-md transition-shadow"
            >
              <div className="w-16 h-16 rounded-full bg-accent/10 flex items-center justify-center mb-4">
                <feature.icon className="h-8 w-8 text-accent" />
              </div>
              <h3 className="text-xl font-semibold mb-2">{feature.title}</h3>
              <p className="text-muted-foreground">{feature.description}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};
