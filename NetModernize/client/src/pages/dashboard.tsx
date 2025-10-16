import { useState, useEffect } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Navigation } from "@/components/navigation";
import { UploadInterface } from "@/components/upload-interface";
import { ProgressDashboard } from "@/components/progress-dashboard";
import { CodeComparison } from "@/components/code-comparison";
import { Download, FileText } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { useToast } from "@/hooks/use-toast";
import { createProject, getAllProjects, getProject, startMigration } from "@/lib/api";
import { queryClient } from "@/lib/queryClient";

export default function Dashboard() {
  const [selectedProjectId, setSelectedProjectId] = useState<string | null>(null);
  const [newProjectName, setNewProjectName] = useState("");
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);
  const { toast } = useToast();

  const { data: projects } = useQuery({
    queryKey: ["/api/projects"],
    queryFn: getAllProjects,
  });

  const { data: currentProject, refetch: refetchProject } = useQuery({
    queryKey: ["/api/projects", selectedProjectId],
    queryFn: () => {
      if (!selectedProjectId) return Promise.resolve(undefined);
      return getProject(selectedProjectId);
    },
    enabled: !!selectedProjectId,
    refetchInterval: (query) => {
      const project = query.state.data;
      // Poll every 2 seconds if migration is in progress
      if (project && !["completed", "error", "pending"].includes(project.status)) {
        return 2000;
      }
      return false;
    },
  });

  const createProjectMutation = useMutation({
    mutationFn: createProject,
    onSuccess: (project) => {
      queryClient.invalidateQueries({ queryKey: ["/api/projects"] });
      setSelectedProjectId(project.id);
      setNewProjectName("");
      setIsCreateDialogOpen(false);
      toast({
        title: "Project created",
        description: `Project "${project.name}" created successfully`,
      });
    },
  });

  const migrateMutation = useMutation({
    mutationFn: startMigration,
    onSuccess: () => {
      toast({
        title: "Migration started",
        description: "Your project is being migrated. This may take a few minutes.",
      });
      refetchProject();
    },
  });

  useEffect(() => {
    if (projects && projects.length > 0 && !selectedProjectId) {
      setSelectedProjectId(projects[0].id);
    }
  }, [projects, selectedProjectId]);

  const handleCreateProject = () => {
    if (newProjectName.trim()) {
      createProjectMutation.mutate(newProjectName.trim());
    }
  };

  const handleStartMigration = () => {
    if (selectedProjectId) {
      migrateMutation.mutate(selectedProjectId);
    }
  };

  const showProgress = currentProject && currentProject.status !== "pending";
  const hasNoProject = !currentProject;
  const hasProject = !!currentProject;

  return (
    <div className="min-h-screen" id="dashboard">
      <Navigation />
      
      <div className="max-w-7xl mx-auto px-6 py-12">
        <div className="space-y-8">
          <div className="flex items-center justify-between gap-4 flex-wrap">
            <div>
              <h1 className="text-3xl font-bold" data-testid="text-dashboard-title">Migration Dashboard</h1>
              <p className="text-muted-foreground mt-2">
                {currentProject ? currentProject.name : "Start your .NET Framework to .NET 8 migration"}
              </p>
            </div>
            <div className="flex gap-3 flex-wrap">
              <Dialog open={isCreateDialogOpen} onOpenChange={setIsCreateDialogOpen}>
                <DialogTrigger asChild>
                  <Button variant="outline" data-testid="button-new-project">
                    New Project
                  </Button>
                </DialogTrigger>
                <DialogContent>
                  <DialogHeader>
                    <DialogTitle>Create Migration Project</DialogTitle>
                  </DialogHeader>
                  <div className="space-y-4 pt-4">
                    <Input
                      placeholder="Project name"
                      value={newProjectName}
                      onChange={(e) => setNewProjectName(e.target.value)}
                      onKeyDown={(e) => e.key === "Enter" && handleCreateProject()}
                      data-testid="input-project-name"
                    />
                    <Button 
                      onClick={handleCreateProject} 
                      disabled={!newProjectName.trim() || createProjectMutation.isPending}
                      className="w-full"
                      data-testid="button-create"
                    >
                      Create Project
                    </Button>
                  </div>
                </DialogContent>
              </Dialog>
              
              <Button 
                variant="outline" 
                className="gap-2" 
                disabled={!currentProject || currentProject.status !== "completed"}
                data-testid="button-report"
              >
                <FileText className="h-4 w-4" />
                View Report
              </Button>
              <Button 
                className="gap-2" 
                disabled={!currentProject || currentProject.status !== "completed"}
                onClick={() => {
                  if (selectedProjectId) {
                    window.location.href = `/api/projects/${selectedProjectId}/download`;
                  }
                }}
                data-testid="button-download"
              >
                <Download className="h-4 w-4" />
                Download Project
              </Button>
            </div>
          </div>

          {projects && projects.length > 1 && (
            <div className="flex gap-2 flex-wrap">
              {projects.map((project) => (
                <Button
                  key={project.id}
                  variant={selectedProjectId === project.id ? "default" : "outline"}
                  size="sm"
                  onClick={() => setSelectedProjectId(project.id)}
                  data-testid={`button-project-${project.id}`}
                >
                  {project.name}
                </Button>
              ))}
            </div>
          )}

          {hasNoProject && (
            <div className="flex flex-col items-center justify-center py-16 space-y-6">
              <div className="text-center space-y-3">
                <h2 className="text-2xl font-semibold">Get Started with Migration</h2>
                <p className="text-muted-foreground max-w-md">
                  Create a new migration project to begin converting your .NET Framework application to .NET 8
                </p>
              </div>
              <Button 
                size="lg" 
                onClick={() => setIsCreateDialogOpen(true)}
                data-testid="button-create-first-project"
              >
                Create Your First Project
              </Button>
            </div>
          )}

          {hasProject && currentProject.status === "pending" && (
            <UploadInterface 
              projectId={selectedProjectId || undefined}
              onFilesUploaded={() => refetchProject()}
              onStartMigration={handleStartMigration}
              projectStatus={currentProject?.status}
              isMigrating={migrateMutation.isPending}
            />
          )}

          {showProgress && (
            <div className="space-y-6">
              <ProgressDashboard project={currentProject} />
              <CodeComparison />
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
