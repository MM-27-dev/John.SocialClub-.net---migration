import { ArrowRight, Shield } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import heroImage from "@assets/stock_images/modern_technology_di_9d236c6d.jpg";

export function HeroSection() {
  return (
    <section className="min-h-screen flex items-center justify-center relative overflow-hidden">
      <div className="absolute inset-0 bg-gradient-to-br from-primary/20 via-background to-background" />
      
      <div className="max-w-7xl mx-auto px-6 py-24 relative z-10">
        <div className="grid lg:grid-cols-2 gap-12 items-center">
          <div className="space-y-8">
            <Badge className="gap-2" data-testid="badge-trust">
              <Shield className="h-3 w-3" />
              100% Business Logic Preserved
            </Badge>
            
            <div className="space-y-4">
              <h1 className="text-5xl font-bold tracking-tight" data-testid="text-hero-title">
                Migrate Legacy .NET to Modern .NET 8 with AI
              </h1>
              <p className="text-xl text-muted-foreground" data-testid="text-hero-subtitle">
                Automatically transform .NET Framework 4.8 applications into modern three-tier .NET 8 architecture with Blazor UI, Web API, and preserved business logic.
              </p>
            </div>

            <div className="flex flex-wrap gap-4">
              <Button size="lg" className="gap-2" data-testid="button-start-migration">
                Start Migration
                <ArrowRight className="h-4 w-4" />
              </Button>
              <Button size="lg" variant="outline" data-testid="button-view-demo">
                View Demo
              </Button>
            </div>

            <div className="flex flex-wrap gap-8 pt-4">
              <div>
                <div className="text-3xl font-bold text-primary">100%</div>
                <div className="text-sm text-muted-foreground">Logic Preserved</div>
              </div>
              <div>
                <div className="text-3xl font-bold text-primary">AI-Powered</div>
                <div className="text-sm text-muted-foreground">Code Analysis</div>
              </div>
              <div>
                <div className="text-3xl font-bold text-primary">Production</div>
                <div className="text-sm text-muted-foreground">Ready Output</div>
              </div>
            </div>
          </div>

          <div className="relative">
            <div className="absolute inset-0 bg-gradient-to-tr from-primary/30 to-transparent rounded-xl blur-3xl" />
            <img 
              src={heroImage} 
              alt="AI-powered code transformation" 
              className="relative rounded-xl shadow-2xl w-full"
              data-testid="img-hero"
            />
          </div>
        </div>
      </div>
    </section>
  );
}
