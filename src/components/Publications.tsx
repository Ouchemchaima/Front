// src/components/Publications.tsx
import { useState, useEffect } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Calendar, MapPin, ArrowRight } from "lucide-react";
import { useNavigate } from "react-router-dom";

interface PublicationDTO {
  id: string;
  title: string;
  location: string;
  date: string; // ISO string
  description: string;
  imageUrl: string | null; // URL complète ou null
}

export const Publications = () => {
  const [publications, setPublications] = useState<PublicationDTO[]>([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchPublications = async () => {
      try {
        const response = await fetch("http://localhost:9090/api/publications");
        if (!response.ok) throw new Error("Erreur de chargement");
        const data: PublicationDTO[] = await response.json();
        setPublications(data);
      } catch (err) {
        console.error("Erreur API publications:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchPublications();
  }, []);

  if (loading) {
    return (
      <section className="py-16 bg-background">
        <div className="container mx-auto px-4 text-center">
          <p className="text-muted-foreground">Chargement des événements...</p>
        </div>
      </section>
    );
  }

  if (publications.length === 0) return null;

  return (
    <section className="py-16 bg-background">
      <div className="container mx-auto px-4">
        <div className="text-center mb-12">
          <h2 className="text-4xl font-bold mb-4">Nos Événements & Publications</h2>
          <p className="text-xl text-muted-foreground">
            Suivez notre actualité et nos participations
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {publications.map((pub) => (
            <Card
              key={pub.id}
              className="overflow-hidden hover:shadow-lg transition-shadow group"
            >
              <div className="relative h-64 overflow-hidden">
                <img
                  src={pub.imageUrl || "/placeholder-event.jpg"}
                  alt={pub.title}
                  className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                  onError={(e) => {
                    e.currentTarget.src = "/placeholder-event.jpg";
                  }}
                />
                <div className="absolute inset-0 bg-gradient-to-t from-background/90 via-background/20 to-transparent" />
                <div className="absolute bottom-4 left-4 right-4">
                  <h3 className="text-2xl font-bold text-foreground mb-2">{pub.title}</h3>
                </div>
              </div>

              <CardContent className="pt-4">
                <div className="flex items-center gap-4 text-sm text-muted-foreground mb-3">
                  <div className="flex items-center gap-1">
                    <Calendar className="h-4 w-4" />
                    <span>{new Date(pub.date).toLocaleDateString("fr-FR")}</span>
                  </div>
                  <div className="flex items-center gap-1">
                    <MapPin className="h-4 w-4" />
                    <span>{pub.location}</span>
                  </div>
                </div>
                <p className="text-muted-foreground line-clamp-2">{pub.description}</p>
                <Button
                  variant="ghost"
                  className="mt-3 p-0 h-auto font-semibold hover:bg-transparent"
                  onClick={() => navigate(`/publication/${pub.id}`)}
                >
                  Voir l'événement
                  <ArrowRight className="ml-2 h-4 w-4" />
                </Button>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </section>
  );
};