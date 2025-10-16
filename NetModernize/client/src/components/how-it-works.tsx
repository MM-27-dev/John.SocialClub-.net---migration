import { Upload, Brain, Cog, Download } from "lucide-react";

const steps = [
  {
    number: "01",
    icon: Upload,
    title: "Upload Project Files",
    description: "Drag and drop your legacy .NET Framework solution files (.cs, .sln, .csproj) for analysis."
  },
  {
    number: "02",
    icon: Brain,
    title: "AI Analysis & Planning",
    description: "Our AI analyzes your codebase, extracts business logic, and creates a modernization plan."
  },
  {
    number: "03",
    icon: Cog,
    title: "Automated Migration",
    description: "GPT-4 transforms your application to .NET 8 with Blazor UI and Web API architecture."
  },
  {
    number: "04",
    icon: Download,
    title: "Download Modern Code",
    description: "Get your production-ready .NET 8 solution with complete documentation and reports."
  }
];

export function HowItWorks() {
  return (
    <section className="py-24 bg-muted/30" id="how-it-works">
      <div className="max-w-7xl mx-auto px-6">
        <div className="text-center space-y-4 mb-16">
          <h2 className="text-3xl font-semibold" data-testid="text-how-title">
            How It Works
          </h2>
          <p className="text-muted-foreground text-lg max-w-2xl mx-auto">
            Four simple steps to modernize your legacy .NET applications
          </p>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
          {steps.map((step, index) => (
            <div key={index} className="relative" data-testid={`step-${index}`}>
              {index < steps.length - 1 && (
                <div className="hidden lg:block absolute top-12 left-full w-full h-0.5 bg-border" 
                     style={{ transform: 'translateX(-50%)' }} />
              )}
              
              <div className="relative">
                <div className="flex items-center gap-4 mb-4">
                  <div className="h-14 w-14 rounded-md bg-primary flex items-center justify-center text-primary-foreground font-bold text-lg">
                    <step.icon className="h-6 w-6" />
                  </div>
                  <span className="text-4xl font-bold text-muted-foreground/20">{step.number}</span>
                </div>
                
                <h3 className="text-xl font-semibold mb-2">{step.title}</h3>
                <p className="text-muted-foreground text-sm">{step.description}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
