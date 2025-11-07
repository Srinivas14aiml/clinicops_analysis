
import { Button } from "@/components/ui/button";
import Image from "next/image";
import Link from "next/link";
import { PlaceHolderImages } from "@/lib/placeholder-images";
import { Hospital } from "lucide-react";

export default function Home() {
  const landingImage = PlaceHolderImages.find(p => p.id === 'landing-page');
  
  return (
    <div className="relative min-h-screen w-full overflow-hidden bg-background">
      {landingImage && (
        <Image
          src={landingImage.imageUrl}
          alt={landingImage.description}
          fill
          className="absolute inset-0 object-cover z-0"
          data-ai-hint={landingImage.imageHint}
        />
      )}
      <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-primary/50 to-transparent z-10" />

      <div className="absolute top-4 left-4 z-20 flex items-center gap-2">
        <Hospital className="h-8 w-8 text-white" />
      </div>

      <div className="relative z-20 flex min-h-screen flex-col items-center justify-center text-center text-white p-4">
        <div className="max-w-3xl space-y-6">
          <h1 className="font-headline text-6xl md:text-7xl font-bold tracking-tighter text-white drop-shadow-lg">
            ClinicOps
          </h1>
          <p className="text-xl md:text-2xl text-white/90 drop-shadow-md">
            Built for Those Who Serve.
          </p>
          <div className="flex justify-center pt-4">
            <Button asChild size="lg" className="bg-primary hover:bg-primary/90 text-primary-foreground text-lg px-8 py-6 rounded-full shadow-lg transition-transform hover:scale-105">
              <Link href="/signup">Get Started</Link>
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
