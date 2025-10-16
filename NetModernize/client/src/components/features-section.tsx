import { Search, Sparkles, ShieldCheck, RefreshCw } from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

const features = [
  {
    icon: Search,
    title: "Automated Analysis",
    description: "AI-powered deep code analysis extracts business logic, data models, and architectural patterns from your legacy codebase."
  },
  {
    icon: Sparkles,
    title: "AI-Powered Conversion",
    description: "Advanced GPT-4 models transform your Windows Forms UI to modern Blazor components while preserving all functionality."
  },
  {
    icon: ShieldCheck,
    title: "Quality Assurance",
    description: "Multi-layer validation ensures 100% business rule preservation with iterative refinement until perfect migration."
  },
  {
    icon: RefreshCw,
    title: "Three-Tier Architecture",
    description: "Generates modern .NET 8 solution with Blazor UI, Web API layer, and separated business/data access layers."
  }
];

export function FeaturesSection() {
  return (
    <section className="py-24" id="features">
      <div className="max-w-7xl mx-auto px-6">
        <div className="text-center space-y-4 mb-16">
          <h2 className="text-3xl font-semibold" data-testid="text-features-title">
            Powerful Migration Features
          </h2>
          <p className="text-muted-foreground text-lg max-w-2xl mx-auto">
            Enterprise-grade AI migration tool built for .NET developers
          </p>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
          {features.map((feature, index) => (
            <Card key={index} className="hover-elevate" data-testid={`card-feature-${index}`}>
              <CardHeader className="space-y-4">
                <div className="h-12 w-12 rounded-md bg-primary/10 flex items-center justify-center">
                  <feature.icon className="h-6 w-6 text-primary" />
                </div>
                <CardTitle className="text-xl">{feature.title}</CardTitle>
              </CardHeader>
              <CardContent>
                <CardDescription className="text-sm">{feature.description}</CardDescription>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </section>
  );
}
