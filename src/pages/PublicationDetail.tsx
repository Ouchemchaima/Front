// src/pages/PublicationDetail.tsx
import { useParams, useNavigate } from "react-router-dom";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { Button } from "@/components/ui/button";
import { ArrowLeft, Calendar, MapPin } from "lucide-react";
import { useState, useEffect } from "react";

interface PublicationDTO {
  id: string;
  title: string;
  location: string;
  date: string; // ISO string
  description: string;
  imageUrl: string | null; // URL complète ou null
}

const PublicationDetail = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [publication, setPublication] = useState<PublicationDTO | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  useEffect(() => {
    const fetchPublication = async () => {
      if (!id) return;
      try {
        const response = await fetch(`http://localhost:9090/api/publications/${id}`);
        if (!response.ok) throw new Error("Publication introuvable");
        const data: PublicationDTO = await response.json();
        setPublication(data);
      } catch (err) {
        console.error("Erreur API publication:", err);
        setError(true);
      } finally {
        setLoading(false);
      }
    };

    fetchPublication();
  }, [id]);

  if (loading) {
    return (
      <div className="min-h-screen flex flex-col">
        <Header />
        <main className="flex-1 flex items-center justify-center">
          <p className="text-muted-foreground">Chargement de la publication...</p>
        </main>
        <Footer />
      </div>
    );
  }

  if (error || !publication) {
    return (
      <div className="min-h-screen flex flex-col">
        <Header />
        <div className="flex-1 flex items-center justify-center">
          <div className="text-center">
            <p className="text-xl text-muted-foreground mb-4">Publication introuvable</p>
            <Button onClick={() => navigate('/')}>Retour à l'accueil</Button>
          </div>
        </div>
        <Footer />
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col">
      <Header />

      <main className="flex-1 py-12">
        <div className="container mx-auto px-4 max-w-4xl">
          <Button
            variant="ghost"
            onClick={() => navigate('/')}
            className="mb-6"
          >
            <ArrowLeft className="mr-2 h-4 w-4" />
            Retour
          </Button>

          <article className="bg-card rounded-lg overflow-hidden shadow-lg">
            {publication.imageUrl && (
              <div className="aspect-video w-full overflow-hidden">
                <img
                  src={publication.imageUrl}
                  alt={publication.title}
                  className="w-full h-full object-cover"
                  onError={(e) => {
                    e.currentTarget.src = "/placeholder-event.jpg";
                  }}
                />
              </div>
            )}

            <div className="p-8">
              <h1 className="text-4xl font-bold mb-6">{publication.title}</h1>

              <div className="flex flex-wrap gap-4 text-muted-foreground mb-6">
                <div className="flex items-center gap-2">
                  <Calendar className="h-4 w-4" />
                  <span>{new Date(publication.date).toLocaleDateString("fr-FR")}</span>
                </div>
                <div className="flex items-center gap-2">
                  <MapPin className="h-4 w-4" />
                  <span>{publication.location}</span>
                </div>
              </div>
              <div className="prose prose-lg max-w-none">
                <p className="text-lg leading-relaxed whitespace-pre-wrap">
                  {publication.description}
                </p>
              </div>
            </div>
          </article>
        </div>
      </main>

      <Footer />
    </div>
  );
};

export default PublicationDetail;