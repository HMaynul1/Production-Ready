import { useGetDashboardSummary, getGetDashboardSummaryQueryKey } from "@workspace/api-client-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Loader2, TrendingUp, AlertCircle, FileText, CheckCircle2 } from "lucide-react";
import { Link } from "wouter";

export default function Dashboard() {
  const { data: summary, isLoading } = useGetDashboardSummary({
    query: { queryKey: getGetDashboardSummaryQueryKey() }
  });

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-[50vh]">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  if (!summary) return null;

  return (
    <div className="space-y-6">
      <div className="flex flex-col space-y-1">
        <h1 className="text-2xl font-bold tracking-tight uppercase font-mono text-foreground flex items-center gap-2">
          <Activity className="h-5 w-5 text-primary" /> System_Status
        </h1>
        <p className="text-muted-foreground text-sm font-mono">Overview of current operations</p>
      </div>

      <div className="grid gap-4 grid-cols-2">
        <Card className="bg-card/50 border-primary/20 shadow-[0_0_15px_rgba(99,102,241,0.05)]">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-[10px] font-medium uppercase font-mono text-muted-foreground">Total Bid Value</CardTitle>
            <TrendingUp className="h-4 w-4 text-primary" />
          </CardHeader>
          <CardContent>
            <div className="text-xl font-bold font-mono text-foreground">SAR {summary.totalBidValue.toLocaleString()}</div>
          </CardContent>
        </Card>
        <Card className="bg-card/50 border-secondary/20 shadow-[0_0_15px_rgba(168,85,247,0.05)]">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-[10px] font-medium uppercase font-mono text-muted-foreground">Vouchers</CardTitle>
            <FileText className="h-4 w-4 text-secondary" />
          </CardHeader>
          <CardContent>
            <div className="text-xl font-bold font-mono text-foreground">SAR {summary.totalVoucherAmount.toLocaleString()}</div>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-4 grid-cols-3">
        <div className="flex flex-col items-center justify-center p-4 bg-card/40 border border-border rounded-lg">
          <span className="text-2xl font-bold font-mono text-foreground">{summary.totalEstimations}</span>
          <span className="text-[10px] uppercase font-mono text-muted-foreground mt-1 text-center">Total Est.</span>
        </div>
        <div className="flex flex-col items-center justify-center p-4 bg-card/40 border border-[#f43f5e]/30 rounded-lg">
          <span className="text-2xl font-bold font-mono text-[#f43f5e]">{summary.pendingEstimations}</span>
          <span className="text-[10px] uppercase font-mono text-[#f43f5e]/80 mt-1 text-center">Pending</span>
        </div>
        <div className="flex flex-col items-center justify-center p-4 bg-card/40 border border-[#ccff00]/30 rounded-lg">
          <span className="text-2xl font-bold font-mono text-[#ccff00]">{summary.approvedEstimations}</span>
          <span className="text-[10px] uppercase font-mono text-[#ccff00]/80 mt-1 text-center">Approved</span>
        </div>
      </div>

      <div className="space-y-4">
        <h2 className="text-sm font-bold uppercase font-mono text-primary flex items-center gap-2 border-b border-border pb-2">
          <FileText className="h-4 w-4" /> Recent Estimations
        </h2>
        {summary.recentEstimations.length === 0 ? (
          <div className="text-center p-4 text-muted-foreground text-sm font-mono border border-dashed border-border rounded">No recent data</div>
        ) : (
          <div className="space-y-3">
            {summary.recentEstimations.map(est => (
              <Link key={est.id} href={`/estimations`} className="block">
                <div className="p-3 bg-card/40 border border-border rounded-lg hover:border-primary/50 transition-colors flex justify-between items-center">
                  <div className="flex flex-col">
                    <span className="font-mono text-sm font-bold truncate max-w-[200px]">{est.projectTitle}</span>
                    <span className="font-mono text-[10px] text-muted-foreground">{est.workType} • {est.area} sqm</span>
                  </div>
                  <div className="flex flex-col items-end">
                    <span className="font-mono text-sm font-bold text-primary">SAR {est.recommendedBid.toLocaleString()}</span>
                    <span className={`font-mono text-[10px] uppercase ${est.approvalState === 'Pending' ? 'text-[#f43f5e]' : est.approvalState === 'Approved' ? 'text-[#ccff00]' : 'text-muted-foreground'}`}>
                      {est.approvalState}
                    </span>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

import { Activity } from "lucide-react";