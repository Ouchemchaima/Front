// src/components/Articles.tsx
import { useState, useEffect } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Calendar, ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useNavigate } from "react-router-dom";

interface ArticleDTO {
  id: string;
  title: string;
  excerpt: string;
  date: string;
  imageUrl?: string | null; // URL complète ou null
}

export const Articles = () => {
  const [articles, setArticles] = useState<ArticleDTO[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchArticles = async () => {
      try {
        const response = await fetch("http://localhost:9090/api/articles");
        if (!response.ok) throw new Error("Erreur lors du chargement des articles");
        const data: ArticleDTO[] = await response.json();
        setArticles(data);
      } catch (err) {
        setError(err instanceof Error ? err.message : "Erreur inconnue");
      } finally {
        setLoading(false);
      }
    };

    fetchArticles();
  }, []);

  if (loading) {
    return (
      <section className="py-16 bg-background">
        <div className="container mx-auto px-4 text-center">
          <p className="text-muted-foreground">Chargement des articles...</p>
        </div>
      </section>
    );
  }

  if (error || articles.length === 0) {
    return null; // ou un message personnalisé
  }

  return (
    <section className="py-16 bg-background">
      <div className="container mx-auto px-4">
        <div className="text-center mb-12">
          <h2 className="text-4xl font-bold mb-4">Actualités & Articles</h2>
          <p className="text-xl text-muted-foreground">
            Découvrez nos dernières actualités et conseils
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {articles.map((article) => (
            <Card
              key={article.id}
              className="hover:shadow-lg transition-shadow overflow-hidden group cursor-pointer"
              onClick={() => navigate(`/article/${article.id}`)}
            >
              {/* Image */}
              <div className="h-48 bg-muted overflow-hidden">
                {article.imageUrl ? (
                  <img
                    src={article.imageUrl}
                    alt={article.title}
                    className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                    onError={(e) => {
                      e.currentTarget.src = "/placeholder-article.jpg";
                    }}
                  />
                ) : (
                  <div className="w-full h-full bg-gray-200 flex items-center justify-center">
                    <span className="text-sm text-muted-foreground">Pas d'image</span>
                  </div>
                )}
              </div>

              <CardHeader>
                <div className="flex items-center gap-2 text-sm text-muted-foreground mb-2">
                  <Calendar className="h-4 w-4" />
                  <span>{new Date(article.date).toLocaleDateString("fr-FR")}</span>
                </div>
                <CardTitle className="text-xl line-clamp-2 group-hover:text-primary transition-colors">
                  {article.title}
                </CardTitle>
              </CardHeader>

              <CardContent>
                <CardDescription className="text-base mb-4 line-clamp-3">
                  {article.excerpt}
                </CardDescription>
                <Button
                  variant="ghost"
                  className="p-0 h-auto font-semibold hover:bg-transparent"
                  onClick={(e) => {
                    e.stopPropagation();
                    navigate(`/article/${article.id}`);
                  }}
                >
                  Lire la suite
                  <ArrowRight className="ml-2 h-4 w-4 transition-transform group-hover:translate-x-1" />
                </Button>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </section>
  );
};