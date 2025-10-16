import OpenAI from "openai";

// This is using OpenAI's API, which points to OpenAI's API servers
// the newest OpenAI model is "gpt-5" which was released August 7, 2025. do not change this unless explicitly requested by the user
const openai = new OpenAI({ 
  apiKey: process.env.OPENAI_API_KEY 
});

export interface CodeAnalysis {
  businessLogic: string[];
  dataModels: string[];
  uiComponents: string[];
  dependencies: string[];
  complexity: string;
  folderStructure: {
    solutionName: string;
    projects: { name: string; type: string; path: string }[];
    organizationPattern: string;
  };
}

export interface ModernizedCode {
  fileName: string;
  originalPath: string;
  modernizedContent: string;
  layer: string;
  targetPath: string; // Full path in modern structure (e.g., "src/SocialClub.Domain/Entities/ClubMember.cs")
}

export async function analyzeCodebase(files: { name: string; path: string; content: string }[]): Promise<CodeAnalysis> {
  const filesContext = files.map(f => `File Path: ${f.path}\nFile Name: ${f.name}\n\n${f.content}`).join('\n\n---\n\n');
  
  const prompt = `Analyze this legacy .NET Framework codebase and extract key information. 

IMPORTANT: Pay attention to the file paths to understand the folder structure and project organization.

Respond with JSON in this exact format:

{
  "businessLogic": ["array of business rule descriptions"],
  "dataModels": ["array of data model names and their key properties"],
  "uiComponents": ["array of UI component names and purposes"],
  "dependencies": ["array of external dependencies"],
  "complexity": "low | medium | high",
  "folderStructure": {
    "solutionName": "extracted solution name",
    "projects": [
      {"name": "ProjectName", "type": "Windows Forms | Class Library | Console", "path": "relative/path/to/project"}
    ],
    "organizationPattern": "description of how code is organized (e.g., 'Three-tier with Business, Data, and Presentation layers')"
  }
}

Codebase files:
${filesContext}`;

  return await retryWithBackoff(async () => {
    console.log("Analyzing codebase with OpenAI...");
    const response = await openai.chat.completions.create({
      model: "gpt-5",
      messages: [
        {
          role: "system",
          content: "You are an expert .NET architect specializing in legacy code analysis and modernization."
        },
        {
          role: "user",
          content: prompt
        }
      ],
      response_format: { type: "json_object" },
      max_completion_tokens: 16384,
    }, {
      timeout: 300000, // 5 minutes
    });

    console.log(`Analysis complete. Tokens used: ${response.usage?.total_tokens}`);
    
    const rawContent = response.choices[0].message.content;
    if (!rawContent) {
      console.error("OpenAI returned empty content for analysis");
      throw new Error("OpenAI returned empty analysis response");
    }

    const result = JSON.parse(rawContent);
    console.log(`Analysis found: ${result.dataModels?.length || 0} data models, ${result.businessLogic?.length || 0} business logic items`);
    return result as CodeAnalysis;
  }, "Analyzing codebase");
}

export function generateSolutionScaffold(analysis: CodeAnalysis): ModernizedCode[] {
  const solutionName = analysis.folderStructure?.solutionName || "SocialClub";
  const scaffoldFiles: ModernizedCode[] = [];

  // 1. Solution File (.sln)
  scaffoldFiles.push({
    fileName: `${solutionName}.Solution.sln`,
    originalPath: "",
    modernizedContent: `
Microsoft Visual Studio Solution File, Format Version 12.00
# Visual Studio Version 17
VisualStudioVersion = 17.0.31903.59
MinimumVisualStudioVersion = 10.0.40219.1
Project("{FAE04EC0-301F-11D3-BF4B-00C04F79EFBC}") = "${solutionName}.Domain", "src\\${solutionName}.Domain\\${solutionName}.Domain.csproj", "{${generateGuid(1)}}"
EndProject
Project("{FAE04EC0-301F-11D3-BF4B-00C04F79EFBC}") = "${solutionName}.Application", "src\\${solutionName}.Application\\${solutionName}.Application.csproj", "{${generateGuid(2)}}"
EndProject
Project("{FAE04EC0-301F-11D3-BF4B-00C04F79EFBC}") = "${solutionName}.Infrastructure", "src\\${solutionName}.Infrastructure\\${solutionName}.Infrastructure.csproj", "{${generateGuid(3)}}"
EndProject
Project("{FAE04EC0-301F-11D3-BF4B-00C04F79EFBC}") = "${solutionName}.WebApi", "src\\${solutionName}.WebApi\\${solutionName}.WebApi.csproj", "{${generateGuid(4)}}"
EndProject
Project("{FAE04EC0-301F-11D3-BF4B-00C04F79EFBC}") = "${solutionName}.BlazorApp", "src\\${solutionName}.BlazorApp\\${solutionName}.BlazorApp.csproj", "{${generateGuid(5)}}"
EndProject
Global
\tGlobalSection(SolutionConfigurationPlatforms) = preSolution
\t\tDebug|Any CPU = Debug|Any CPU
\t\tRelease|Any CPU = Release|Any CPU
\tEndGlobalSection
\tGlobalSection(ProjectConfigurationPlatforms) = postSolution
\t\t{${generateGuid(1)}}.Debug|Any CPU.ActiveCfg = Debug|Any CPU
\t\t{${generateGuid(1)}}.Debug|Any CPU.Build.0 = Debug|Any CPU
\t\t{${generateGuid(1)}}.Release|Any CPU.ActiveCfg = Release|Any CPU
\t\t{${generateGuid(1)}}.Release|Any CPU.Build.0 = Release|Any CPU
\t\t{${generateGuid(2)}}.Debug|Any CPU.ActiveCfg = Debug|Any CPU
\t\t{${generateGuid(2)}}.Debug|Any CPU.Build.0 = Debug|Any CPU
\t\t{${generateGuid(2)}}.Release|Any CPU.ActiveCfg = Release|Any CPU
\t\t{${generateGuid(2)}}.Release|Any CPU.Build.0 = Release|Any CPU
\t\t{${generateGuid(3)}}.Debug|Any CPU.ActiveCfg = Debug|Any CPU
\t\t{${generateGuid(3)}}.Debug|Any CPU.Build.0 = Debug|Any CPU
\t\t{${generateGuid(3)}}.Release|Any CPU.ActiveCfg = Release|Any CPU
\t\t{${generateGuid(3)}}.Release|Any CPU.Build.0 = Release|Any CPU
\t\t{${generateGuid(4)}}.Debug|Any CPU.ActiveCfg = Debug|Any CPU
\t\t{${generateGuid(4)}}.Debug|Any CPU.Build.0 = Debug|Any CPU
\t\t{${generateGuid(4)}}.Release|Any CPU.ActiveCfg = Release|Any CPU
\t\t{${generateGuid(4)}}.Release|Any CPU.Build.0 = Release|Any CPU
\t\t{${generateGuid(5)}}.Debug|Any CPU.ActiveCfg = Debug|Any CPU
\t\t{${generateGuid(5)}}.Debug|Any CPU.Build.0 = Debug|Any CPU
\t\t{${generateGuid(5)}}.Release|Any CPU.ActiveCfg = Release|Any CPU
\t\t{${generateGuid(5)}}.Release|Any CPU.Build.0 = Release|Any CPU
\tEndGlobalSection
EndGlobal`.trim(),
    layer: "Solution",
    targetPath: `${solutionName}.Solution.sln`
  });

  // 2. Domain Project (.csproj)
  scaffoldFiles.push({
    fileName: `${solutionName}.Domain.csproj`,
    originalPath: "",
    modernizedContent: `<Project Sdk="Microsoft.NET.Sdk">
  <PropertyGroup>
    <TargetFramework>net8.0</TargetFramework>
    <Nullable>enable</Nullable>
    <ImplicitUsings>enable</ImplicitUsings>
  </PropertyGroup>
</Project>`,
    layer: "Domain",
    targetPath: `src/${solutionName}.Domain/${solutionName}.Domain.csproj`
  });

  // 3. Application Project (.csproj)
  scaffoldFiles.push({
    fileName: `${solutionName}.Application.csproj`,
    originalPath: "",
    modernizedContent: `<Project Sdk="Microsoft.NET.Sdk">
  <PropertyGroup>
    <TargetFramework>net8.0</TargetFramework>
    <Nullable>enable</Nullable>
    <ImplicitUsings>enable</ImplicitUsings>
  </PropertyGroup>
  <ItemGroup>
    <ProjectReference Include="..\\${solutionName}.Domain\\${solutionName}.Domain.csproj" />
  </ItemGroup>
</Project>`,
    layer: "Application",
    targetPath: `src/${solutionName}.Application/${solutionName}.Application.csproj`
  });

  // 4. Infrastructure Project (.csproj)
  scaffoldFiles.push({
    fileName: `${solutionName}.Infrastructure.csproj`,
    originalPath: "",
    modernizedContent: `<Project Sdk="Microsoft.NET.Sdk">
  <PropertyGroup>
    <TargetFramework>net8.0</TargetFramework>
    <Nullable>enable</Nullable>
    <ImplicitUsings>enable</ImplicitUsings>
  </PropertyGroup>
  <ItemGroup>
    <ProjectReference Include="..\\${solutionName}.Domain\\${solutionName}.Domain.csproj" />
    <ProjectReference Include="..\\${solutionName}.Application\\${solutionName}.Application.csproj" />
  </ItemGroup>
</Project>`,
    layer: "Infrastructure",
    targetPath: `src/${solutionName}.Infrastructure/${solutionName}.Infrastructure.csproj`
  });

  // 5. WebApi Project (.csproj)
  scaffoldFiles.push({
    fileName: `${solutionName}.WebApi.csproj`,
    originalPath: "",
    modernizedContent: `<Project Sdk="Microsoft.NET.Sdk.Web">
  <PropertyGroup>
    <TargetFramework>net8.0</TargetFramework>
    <Nullable>enable</Nullable>
    <ImplicitUsings>enable</ImplicitUsings>
  </PropertyGroup>
  <ItemGroup>
    <ProjectReference Include="..\\${solutionName}.Application\\${solutionName}.Application.csproj" />
    <ProjectReference Include="..\\${solutionName}.Infrastructure\\${solutionName}.Infrastructure.csproj" />
  </ItemGroup>
  <ItemGroup>
    <PackageReference Include="Microsoft.AspNetCore.OpenApi" Version="8.0.0" />
    <PackageReference Include="Swashbuckle.AspNetCore" Version="6.5.0" />
  </ItemGroup>
</Project>`,
    layer: "WebApi",
    targetPath: `src/${solutionName}.WebApi/${solutionName}.WebApi.csproj`
  });

  // 6. WebApi Program.cs
  scaffoldFiles.push({
    fileName: "Program.cs",
    originalPath: "",
    modernizedContent: `var builder = WebApplication.CreateBuilder(args);

builder.Services.AddControllers();
builder.Services.AddEndpointsApiExplorer();
builder.Services.AddSwaggerGen();

// Add application services here

var app = builder.Build();

if (app.Environment.IsDevelopment())
{
    app.UseSwagger();
    app.UseSwaggerUI();
}

app.UseHttpsRedirection();
app.UseAuthorization();
app.MapControllers();
app.Run();`,
    layer: "WebApi",
    targetPath: `src/${solutionName}.WebApi/Program.cs`
  });

  // 7. WebApi appsettings.json
  scaffoldFiles.push({
    fileName: "appsettings.json",
    originalPath: "",
    modernizedContent: `{
  "Logging": {
    "LogLevel": {
      "Default": "Information",
      "Microsoft.AspNetCore": "Warning"
    }
  },
  "AllowedHosts": "*"
}`,
    layer: "WebApi",
    targetPath: `src/${solutionName}.WebApi/appsettings.json`
  });

  // 8. BlazorApp Project (.csproj)
  scaffoldFiles.push({
    fileName: `${solutionName}.BlazorApp.csproj`,
    originalPath: "",
    modernizedContent: `<Project Sdk="Microsoft.NET.Sdk.BlazorWebAssembly">
  <PropertyGroup>
    <TargetFramework>net8.0</TargetFramework>
    <Nullable>enable</Nullable>
    <ImplicitUsings>enable</ImplicitUsings>
  </PropertyGroup>
  <ItemGroup>
    <PackageReference Include="Microsoft.AspNetCore.Components.WebAssembly" Version="8.0.0" />
    <PackageReference Include="Microsoft.AspNetCore.Components.WebAssembly.DevServer" Version="8.0.0" PrivateAssets="all" />
  </ItemGroup>
</Project>`,
    layer: "BlazorApp",
    targetPath: `src/${solutionName}.BlazorApp/${solutionName}.BlazorApp.csproj`
  });

  // 9. BlazorApp Program.cs
  scaffoldFiles.push({
    fileName: "Program.cs",
    originalPath: "",
    modernizedContent: `using ${solutionName}.BlazorApp;
using Microsoft.AspNetCore.Components.Web;
using Microsoft.AspNetCore.Components.WebAssembly.Hosting;

var builder = WebAssemblyHostBuilder.CreateDefault(args);
builder.RootComponents.Add<App>("#app");
builder.RootComponents.Add<HeadOutlet>("head::after");

builder.Services.AddScoped(sp => new HttpClient { BaseAddress = new Uri(builder.HostEnvironment.BaseAddress) });

await builder.Build().RunAsync();`,
    layer: "BlazorApp",
    targetPath: `src/${solutionName}.BlazorApp/Program.cs`
  });

  // 10. BlazorApp App.razor
  scaffoldFiles.push({
    fileName: "App.razor",
    originalPath: "",
    modernizedContent: `<Router AppAssembly="@typeof(App).Assembly">
    <Found Context="routeData">
        <RouteView RouteData="@routeData" DefaultLayout="@typeof(MainLayout)" />
    </Found>
    <NotFound>
        <PageTitle>Not found</PageTitle>
        <LayoutView Layout="@typeof(MainLayout)">
            <p role="alert">Sorry, there's nothing at this address.</p>
        </LayoutView>
    </NotFound>
</Router>`,
    layer: "BlazorApp",
    targetPath: `src/${solutionName}.BlazorApp/App.razor`
  });

  // 11. MainLayout.razor
  scaffoldFiles.push({
    fileName: "MainLayout.razor",
    originalPath: "",
    modernizedContent: `@inherits LayoutComponentBase

<div class="page">
    <div class="sidebar">
        <NavMenu />
    </div>
    <main>
        <div class="top-row px-4">
            <a href="https://docs.microsoft.com/aspnet/" target="_blank">About</a>
        </div>
        <article class="content px-4">
            @Body
        </article>
    </main>
</div>`,
    layer: "BlazorApp",
    targetPath: `src/${solutionName}.BlazorApp/Components/Layout/MainLayout.razor`
  });

  // 12. NavMenu.razor
  scaffoldFiles.push({
    fileName: "NavMenu.razor",
    originalPath: "",
    modernizedContent: `<div class="nav-menu">
    <nav class="flex-column">
        <div class="nav-item px-3">
            <NavLink class="nav-link" href="" Match="NavLinkMatch.All">
                <span>Home</span>
            </NavLink>
        </div>
    </nav>
</div>

@code {
    // Navigation menu code
}`,
    layer: "BlazorApp",
    targetPath: `src/${solutionName}.BlazorApp/Components/Layout/NavMenu.razor`
  });

  // 13. _Imports.razor - Global Razor imports
  scaffoldFiles.push({
    fileName: "_Imports.razor",
    originalPath: "",
    modernizedContent: `@using System.Net.Http
@using System.Net.Http.Json
@using Microsoft.AspNetCore.Components
@using Microsoft.AspNetCore.Components.Forms
@using Microsoft.AspNetCore.Components.Routing
@using Microsoft.AspNetCore.Components.Web
@using Microsoft.AspNetCore.Components.Web.Virtualization
@using Microsoft.AspNetCore.Components.WebAssembly.Http
@using Microsoft.JSInterop
@using ${solutionName}.BlazorApp
@using ${solutionName}.BlazorApp.Components.Layout`,
    layer: "BlazorApp",
    targetPath: `src/${solutionName}.BlazorApp/_Imports.razor`
  });

  // 14. index.html - Blazor host page
  scaffoldFiles.push({
    fileName: "index.html",
    originalPath: "",
    modernizedContent: `<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>${solutionName}</title>
    <base href="/" />
    <link rel="stylesheet" href="css/bootstrap/bootstrap.min.css" />
    <link rel="stylesheet" href="css/app.css" />
    <link rel="icon" type="image/png" href="favicon.png" />
</head>
<body>
    <div id="app">Loading...</div>
    <script src="_framework/blazor.webassembly.js"></script>
</body>
</html>`,
    layer: "BlazorApp",
    targetPath: `src/${solutionName}.BlazorApp/wwwroot/index.html`
  });

  return scaffoldFiles;
}

// Helper function to generate deterministic GUIDs for solution file
function generateGuid(seed: number): string {
  const base = "00000000-0000-0000-0000-000000000000";
  const seedStr = seed.toString().padStart(12, '0');
  return base.slice(0, -12) + seedStr;
}

// Helper function to retry async operations with exponential backoff
async function retryWithBackoff<T>(
  operation: () => Promise<T>,
  operationName: string,
  maxRetries: number = 3
): Promise<T> {
  const delays = [5000, 10000, 20000]; // 5s, 10s, 20s
  
  for (let attempt = 0; attempt <= maxRetries; attempt++) {
    try {
      return await operation();
    } catch (error: any) {
      const isLastAttempt = attempt === maxRetries;
      
      if (isLastAttempt) {
        console.error(`${operationName} failed after ${maxRetries + 1} attempts`);
        throw error;
      }
      
      const delay = delays[attempt] || 20000;
      console.warn(`${operationName} failed (attempt ${attempt + 1}/${maxRetries + 1}). Retrying in ${delay/1000}s...`);
      console.warn(`Error: ${error.message}`);
      
      // Wait before retrying
      await new Promise(resolve => setTimeout(resolve, delay));
    }
  }
  
  throw new Error(`${operationName} failed after all retries`);
}

export async function convertToModernDotNet(
  fileName: string,
  filePath: string,
  content: string, 
  analysis: CodeAnalysis
): Promise<ModernizedCode[]> {
  const solutionName = analysis.folderStructure?.solutionName || "SocialClub";
  
  console.log(`Converting file: ${fileName} (${filePath})`);
  
  const prompt = `Convert this single legacy .NET Framework file to modern .NET 8 code.

**Legacy File:**
- File Name: ${fileName}
- Original Path: ${filePath}
- Content:
${content}

**Codebase Context:**
- Solution: ${solutionName}
- Data Models: ${analysis.dataModels.join(', ')}
- Business Logic: ${analysis.businessLogic.join(', ')}

**CONVERSION RULES:**
1. PRESERVE 100% of business logic - do not change any business rules
2. Determine the appropriate modern layer based on file purpose:
   - Data Models/Entities → Domain/Entities
   - Enums → Domain/Enums  
   - Data Interfaces → Domain/Interfaces
   - Business Services → Application/Services
   - Data Access → Infrastructure/Repositories
   - Windows Forms → BlazorApp/Components/Pages
3. Use async/await patterns where appropriate
4. Use dependency injection with constructor injection
5. Convert Windows Forms to Blazor components with @page directive

**OUTPUT:** Return ONLY the converted file(s) for this specific legacy file. Do NOT include .csproj, Program.cs, or .sln files.

Respond with JSON:
{
  "files": [
    {
      "fileName": "ClubMember.cs",
      "originalPath": "${filePath}",
      "modernizedContent": "namespace ${solutionName}.Domain.Entities;\\n\\npublic class ClubMember { }",
      "layer": "Domain",
      "targetPath": "src/${solutionName}.Domain/Entities/ClubMember.cs"
    }
  ]
}`;

  return await retryWithBackoff(async () => {
    console.log(`Calling OpenAI API for file conversion...`);
    const response = await openai.chat.completions.create({
      model: "gpt-5",
      messages: [
        {
          role: "system",
          content: "You are an expert .NET migration specialist. You preserve business logic 100% while modernizing architecture. Always respond with valid JSON containing a 'files' array."
        },
        {
          role: "user",
          content: prompt
        }
      ],
      response_format: { type: "json_object" },
      max_completion_tokens: 16384,
    }, {
      timeout: 300000, // 5 minutes
    });

    console.log(`OpenAI API response received. Tokens used: ${response.usage?.total_tokens}`);
    
    const rawContent = response.choices[0].message.content;
    console.log(`Raw API response content (first 500 chars): ${rawContent?.substring(0, 500)}`);
    
    if (!rawContent) {
      console.error("OpenAI returned empty content");
      throw new Error("OpenAI returned empty response");
    }

    const result = JSON.parse(rawContent);
    console.log(`Parsed result has ${result.files?.length || 0} files`);
    
    if (!result.files || !Array.isArray(result.files) || result.files.length === 0) {
      console.error("No files returned from conversion. Full result:", JSON.stringify(result, null, 2));
      throw new Error("Conversion returned no files");
    }
    
    console.log(`Successfully converted ${fileName} into ${result.files.length} file(s)`);
    return result.files;
  }, `Converting ${fileName}`);
}

export async function validateMigration(
  originalFiles: { name: string; content: string }[],
  modernFiles: ModernizedCode[]
): Promise<{ isValid: boolean; issues: string[]; score: number }> {
  const prompt = `Validate this .NET migration to ensure business logic is preserved.

Original Files: ${originalFiles.length} files
Modernized Files: ${modernFiles.length} files

Check:
1. All business rules are preserved
2. Data models are equivalent
3. No logic is lost or changed
4. Modern patterns are correctly applied

Respond with JSON:
{
  "isValid": true/false,
  "issues": ["array of issues found, empty if none"],
  "score": 0-100
}`;

  try {
    const response = await openai.chat.completions.create({
      model: "gpt-5",
      messages: [
        {
          role: "system",
          content: "You are a quality assurance expert for .NET migrations."
        },
        {
          role: "user",
          content: prompt
        }
      ],
      response_format: { type: "json_object" },
      max_completion_tokens: 4096,
    });

    const result = JSON.parse(response.choices[0].message.content || "{}");
    return result;
  } catch (error) {
    console.error("Validation failed:", error);
    return { isValid: false, issues: ["Validation service error"], score: 0 };
  }
}
