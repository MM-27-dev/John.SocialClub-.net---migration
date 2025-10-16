import { CheckCircle2, Circle, Loader2, XCircle, FileCheck, FileX } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { useQuery } from "@tanstack/react-query";
import { getPartialResults } from "@/lib/api";
import type { MigrationProject } from "@shared/schema";

type StageStatus = "pending" | "in-progress" | "completed" | "error";

interface MigrationStage {
  name: string;
  status: StageStatus;
  progress: number;
}

interface ProgressDashboardProps {
  project?: MigrationProject;
}

const StatusIcon = ({ status }: { status: StageStatus }) => {
  switch (status) {
    case "completed":
      return <CheckCircle2 className="h-5 w-5 text-chart-3" />;
    case "in-progress":
      return <Loader2 className="h-5 w-5 text-chart-2 animate-spin" />;
    case "error":
      return <XCircle className="h-5 w-5 text-destructive" />;
    default:
      return <Circle className="h-5 w-5 text-muted-foreground" />;
  }
};

const StatusBadge = ({ status }: { status: StageStatus }) => {
  const variants: Record<StageStatus, { label: string; className: string }> = {
    "pending": { label: "Pending", className: "bg-muted text-muted-foreground" },
    "in-progress": { label: "In Progress", className: "bg-chart-2/20 text-chart-2" },
    "completed": { label: "Complete", className: "bg-chart-3/20 text-chart-3" },
    "error": { label: "Error", className: "bg-destructive/20 text-destructive" }
  };

  const variant = variants[status];
  return <Badge className={variant.className}>{variant.label}</Badge>;
};

function getStagesFromProject(project?: MigrationProject): MigrationStage[] {
  if (!project) {
    return [
      { name: "Analysis", status: "pending", progress: 0 },
      { name: "Conversion", status: "pending", progress: 0 },
      { name: "Validation", status: "pending", progress: 0 },
      { name: "Output", status: "pending", progress: 0 }
    ];
  }

  const progress = parseInt(project.progress) || 0;
  const status = project.status as StageStatus;
  
  const stages: MigrationStage[] = [
    { 
      name: "Analysis", 
      status: progress > 0 ? (progress >= 25 ? "completed" : "in-progress") : "pending",
      progress: Math.min(100, progress * 4)
    },
    { 
      name: "Conversion", 
      status: progress > 25 ? (progress >= 50 ? "completed" : "in-progress") : "pending",
      progress: Math.max(0, Math.min(100, (progress - 25) * 4))
    },
    { 
      name: "Validation", 
      status: progress > 50 ? (progress >= 75 ? "completed" : "in-progress") : "pending",
      progress: Math.max(0, Math.min(100, (progress - 50) * 4))
    },
    { 
      name: "Output", 
      status: progress > 75 ? (progress >= 100 ? "completed" : "in-progress") : "pending",
      progress: Math.max(0, Math.min(100, (progress - 75) * 4))
    }
  ];

  if (status === "error") {
    stages.forEach(stage => {
      if (stage.status === "in-progress") {
        stage.status = "error";
      }
    });
  }

  return stages;
}

export function ProgressDashboard({ project }: ProgressDashboardProps) {
  const stages = getStagesFromProject(project);
  const overallProgress = parseInt(project?.progress || "0");
  
  // Fetch partial results during migration (when status is converting)
  const { data: partialResults } = useQuery({
    queryKey: ["/api/projects", project?.id, "partial-results"],
    queryFn: () => project?.id ? getPartialResults(project.id) : Promise.resolve(null),
    enabled: !!project?.id && project?.status === "converting",
    refetchInterval: 2000, // Poll every 2 seconds during conversion
  });

  const isConverting = project?.status === "converting";
  const showConversionStats = isConverting && partialResults;

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between gap-4">
            <CardTitle>Migration Progress</CardTitle>
            <Badge variant="outline" className="text-lg font-semibold" data-testid="text-progress-percentage">
              {overallProgress}%
            </Badge>
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          <Progress value={overallProgress} className="h-2" />
          
          {showConversionStats && (
            <div className="grid grid-cols-3 gap-4 pt-4 border-t">
              <div className="flex items-center gap-2">
                <FileCheck className="h-4 w-4 text-chart-3" />
                <div>
                  <p className="text-sm font-medium" data-testid="text-converted-files">
                    {partialResults.convertedFiles}/{partialResults.totalFiles}
                  </p>
                  <p className="text-xs text-muted-foreground">Files converted</p>
                </div>
              </div>
              
              {partialResults.failedFiles > 0 && (
                <div className="flex items-center gap-2">
                  <FileX className="h-4 w-4 text-destructive" />
                  <div>
                    <p className="text-sm font-medium text-destructive" data-testid="text-failed-files">
                      {partialResults.failedFiles}
                    </p>
                    <p className="text-xs text-muted-foreground">Failed</p>
                  </div>
                </div>
              )}
              
              <div className="flex items-center gap-2">
                <Loader2 className="h-4 w-4 text-chart-2 animate-spin" />
                <div>
                  <p className="text-sm font-medium">Converting...</p>
                  <p className="text-xs text-muted-foreground">In progress</p>
                </div>
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-4">
        {stages.map((stage, index) => (
          <Card key={index} className="hover-elevate" data-testid={`stage-card-${index}`}>
            <CardHeader className="space-y-4">
              <div className="flex items-center justify-between">
                <StatusIcon status={stage.status} />
                <StatusBadge status={stage.status} />
              </div>
              <CardTitle className="text-lg">{stage.name}</CardTitle>
            </CardHeader>
            <CardContent>
              <Progress value={stage.progress} className="h-1.5" />
              <p className="text-xs text-muted-foreground mt-2">{stage.progress}% complete</p>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
