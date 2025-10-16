import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

const legacyCode = `// Legacy .NET Framework 4.8
public class ClubMemberService
{
    private IClubMemberAccess _access;
    
    public void RegisterMember(ClubMemberModel member)
    {
        // Business logic
        if (string.IsNullOrEmpty(member.Name))
            throw new Exception("Name required");
            
        _access.Insert(member);
    }
}`;

const modernCode = `// Modern .NET 8
public class ClubMemberService : IClubMemberService
{
    private readonly IClubMemberRepository _repository;
    
    public async Task RegisterMemberAsync(ClubMember member)
    {
        // Same business logic preserved
        if (string.IsNullOrEmpty(member.Name))
            throw new ValidationException("Name required");
            
        await _repository.AddAsync(member);
    }
}`;

export function CodeComparison() {
  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="text-xl font-semibold">Code Transformation</h3>
        <Badge className="gap-2">
          <span className="h-2 w-2 rounded-full bg-chart-3 animate-pulse" />
          100% Logic Preserved
        </Badge>
      </div>

      <div className="grid lg:grid-cols-2 gap-4">
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle className="text-sm font-medium">Before (Legacy)</CardTitle>
              <Badge variant="outline">Framework 4.8</Badge>
            </div>
          </CardHeader>
          <CardContent>
            <pre className="text-xs font-mono bg-muted p-4 rounded-md overflow-x-auto">
              <code>{legacyCode}</code>
            </pre>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle className="text-sm font-medium">After (Modern)</CardTitle>
              <Badge variant="outline" className="bg-primary/10 text-primary border-primary/20">.NET 8</Badge>
            </div>
          </CardHeader>
          <CardContent>
            <pre className="text-xs font-mono bg-muted p-4 rounded-md overflow-x-auto">
              <code>{modernCode}</code>
            </pre>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
