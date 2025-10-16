import type { MigrationProject, UploadedFile, MigrationResult } from "@shared/schema";

export async function createProject(name: string): Promise<MigrationProject> {
  const response = await fetch("/api/projects", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ name }),
  });
  
  if (!response.ok) throw new Error("Failed to create project");
  return response.json();
}

export async function getAllProjects(): Promise<MigrationProject[]> {
  const response = await fetch("/api/projects");
  if (!response.ok) throw new Error("Failed to fetch projects");
  return response.json();
}

export async function getProject(id: string): Promise<MigrationProject> {
  const response = await fetch(`/api/projects/${id}`);
  if (!response.ok) throw new Error("Failed to fetch project");
  return response.json();
}

export async function uploadFiles(projectId: string, files: File[]): Promise<{ files: UploadedFile[] }> {
  const formData = new FormData();
  files.forEach(file => formData.append("files", file));
  
  const response = await fetch(`/api/projects/${projectId}/upload`, {
    method: "POST",
    body: formData,
  });
  
  if (!response.ok) throw new Error("Failed to upload files");
  return response.json();
}

export async function getProjectFiles(projectId: string): Promise<UploadedFile[]> {
  const response = await fetch(`/api/projects/${projectId}/files`);
  if (!response.ok) throw new Error("Failed to fetch files");
  return response.json();
}

export async function startMigration(projectId: string): Promise<{ message: string; projectId: string }> {
  const response = await fetch(`/api/projects/${projectId}/migrate`, {
    method: "POST",
  });
  
  if (!response.ok) throw new Error("Failed to start migration");
  return response.json();
}

export async function getMigrationResults(projectId: string): Promise<MigrationResult> {
  const response = await fetch(`/api/projects/${projectId}/results`);
  if (!response.ok) throw new Error("Failed to fetch results");
  return response.json();
}

export async function getPartialResults(projectId: string): Promise<{
  status: string;
  progress: string;
  totalFiles: number;
  convertedFiles: number;
  failedFiles: number;
  failedFileNames: string[];
  modernizedFiles: any[];
  analysisReport: any;
}> {
  const response = await fetch(`/api/projects/${projectId}/partial-results`);
  if (!response.ok) throw new Error("Failed to fetch partial results");
  return response.json();
}
