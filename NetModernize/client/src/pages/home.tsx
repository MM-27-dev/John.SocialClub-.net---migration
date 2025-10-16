import { Navigation } from "@/components/navigation";
import { HeroSection } from "@/components/hero-section";
import { FeaturesSection } from "@/components/features-section";
import { HowItWorks } from "@/components/how-it-works";

export default function Home() {
  return (
    <div className="min-h-screen">
      <Navigation />
      <HeroSection />
      <FeaturesSection />
      <HowItWorks />
      
      <section className="py-24 border-t" id="cta">
        <div className="max-w-4xl mx-auto px-6 text-center space-y-6">
          <h2 className="text-3xl font-bold">Ready to Modernize Your .NET Applications?</h2>
          <p className="text-muted-foreground text-lg">
            Start your AI-powered migration journey today and transform legacy code into modern, maintainable architecture.
          </p>
          <div className="pt-4">
            <a href="/dashboard">
              <button className="bg-primary text-primary-foreground hover-elevate active-elevate-2 px-8 py-3 rounded-md font-semibold" data-testid="button-cta">
                Start Your Migration
              </button>
            </a>
          </div>
        </div>
      </section>

      <footer className="border-t py-12">
        <div className="max-w-7xl mx-auto px-6">
          <div className="flex flex-col md:flex-row items-center justify-between gap-4">
            <div className="text-sm text-muted-foreground">
              © 2025 .NET Migrator. AI-Powered Legacy Migration Tool.
            </div>
            <div className="flex gap-6 text-sm text-muted-foreground">
              <a href="#" className="hover-elevate px-2 py-1">Documentation</a>
              <a href="#" className="hover-elevate px-2 py-1">API Reference</a>
              <a href="#" className="hover-elevate px-2 py-1">Support</a>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
