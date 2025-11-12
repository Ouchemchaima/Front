import { Star } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { toast } from "sonner";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { useEffect, useState } from "react";
import { format } from "date-fns";
import { fr } from "date-fns/locale";

// === Schéma de validation ===
const reviewSchema = z.object({
  fullName: z.string().trim().min(2).max(100),
  email: z.string().trim().email().max(255),
  rating: z.coerce.number().int().min(1).max(5),
  comment: z.string().trim().min(10).max(500),
  city: z.string().optional(),
});

// === Types ===
type Review = {
  id: number;
  fullName: string;
  rating: number;
  comment: string;
  city?: string;
  submittedAt: string;
};

type ReviewCreate = z.infer<typeof reviewSchema>;

export const Testimonials = () => {
  const [reviews, setReviews] = useState<Review[]>([]);
  const [loading, setLoading] = useState(false);

  const form = useForm<ReviewCreate>({
    resolver: zodResolver(reviewSchema),
    defaultValues: {
      fullName: "",
      email: "",
      rating: 5,
      comment: "",
      city: "",
    },
  });

  // === Charger les 3 derniers avis ===
  const fetchReviews = async () => {
    try {
      const res = await fetch("http://localhost:9090/api/reviews/latest");
      if (!res.ok) throw new Error("Impossible de charger les avis");
      const data: Review[] = await res.json();
      setReviews(data);
    } catch (err) {
      toast.error("Erreur lors du chargement des avis");
    }
  };

  useEffect(() => {
    fetchReviews();
  }, []);

  // === Soumettre un avis ===
  const onSubmit = async (data: ReviewCreate) => {
    setLoading(true);
    try {
      const res = await fetch("http://localhost:9090/api/reviews", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          fullName: data.fullName,
          email: data.email,
          rating: data.rating,
          comment: data.comment,
          city: data.city || null,
        }),
      });

      if (!res.ok) {
        const error = await res.text();
        throw new Error(error || "Erreur lors de l'envoi");
      }

      toast.success("Merci pour votre avis ! Il sera publié après validation.");
      form.reset();
      fetchReviews(); // Rafraîchir les avis (si admin approuve en temps réel)
    } catch (err: any) {
      toast.error(err.message || "Une erreur est survenue");
    } finally {
      setLoading(false);
    }
  };

  // === Fonction pour afficher les étoiles ===
  const renderStars = (rating: number) => {
    return [...Array(5)].map((_, i) => (
      <Star
        key={i}
        className={`h-5 w-5 ${i < rating ? "fill-accent text-accent" : "text-muted"}`}
      />
    ));
  };

  return (
    <section className="py-16 bg-muted/30">
      <div className="container mx-auto px-4">
        <div className="text-center mb-12">
          <h2 className="text-4xl font-bold mb-4">Avis de Nos Clients</h2>
          <p className="text-xl text-muted-foreground">
            Découvrez ce que nos clients disent de nos produits
          </p>
        </div>

        {/* === Affichage des avis === */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 max-w-6xl mx-auto mb-16">
          {reviews.length === 0 ? (
            <p className="col-span-3 text-center text-muted-foreground">
              Aucun avis pour le moment...
            </p>
          ) : (
            reviews.map((review) => (
              <Card key={review.id} className="border-border hover:shadow-lg transition-shadow">
                <CardContent className="pt-6">
                  <div className="flex gap-1 mb-4">{renderStars(review.rating)}</div>
                  <p className="text-muted-foreground mb-4 italic">"{review.comment}"</p>
                  <div className="border-t border-border pt-4">
                    <p className="font-semibold">{review.fullName}</p>
                    {review.city && <p className="text-sm text-muted-foreground">{review.city}</p>}
                    <p className="text-xs text-muted-foreground mt-1">
                      {format(new Date(review.submittedAt), "dd MMMM yyyy", { locale: fr })}
                    </p>
                  </div>
                </CardContent>
              </Card>
            ))
          )}
        </div>

        {/* === Formulaire === */}
        <div className="max-w-2xl mx-auto">
          <Card className="border-border">
            <CardContent className="pt-6">
              <h3 className="text-2xl font-bold mb-6 text-center">Partagez Votre Avis</h3>
              <Form {...form}>
                <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
                  <FormField
                    control={form.control}
                    name="fullName"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Nom Complet</FormLabel>
                        <FormControl>
                          <Input placeholder="Votre nom" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="email"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Email</FormLabel>
                        <FormControl>
                          <Input type="email" placeholder="votre@email.com" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="city"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Ville (optionnel)</FormLabel>
                        <FormControl>
                          <Input placeholder="Tunis, Sousse..." {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="rating"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Évaluation</FormLabel>
                        <FormControl>
                          <RadioGroup
                            onValueChange={(v) => field.onChange(parseInt(v))}
                            value={field.value.toString()}
                            className="flex gap-4 flex-wrap"
                          >
                            {[5, 4, 3, 2, 1].map((r) => (
                              <div key={r} className="flex items-center space-x-2">
                                <RadioGroupItem value={r.toString()} id={`r${r}`} />
                                <Label htmlFor={`r${r}`} className="flex gap-1 cursor-pointer">
                                  {[...Array(r)].map((_, i) => (
                                    <Star key={i} className="h-4 w-4 fill-accent text-accent" />
                                  ))}
                                </Label>
                              </div>
                            ))}
                          </RadioGroup>
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="comment"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Votre Avis</FormLabel>
                        <FormControl>
                          <Textarea
                            placeholder="Partagez votre expérience avec nos produits..."
                            className="min-h-[120px]"
                            {...field}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <Button type="submit" className="w-full" disabled={loading}>
                    {loading ? "Envoi en cours..." : "Soumettre Mon Avis"}
                  </Button>
                </form>
              </Form>
            </CardContent>
          </Card>
        </div>
      </div>
    </section>
  );
};