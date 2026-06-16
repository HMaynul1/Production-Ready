import { useListEstimations, getListEstimationsQueryKey } from "@workspace/api-client-react";
import { Card, CardContent } from "@/components/ui/card";
import { Loader2, FileText, Search } from "lucide-react";
import { Input } from "@/components/ui/input";
import { useState } from "react";
import { Badge } from "@/components/ui/badge";

export default function Estimations() {
  const { data: estimations, isLoading } = useListEstimations({
    query: { queryKey: getListEstimationsQueryKey() }
  });
  const [search, setSearch] = useState("");

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-[50vh]">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  const filtered = estimations?.filter(e => e.projectTitle.toLowerCase().includes(search.toLowerCase())) || [];

  return (
    <div className="space-y-6">
      <div className="flex flex-col space-y-1">
        <h1 className="text-2xl font-bold tracking-tight uppercase font-mono text-foreground flex items-center gap-2">
          <FileText className="h-5 w-5 text-primary" /> Estimations
        </h1>
        <p className="text-muted-foreground text-sm font-mono">Saved project calculations</p>
      </div>

      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
        <Input 
          className="pl-9 font-mono bg-card/50" 
          placeholder="Search projects..." 
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      <div className="space-y-3">
        {filtered.length === 0 ? (
          <div className="text-center p-8 text-muted-foreground font-mono text-sm border border-dashed border-border rounded-lg">No estimations found</div>
        ) : (
          filtered.map(est => (
            <Card key={est.id} className="bg-card/40 border-border overflow-hidden">
              <div className={`h-1 w-full ${est.approvalState === 'Pending' ? 'bg-amber-500' : est.approvalState === 'Approved' ? 'bg-[#ccff00]' : 'bg-[#f43f5e]'}`} />
              <CardContent className="p-4">
                <div className="flex justify-between items-start mb-2">
                  <div className="flex flex-col">
                    <span className="font-mono font-bold text-foreground">{est.projectTitle}</span>
                    <span className="font-mono text-[10px] text-muted-foreground uppercase">{est.workType} • {est.area} sqm</span>
                  </div>
                  <Badge variant="outline" className={`font-mono text-[10px] uppercase ${
                    est.approvalState === 'Pending' ? 'text-amber-500 border-amber-500/50' : 
                    est.approvalState === 'Approved' ? 'text-[#ccff00] border-[#ccff00]/50' : 
                    'text-[#f43f5e] border-[#f43f5e]/50'
                  }`}>
                    {est.approvalState}
                  </Badge>
                </div>
                <div className="grid grid-cols-2 gap-2 mt-4 pt-4 border-t border-border/50">
                  <div className="flex flex-col">
                    <span className="text-[10px] text-muted-foreground font-mono uppercase">Bid Value</span>
                    <span className="font-mono font-bold text-primary text-sm">SAR {est.recommendedBid.toLocaleString()}</span>
                  </div>
                  <div className="flex flex-col items-end">
                    <span className="text-[10px] text-muted-foreground font-mono uppercase">Net Yield</span>
                    <span className="font-mono font-bold text-[#ccff00] text-sm">SAR {est.netYield.toLocaleString()}</span>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))
        )}
      </div>
    </div>
  );
}