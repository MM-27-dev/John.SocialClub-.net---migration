import { 
  type MigrationProject, 
  type InsertMigrationProject,
  type UploadedFile,
  type InsertUploadedFile,
  type MigrationResult,
  type InsertMigrationResult
} from "@shared/schema";
import { randomUUID } from "crypto";

export interface IStorage {
  // Migration Projects
  createProject(project: InsertMigrationProject): Promise<MigrationProject>;
  getProject(id: string): Promise<MigrationProject | undefined>;
  getAllProjects(): Promise<MigrationProject[]>;
  updateProjectStatus(id: string, status: string, progress: string): Promise<void>;
  
  // Uploaded Files
  createFile(file: InsertUploadedFile): Promise<UploadedFile>;
  getFilesByProject(projectId: string): Promise<UploadedFile[]>;
  
  // Migration Results
  createResult(result: InsertMigrationResult): Promise<MigrationResult>;
  getResultByProject(projectId: string): Promise<MigrationResult | undefined>;
  updateResultWithConvertedFiles(projectId: string, newFiles: any[]): Promise<void>;
  updateConversionStats(projectId: string, totalFiles: number, convertedFiles: number, failedFiles: number, failedFileNames: string[]): Promise<void>;
  deleteResultByProject(projectId: string): Promise<void>;
}

export class MemStorage implements IStorage {
  private projects: Map<string, MigrationProject>;
  private files: Map<string, UploadedFile>;
  private results: Map<string, MigrationResult>;

  constructor() {
    this.projects = new Map();
    this.files = new Map();
    this.results = new Map();
  }

  async createProject(insertProject: InsertMigrationProject): Promise<MigrationProject> {
    const id = randomUUID();
    const project: MigrationProject = {
      id,
      name: insertProject.name,
      status: insertProject.status || "pending",
      progress: insertProject.progress || "0",
      createdAt: new Date(),
      updatedAt: new Date(),
    };
    this.projects.set(id, project);
    return project;
  }

  async getProject(id: string): Promise<MigrationProject | undefined> {
    return this.projects.get(id);
  }

  async getAllProjects(): Promise<MigrationProject[]> {
    return Array.from(this.projects.values()).sort(
      (a, b) => b.createdAt.getTime() - a.createdAt.getTime()
    );
  }

  async updateProjectStatus(id: string, status: string, progress: string): Promise<void> {
    const project = this.projects.get(id);
    if (project) {
      project.status = status;
      project.progress = progress;
      project.updatedAt = new Date();
      this.projects.set(id, project);
    }
  }

  async createFile(insertFile: InsertUploadedFile): Promise<UploadedFile> {
    const id = randomUUID();
    const file: UploadedFile = {
      ...insertFile,
      id,
      createdAt: new Date(),
    };
    this.files.set(id, file);
    return file;
  }

  async getFilesByProject(projectId: string): Promise<UploadedFile[]> {
    return Array.from(this.files.values()).filter(
      (file) => file.projectId === projectId
    );
  }

  async createResult(insertResult: InsertMigrationResult): Promise<MigrationResult> {
    const id = randomUUID();
    const result: MigrationResult = {
      id,
      projectId: insertResult.projectId,
      analysisReport: insertResult.analysisReport || null,
      modernizedFiles: insertResult.modernizedFiles || null,
      migrationReport: insertResult.migrationReport || null,
      totalFiles: insertResult.totalFiles || "0",
      convertedFiles: insertResult.convertedFiles || "0",
      failedFiles: insertResult.failedFiles || "0",
      failedFileNames: insertResult.failedFileNames || [],
      createdAt: new Date(),
    };
    this.results.set(id, result);
    return result;
  }

  async getResultByProject(projectId: string): Promise<MigrationResult | undefined> {
    return Array.from(this.results.values()).find(
      (result) => result.projectId === projectId
    );
  }

  async updateResultWithConvertedFiles(projectId: string, newFiles: any[]): Promise<void> {
    const result = await this.getResultByProject(projectId);
    if (result) {
      const currentFiles = (result.modernizedFiles as any[]) || [];
      result.modernizedFiles = [...currentFiles, ...newFiles];
      this.results.set(result.id, result);
    }
  }

  async updateConversionStats(
    projectId: string, 
    totalFiles: number, 
    convertedFiles: number, 
    failedFiles: number, 
    failedFileNames: string[]
  ): Promise<void> {
    const result = await this.getResultByProject(projectId);
    if (result) {
      result.totalFiles = totalFiles.toString();
      result.convertedFiles = convertedFiles.toString();
      result.failedFiles = failedFiles.toString();
      result.failedFileNames = failedFileNames;
      this.results.set(result.id, result);
    }
  }

  async deleteResultByProject(projectId: string): Promise<void> {
    const result = await this.getResultByProject(projectId);
    if (result) {
      this.results.delete(result.id);
    }
  }
}

export const storage = new MemStorage();
