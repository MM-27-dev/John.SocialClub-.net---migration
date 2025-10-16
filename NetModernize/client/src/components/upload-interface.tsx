import { useState, useCallback } from "react";
import { Upload, X, FileCode, Play, CheckCircle2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { useToast } from "@/hooks/use-toast";
import { useQuery } from "@tanstack/react-query";
import { queryClient } from "@/lib/queryClient";
import { Badge } from "@/components/ui/badge";

interface UploadInterfaceProps {
  projectId?: string;
  onFilesUploaded?: (count: number) => void;
  onStartMigration?: () => void;
  projectStatus?: string;
  isMigrating?: boolean;
}

interface FileItem {
  file: File;
  name: string;
  size: string;
  type: string;
}

export function UploadInterface({ 
  projectId, 
  onFilesUploaded, 
  onStartMigration,
  projectStatus,
  isMigrating 
}: UploadInterfaceProps) {
  const [files, setFiles] = useState<FileItem[]>([]);
  const [isDragging, setIsDragging] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const { toast } = useToast();

  // Fetch uploaded files for this project
  const { data: uploadedFiles } = useQuery({
    queryKey: ['/api/projects', projectId, 'files'],
    queryFn: async () => {
      if (!projectId) return [];
      const response = await fetch(`/api/projects/${projectId}/files`);
      if (!response.ok) return [];
      return response.json();
    },
    enabled: !!projectId,
  });

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  }, []);

  const handleDragLeave = useCallback(() => {
    setIsDragging(false);
  }, []);

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    
    const droppedFiles = Array.from(e.dataTransfer.files);
    
    // Validate ZIP files only
    const invalidFiles = droppedFiles.filter(file => !file.name.toLowerCase().endsWith('.zip'));
    
    if (invalidFiles.length > 0) {
      toast({
        title: "Invalid file type",
        description: "Only ZIP archives are supported. Please upload a ZIP file containing your .NET project.",
        variant: "destructive",
      });
      return;
    }
    
    const fileItems = droppedFiles.map(file => ({
      file,
      name: file.name,
      size: `${(file.size / 1024 / 1024).toFixed(2)} MB`,
      type: file.name.split('.').pop() || 'unknown'
    }));
    
    setFiles(prev => [...prev, ...fileItems]);
  }, [toast]);

  const handleFileSelect = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      const selectedFiles = Array.from(e.target.files);
      
      // Validate ZIP files only
      const invalidFiles = selectedFiles.filter(file => !file.name.toLowerCase().endsWith('.zip'));
      
      if (invalidFiles.length > 0) {
        toast({
          title: "Invalid file type",
          description: "Only ZIP archives are supported. Please upload a ZIP file containing your .NET project.",
          variant: "destructive",
        });
        return;
      }
      
      const fileItems = selectedFiles.map(file => ({
        file,
        name: file.name,
        size: `${(file.size / 1024 / 1024).toFixed(2)} MB`,
        type: file.name.split('.').pop() || 'unknown'
      }));
      
      setFiles(prev => [...prev, ...fileItems]);
    }
  }, [toast]);

  const removeFile = (index: number) => {
    setFiles(prev => prev.filter((_, i) => i !== index));
  };

  const handleUpload = async () => {
    if (!projectId) {
      toast({
        title: "No project selected",
        description: "Please create a project first",
        variant: "destructive",
      });
      return;
    }

    if (files.length === 0) {
      toast({
        title: "No files selected",
        description: "Please select files to upload",
        variant: "destructive",
      });
      return;
    }

    setIsUploading(true);
    
    try {
      const formData = new FormData();
      files.forEach(({ file }) => formData.append("files", file));
      
      const response = await fetch(`/api/projects/${projectId}/upload`, {
        method: "POST",
        body: formData,
      });
      
      if (!response.ok) throw new Error("Upload failed");
      
      toast({
        title: "Upload successful",
        description: `${files.length} file(s) uploaded successfully`,
      });
      
      // Invalidate uploaded files query to refresh the count
      queryClient.invalidateQueries({ queryKey: ['/api/projects', projectId, 'files'] });
      
      onFilesUploaded?.(files.length);
      setFiles([]);
    } catch (error) {
      toast({
        title: "Upload failed",
        description: "Failed to upload files. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsUploading(false);
    }
  };

  const hasUploadedFiles = uploadedFiles && uploadedFiles.length > 0;

  return (
    <div className="space-y-6">
      {/* Step Indicator */}
      <div className="flex items-center justify-center gap-8">
        <div className="flex items-center gap-3">
          <div className={`flex items-center justify-center w-10 h-10 rounded-full ${hasUploadedFiles ? 'bg-chart-3' : 'bg-primary'}`}>
            {hasUploadedFiles ? (
              <CheckCircle2 className="h-5 w-5 text-white" />
            ) : (
              <span className="text-white font-semibold">1</span>
            )}
          </div>
          <div className="text-left">
            <p className="font-semibold">Upload Files</p>
            <p className="text-xs text-muted-foreground">Add your .NET project</p>
          </div>
        </div>
        
        <div className={`h-0.5 w-16 ${hasUploadedFiles ? 'bg-chart-3' : 'bg-muted'}`}></div>
        
        <div className="flex items-center gap-3">
          <div className={`flex items-center justify-center w-10 h-10 rounded-full ${hasUploadedFiles ? 'bg-primary' : 'bg-muted'}`}>
            <span className="text-white font-semibold">2</span>
          </div>
          <div className="text-left">
            <p className="font-semibold">Start Migration</p>
            <p className="text-xs text-muted-foreground">Begin conversion</p>
          </div>
        </div>
      </div>

      {/* Upload Area */}
      <Card 
        className={`p-12 border-dashed border-2 transition-colors hover-elevate ${isDragging ? 'border-primary bg-primary/5' : ''}`}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        data-testid="dropzone"
      >
        <div className="flex flex-col items-center justify-center text-center space-y-4">
          <div className="h-20 w-20 rounded-full bg-primary/10 flex items-center justify-center">
            <Upload className="h-10 w-10 text-primary" />
          </div>
          <div>
            <h3 className="text-xl font-semibold mb-2">Upload Your .NET Project ZIP Archive</h3>
            <p className="text-sm text-muted-foreground max-w-md">
              Drag and drop your complete .NET Framework project as a ZIP file to preserve the file structure
            </p>
          </div>
          <div className="flex gap-3">
            <input
              id="file-input"
              type="file"
              accept=".zip"
              className="hidden"
              onChange={handleFileSelect}
            />
            <label htmlFor="file-input">
              <Button asChild size="lg" data-testid="button-browse">
                <span>Browse ZIP File</span>
              </Button>
            </label>
          </div>
          <p className="text-xs text-muted-foreground">
            Only ZIP archives are supported (preserves project structure)
          </p>
        </div>
      </Card>

      {files.length > 0 && (
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <h4 className="font-medium text-sm">Selected Files ({files.length})</h4>
            <Button 
              onClick={handleUpload} 
              disabled={isUploading}
              data-testid="button-upload"
            >
              {isUploading ? "Uploading..." : "Upload Files"}
            </Button>
          </div>
          {files.map((file, index) => (
            <Card key={index} className="p-4" data-testid={`file-item-${index}`}>
              <div className="flex items-center justify-between gap-4">
                <div className="flex items-center gap-3 flex-1 min-w-0">
                  <FileCode className="h-5 w-5 text-primary flex-shrink-0" />
                  <div className="flex-1 min-w-0">
                    <p className="font-medium text-sm truncate">{file.name}</p>
                    <p className="text-xs text-muted-foreground">{file.size} • {file.type.toUpperCase()}</p>
                  </div>
                </div>
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={() => removeFile(index)}
                  data-testid={`button-remove-${index}`}
                >
                  <X className="h-4 w-4" />
                </Button>
              </div>
            </Card>
          ))}
        </div>
      )}

      {uploadedFiles && uploadedFiles.length > 0 && (
        <Card className="p-8 bg-chart-3/10 border-chart-3/30">
          <div className="space-y-6">
            <div className="flex items-center justify-center gap-3">
              <CheckCircle2 className="h-8 w-8 text-chart-3" />
              <div className="text-center">
                <h4 className="font-bold text-xl">Files Successfully Uploaded!</h4>
                <p className="text-sm text-muted-foreground mt-1">
                  {uploadedFiles.length} file{uploadedFiles.length !== 1 ? 's' : ''} ready for migration to .NET 8
                </p>
              </div>
            </div>
            
            <div className="space-y-2">
              <h5 className="text-sm font-medium text-center">Uploaded Files:</h5>
              <div className="grid gap-2 max-h-40 overflow-auto bg-background/50 rounded-md p-3">
                {uploadedFiles.map((file: any, idx: number) => (
                  <div key={idx} className="flex items-center gap-2 text-sm">
                    <FileCode className="h-4 w-4 text-chart-3" />
                    <span className="flex-1 truncate">{file.fileName}</span>
                    <Badge variant="outline" className="text-xs">{file.fileSize}</Badge>
                  </div>
                ))}
              </div>
            </div>

            {onStartMigration && projectStatus === 'pending' && (
              <div className="flex flex-col items-center gap-3 pt-4">
                <Button 
                  onClick={onStartMigration} 
                  disabled={isMigrating}
                  className="gap-3 px-8"
                  size="lg"
                  data-testid="button-start-migration"
                >
                  <Play className="h-5 w-5" />
                  {isMigrating ? "Starting Migration..." : "Start Migration Now"}
                </Button>
                <p className="text-xs text-muted-foreground text-center max-w-md">
                  This will analyze your code and convert it to modern .NET 8 using AI
                </p>
              </div>
            )}
          </div>
        </Card>
      )}
    </div>
  );
}
