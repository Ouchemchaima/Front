// src/components/Certificates.tsx
import { useState, useEffect } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Eye, Calendar } from "lucide-react";
import { Dialog, DialogContent } from "@/components/ui/dialog";

interface CertificatDTO {
  id: string;
  title: string;
  issuer: string;
  date: string; // ISO string
  description: string;
  imageUrl: string | null; // URL complète ou null
}

export const Certificates = () => {
  const [certificates, setCertificates] = useState<CertificatDTO[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedCert, setSelectedCert] = useState<CertificatDTO | null>(null);

  useEffect(() => {
    const fetchCertificates = async () => {
      try {
        const response = await fetch("http://localhost:9090/api/certificats");
        if (!response.ok) throw new Error("Erreur de chargement");
        const data: CertificatDTO[] = await response.json();
        setCertificates(data);
      } catch (err) {
        console.error("Erreur API certificats:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchCertificates();
  }, []);

  if (loading) {
    return (
      <section className="py-16 bg-muted/30">
        <div className="container mx-auto px-4 text-center">
          <p className="text-muted-foreground">Chargement des certificats...</p>
        </div>
      </section>
    );
  }

  if (certificates.length === 0) return null;

  return (
    <section className="py-16 bg-muted/30">
      <div className="container mx-auto px-4">
        <div className="text-center mb-12">
          <h2 className="text-4xl font-bold mb-4">Nos Certificats & Labels</h2>
          <p className="text-xl text-muted-foreground">
            Des reconnaissances qui garantissent notre qualité
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {certificates.map((cert) => (
            <Card
              key={cert.id}
              className="text-center hover:shadow-lg transition-shadow p-6 cursor-pointer"
              onClick={() => setSelectedCert(cert)}
            >
              <CardContent className="flex flex-col items-center">
                <div className="w-32 h-32 rounded-lg overflow-hidden mb-4 bg-gray-100">
                  {cert.imageUrl ? (
                    <img
                      src={cert.imageUrl}
                      alt={cert.title}
                      className="w-full h-full object-cover"
                      onError={(e) => {
                        e.currentTarget.src = "/placeholder-cert.jpg";
                      }}
                    />
                  ) : (
                    <div className="w-full h-full bg-gray-200 flex items-center justify-center">
                      <span className="text-xs text-muted-foreground">Pas d'image</span>
                    </div>
                  )}
                </div>
                <div className="inline-block px-3 py-1 bg-primary/10 text-primary rounded-full text-sm font-semibold mb-3">
                  {new Date(cert.date).toLocaleDateString("fr-FR")}
                </div>
                <h3 className="text-xl font-semibold mb-2">{cert.title}</h3>
                <p className="text-sm text-muted-foreground mb-1">{cert.issuer}</p>
                <p className="text-muted-foreground text-sm line-clamp-2">{cert.description}</p>
                <Button variant="ghost" size="sm" className="mt-3">
                  <Eye className="h-4 w-4 mr-2" />
                  Voir détails
                </Button>
              </CardContent>
            </Card>
          ))}
        </div>

        {selectedCert && (
          <Dialog open={!!selectedCert} onOpenChange={() => setSelectedCert(null)}>
            <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
              <div className="bg-card rounded-lg overflow-hidden">
                <div className="aspect-video w-full overflow-hidden bg-muted">
                  {selectedCert.imageUrl ? (
                    <img
                      src={selectedCert.imageUrl}
                      alt={selectedCert.title}
                      className="w-full h-full object-contain"
                      onError={(e) => {
                        e.currentTarget.src = "/placeholder-cert.jpg";
                      }}
                    />
                  ) : (
                    <div className="w-full h-full bg-gray-200 flex items-center justify-center">
                      <span className="text-muted-foreground">Aucune image</span>
                    </div>
                  )}
                </div>

                <div className="p-8">
                  <h2 className="text-4xl font-bold mb-6">{selectedCert.title}</h2>

                  <div className="flex flex-wrap gap-4 text-muted-foreground mb-6">
                    <div className="flex items-center gap-2">
                      <Calendar className="h-4 w-4" />
                      <span>{new Date(selectedCert.date).toLocaleDateString("fr-FR")}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="font-semibold">Émetteur:</span>
                      <span>{selectedCert.issuer}</span>
                    </div>
                  </div>

                  <div className="prose prose-lg max-w-none">
                    <p className="text-lg leading-relaxed">{selectedCert.description}</p>
                  </div>
                </div>
              </div>
            </DialogContent>
          </Dialog>
        )}
      </div>
    </section>
  );
};