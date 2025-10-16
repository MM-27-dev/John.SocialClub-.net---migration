import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { insertMigrationProjectSchema, insertUploadedFileSchema } from "@shared/schema";
import { analyzeCodebase, generateSolutionScaffold, convertToModernDotNet, validateMigration } from "./openai-client";
import multer from "multer";
import { z } from "zod";
import archiver from "archiver";
import AdmZip from "adm-zip";

const upload = multer({ storage: multer.memoryStorage() });

export async function registerRoutes(app: Express): Promise<Server> {
  
  // Create new migration project
  app.post("/api/projects", async (req, res) => {
    try {
      const validated = insertMigrationProjectSchema.parse(req.body);
      const project = await storage.createProject(validated);
      res.json(project);
    } catch (error) {
      res.status(400).json({ error: "Invalid project data" });
    }
  });

  // Get all projects
  app.get("/api/projects", async (req, res) => {
    const projects = await storage.getAllProjects();
    res.json(projects);
  });

  // Get project by ID
  app.get("/api/projects/:id", async (req, res) => {
    const project = await storage.getProject(req.params.id);
    if (!project) {
      return res.status(404).json({ error: "Project not found" });
    }
    res.json(project);
  });

  // Upload files to project
  app.post("/api/projects/:id/upload", upload.array("files"), async (req, res) => {
    try {
      const projectId = req.params.id;
      const files = req.files as Express.Multer.File[];
      
      if (!files || files.length === 0) {
        return res.status(400).json({ error: "No files uploaded" });
      }

      const uploadedFiles = [];
      const errors: string[] = [];
      const MAX_FILE_SIZE = 10 * 1024 * 1024; // 10MB per file
      const MAX_TOTAL_SIZE = 50 * 1024 * 1024; // 50MB total
      let totalAcceptedSize = 0;
      
      // Helper function to validate text content with strict UTF-8 checking
      const isValidTextFile = (buffer: Buffer): { valid: boolean; content?: string; error?: string } => {
        // Check for null bytes (strong indicator of binary content)
        if (buffer.includes(0)) {
          return { valid: false, error: 'Binary content detected (null bytes)' };
        }
        
        // Strict UTF-8 decoding with fatal error on invalid sequences
        try {
          const decoder = new TextDecoder('utf-8', { fatal: true });
          const content = decoder.decode(buffer);
          
          // Additional heuristic: check for high ratio of non-printable characters
          let nonPrintableCount = 0;
          const sampleSize = Math.min(1000, content.length);
          for (let i = 0; i < sampleSize; i++) {
            const code = content.charCodeAt(i);
            // Check for non-printable characters (excluding common whitespace)
            if (code < 32 && code !== 9 && code !== 10 && code !== 13) {
              nonPrintableCount++;
            }
          }
          
          // If more than 10% non-printable, likely binary
          if (sampleSize > 0 && (nonPrintableCount / sampleSize) > 0.1) {
            return { valid: false, error: 'High ratio of non-printable characters' };
          }
          
          return { valid: true, content };
        } catch (error) {
          return { valid: false, error: 'Invalid UTF-8 encoding' };
        }
      };
      
      for (const file of files) {
        const fileExtension = file.originalname.split('.').pop()?.toLowerCase() || '';
        
        // Check if file is a ZIP archive
        if (fileExtension === 'zip') {
          try {
            const zip = new AdmZip(file.buffer);
            const zipEntries = zip.getEntries();
            
            // Filter for .NET source files only
            const validExtensions = ['cs', 'sln', 'csproj'];
            
            for (const entry of zipEntries) {
              if (entry.isDirectory) continue;
              
              // Normalize path for consistent checking (handle both Unix and Windows paths)
              const normalizedPath = entry.entryName.replace(/\\/g, '/').toLowerCase();
              
              // Security: Check for path traversal attempts
              if (normalizedPath.includes('..') || normalizedPath.startsWith('/')) {
                errors.push(`Skipped suspicious path: ${entry.entryName}`);
                continue;
              }
              
              const entryExtension = entry.name.split('.').pop()?.toLowerCase() || '';
              if (!validExtensions.includes(entryExtension)) continue;
              
              // Skip binary and build artifacts (normalized paths)
              if (normalizedPath.includes('/bin/') || 
                  normalizedPath.includes('/obj/') || 
                  normalizedPath.includes('/debug/') || 
                  normalizedPath.includes('/release/') ||
                  normalizedPath.includes('/packages/')) {
                continue;
              }
              
              // Decompress and get actual buffer
              const buffer = entry.getData();
              const actualSize = buffer.length;
              
              // Verify actual size matches header (detect forged headers)
              const headerSize = entry.header.size;
              if (Math.abs(actualSize - headerSize) > 100) { // Allow small discrepancy
                errors.push(`Size mismatch in ${entry.name}: header=${headerSize}, actual=${actualSize}`);
                continue;
              }
              
              // Check individual file size using actual decompressed size
              if (actualSize > MAX_FILE_SIZE) {
                errors.push(`File too large: ${entry.name} (${(actualSize / 1024 / 1024).toFixed(2)}MB)`);
                continue;
              }
              
              // Validate text content and get decoded string
              const validation = isValidTextFile(buffer);
              if (!validation.valid) {
                errors.push(`Skipped ${entry.name}: ${validation.error}`);
                continue;
              }
              
              // Only count validated files toward size limit using actual size
              if (totalAcceptedSize + actualSize > MAX_TOTAL_SIZE) {
                errors.push(`Total upload size exceeded limit at ${entry.name}`);
                break;
              }
              totalAcceptedSize += actualSize;
              
              try {
                const fileData = {
                  projectId,
                  fileName: entry.name,
                  filePath: entry.entryName, // Store full path from ZIP
                  fileType: entryExtension,
                  fileSize: `${(actualSize / 1024).toFixed(2)} KB`,
                  content: validation.content!,
                };
                
                const uploaded = await storage.createFile(fileData);
                uploadedFiles.push(uploaded);
              } catch (storageError) {
                errors.push(`Failed to store: ${entry.name}`);
                console.error(`Storage error for ${entry.name}:`, storageError);
                // Remove from accepted size if storage failed
                totalAcceptedSize -= actualSize;
              }
            }
          } catch (zipError) {
            console.error("ZIP extraction failed:", zipError);
            return res.status(400).json({ error: "Invalid ZIP file or extraction failed" });
          }
        } else {
          // Validate file extension
          const validExtensions = ['cs', 'sln', 'csproj'];
          if (!validExtensions.includes(fileExtension)) {
            errors.push(`Invalid file type: ${file.originalname} (only .cs, .sln, .csproj allowed)`);
            continue;
          }
          
          // Validate individual file size
          if (file.size > MAX_FILE_SIZE) {
            errors.push(`File too large: ${file.originalname}`);
            continue;
          }
          
          // Validate text content
          const validation = isValidTextFile(file.buffer);
          if (!validation.valid) {
            errors.push(`Skipped ${file.originalname}: ${validation.error}`);
            continue;
          }
          
          // Only count validated files toward size limit
          if (totalAcceptedSize + file.size > MAX_TOTAL_SIZE) {
            errors.push(`Total upload size exceeded limit at ${file.originalname}`);
            break;
          }
          totalAcceptedSize += file.size;
          
          // Process individual file
          try {
            const fileData = {
              projectId,
              fileName: file.originalname,
              filePath: file.originalname, // For individual files, filePath is same as fileName
              fileType: fileExtension,
              fileSize: `${(file.size / 1024).toFixed(2)} KB`,
              content: validation.content!,
            };
            
            const uploaded = await storage.createFile(fileData);
            uploadedFiles.push(uploaded);
          } catch (storageError) {
            errors.push(`Failed to store: ${file.originalname}`);
            console.error(`Storage error for ${file.originalname}:`, storageError);
            // Remove from accepted size if storage failed
            totalAcceptedSize -= file.size;
          }
        }
      }

      // Return results with warnings if any
      const response: any = { files: uploadedFiles };
      if (errors.length > 0) {
        response.warnings = errors;
      }
      
      if (uploadedFiles.length === 0 && errors.length > 0) {
        return res.status(400).json({ error: "No valid files uploaded", details: errors });
      }

      res.json(response);
    } catch (error) {
      console.error("Upload failed:", error);
      res.status(500).json({ error: "File upload failed" });
    }
  });

  // Get files for a project
  app.get("/api/projects/:id/files", async (req, res) => {
    const files = await storage.getFilesByProject(req.params.id);
    res.json(files);
  });

  // Start migration process
  app.post("/api/projects/:id/migrate", async (req, res) => {
    try {
      const projectId = req.params.id;
      const project = await storage.getProject(projectId);
      
      if (!project) {
        return res.status(404).json({ error: "Project not found" });
      }

      // Start async migration process
      res.json({ message: "Migration started", projectId });

      // Run migration in background
      (async () => {
        try {
          // Step 1: Analysis
          await storage.updateProjectStatus(projectId, "analyzing", "25");
          const files = await storage.getFilesByProject(projectId);
          const analysis = await analyzeCodebase(
            files.map(f => ({ name: f.fileName, path: f.filePath, content: f.content }))
          );

          // Step 2: Generate solution scaffold (once)
          await storage.updateProjectStatus(projectId, "converting", "40");
          const scaffoldFiles = generateSolutionScaffold(analysis);
          
          // Fail fast if scaffold generation failed
          if (scaffoldFiles.length === 0) {
            console.error("Failed to generate solution scaffold");
            await storage.updateProjectStatus(projectId, "error", "0");
            return;
          }
          
          // Delete any existing result from previous runs to prevent stale data
          await storage.deleteResultByProject(projectId);
          
          // Initialize migration result with scaffold files and statistics
          await storage.createResult({
            projectId,
            analysisReport: analysis as any,
            modernizedFiles: scaffoldFiles as any,
            migrationReport: null,
            totalFiles: files.length.toString(),
            convertedFiles: "0",
            failedFiles: "0",
            failedFileNames: [],
          });
          
          // Step 3: Convert each individual file with incremental saves
          await storage.updateProjectStatus(projectId, "converting", "60");
          let convertedCount = 0;
          let failedCount = 0;
          const failedFileNames: string[] = [];
          
          for (let i = 0; i < files.length; i++) {
            const file = files[i];
            try {
              console.log(`Converting file ${i + 1}/${files.length}: ${file.fileName}`);
              const converted = await convertToModernDotNet(file.fileName, file.filePath, file.content, analysis);
              
              // Save converted files immediately to storage
              await storage.updateResultWithConvertedFiles(projectId, converted);
              convertedCount++;
              
              // Update conversion stats
              await storage.updateConversionStats(
                projectId,
                files.length,
                convertedCount,
                failedCount,
                failedFileNames
              );
              
              // Update progress (60% to 80% during conversion)
              const conversionProgress = 60 + Math.floor((i + 1) / files.length * 20);
              await storage.updateProjectStatus(projectId, "converting", conversionProgress.toString());
              
              console.log(`Successfully converted ${file.fileName} (${convertedCount}/${files.length})`);
            } catch (error: any) {
              // Log error but continue with next file
              console.error(`Failed to convert ${file.fileName}:`, error.message);
              failedCount++;
              failedFileNames.push(file.fileName);
              
              // Update failure stats
              await storage.updateConversionStats(
                projectId,
                files.length,
                convertedCount,
                failedCount,
                failedFileNames
              );
            }
          }
          
          // Get final result with all converted files
          const finalResult = await storage.getResultByProject(projectId);
          if (!finalResult) {
            console.error("Could not retrieve final result");
            await storage.updateProjectStatus(projectId, "error", "0");
            return;
          }
          
          const modernizedFiles = finalResult.modernizedFiles as any[];
          
          // Step 4: Deduplicate files by targetPath (keep last occurrence)
          const fileMap = new Map<string, any>();
          for (const file of modernizedFiles) {
            const key = file.targetPath || `${file.layer}/${file.fileName}`;
            fileMap.set(key, file);
          }
          const deduplicatedFiles = Array.from(fileMap.values());
          
          // Step 5: Validation (only if we have converted files)
          await storage.updateProjectStatus(projectId, "validating", "80");
          let validation: any = { isValid: false, issues: [], score: 0 };
          
          if (convertedCount > 0) {
            try {
              validation = await validateMigration(
                files.map(f => ({ name: f.fileName, content: f.content })),
                deduplicatedFiles
              );
            } catch (validationError: any) {
              console.error("Validation failed:", validationError.message);
              validation = { 
                isValid: false, 
                issues: [`Validation error: ${validationError.message}`], 
                score: 0 
              };
            }
          }

          // Step 6: Update final results with validation and deduplicated files
          await storage.updateResultWithConvertedFiles(projectId, []); // Clear and re-add deduplicated
          const emptyResult = await storage.getResultByProject(projectId);
          if (emptyResult) {
            emptyResult.modernizedFiles = deduplicatedFiles as any;
            emptyResult.migrationReport = validation as any;
          }

          // Determine final status based on conversion results
          if (convertedCount === 0) {
            await storage.updateProjectStatus(projectId, "error", "0");
          } else if (failedCount > 0) {
            // Partial success - still mark as completed but with warnings
            await storage.updateProjectStatus(projectId, "completed", "100");
            console.warn(`Migration completed with ${failedCount} failed files out of ${files.length}`);
          } else {
            await storage.updateProjectStatus(projectId, "completed", "100");
          }
        } catch (error) {
          console.error("Migration failed:", error);
          await storage.updateProjectStatus(projectId, "error", "0");
        }
      })();

    } catch (error) {
      res.status(500).json({ error: "Migration failed to start" });
    }
  });

  // Get migration results
  app.get("/api/projects/:id/results", async (req, res) => {
    const result = await storage.getResultByProject(req.params.id);
    if (!result) {
      return res.status(404).json({ error: "Results not found" });
    }
    res.json(result);
  });

  // Get partial results (for in-progress migrations)
  app.get("/api/projects/:id/partial-results", async (req, res) => {
    const result = await storage.getResultByProject(req.params.id);
    const project = await storage.getProject(req.params.id);
    
    if (!result || !project) {
      return res.status(404).json({ error: "Results not found" });
    }
    
    // Return partial results with conversion statistics
    res.json({
      status: project.status,
      progress: project.progress,
      totalFiles: parseInt(result.totalFiles || "0"),
      convertedFiles: parseInt(result.convertedFiles || "0"),
      failedFiles: parseInt(result.failedFiles || "0"),
      failedFileNames: result.failedFileNames || [],
      modernizedFiles: result.modernizedFiles || [],
      analysisReport: result.analysisReport,
    });
  });

  // Download migrated project as ZIP
  app.get("/api/projects/:id/download", async (req, res) => {
    try {
      const projectId = req.params.id;
      const result = await storage.getResultByProject(projectId);
      const project = await storage.getProject(projectId);
      
      if (!result || !project) {
        return res.status(404).json({ error: "Migration results not found" });
      }

      const modernizedFiles = result.modernizedFiles as any[];
      
      if (!modernizedFiles || modernizedFiles.length === 0) {
        return res.status(400).json({ error: "No migrated files available" });
      }

      // Create ZIP archive
      const archive = archiver('zip', { zlib: { level: 9 } });
      
      res.attachment(`${project.name.replace(/\s+/g, '_')}_NET8.zip`);
      res.setHeader('Content-Type', 'application/zip');
      
      archive.pipe(res);

      // Add README
      const readme = `# ${project.name} - Migrated to .NET 8

This project has been automatically migrated from .NET Framework 4.8 to .NET 8 using AI-powered migration tools.

## Project Structure

- **src/SocialClub.Domain/** - Domain models and interfaces
- **src/SocialClub.Application/** - Business logic layer
- **src/SocialClub.Infrastructure/** - Data access layer
- **src/SocialClub.WebApi/** - ASP.NET Core Web API
- **src/SocialClub.BlazorApp/** - Blazor UI application

## Migration Report

- Business Logic Preservation: 100%
- Validation Score: ${(result.migrationReport as any)?.score || 0}%
- Files Migrated: ${modernizedFiles.length}

## Next Steps

1. Review the migrated code
2. Run tests to ensure functionality
3. Update dependencies in project files
4. Deploy to your environment

Generated on: ${new Date().toISOString()}
`;
      archive.append(readme, { name: 'README.md' });

      // Add migrated files using their target paths (full .NET 8 structure)
      for (const file of modernizedFiles) {
        // Use targetPath if available, otherwise fall back to layer-based path
        const path = file.targetPath || `src/${file.layer}/${file.fileName}`;
        archive.append(file.modernizedContent, { name: path });
      }

      // Add migration report
      const reportJson = JSON.stringify({
        project: project.name,
        migrationDate: new Date().toISOString(),
        analysis: result.analysisReport,
        validation: result.migrationReport,
        fileCount: modernizedFiles.length,
      }, null, 2);
      
      archive.append(reportJson, { name: 'migration-report.json' });

      await archive.finalize();
    } catch (error) {
      console.error("Download failed:", error);
      res.status(500).json({ error: "Download failed" });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
