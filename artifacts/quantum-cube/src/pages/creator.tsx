import { useAuth } from "@/lib/auth-context";
import {
  useListEstimations,
  getListEstimationsQueryKey,
  useApproveEstimation,
  useListVouchers,
  getListVouchersQueryKey,
  useApproveVoucher,
} from "@workspace/api-client-react";
import { useQueryClient, useMutation } from "@tanstack/react-query";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Shield, CheckCircle, XCircle, Loader2 } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { Link } from "wouter";

export default function Creator() {
  const { user } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: estimations, isLoading: isLoadingEst } = useListEstimations({
    query: { queryKey: getListEstimationsQueryKey() },
  });
  const { data: vouchers, isLoading: isLoadingVouch } = useListVouchers({
    query: { queryKey: getListVouchersQueryKey() },
  });

  const approveEstimation = useApproveEstimation();
  const approveVoucher = useApproveVoucher();

  if (user?.role !== "creator") {
    return (
      <div className="flex flex-col items-center justify-center h-[70vh] space-y-4">
        <Shield className="h-16 w-16 text-destructive" />
        <h2 className="text-xl font-bold font-mono text-destructive uppercase">Access Denied</h2>
        <p className="text-sm text-muted-foreground font-mono">Creator clearance required.</p>
      </div>
    );
  }

  const handleApproveEst = (id: number, action: "approve" | "reject") => {
    approveEstimation.mutate({ id, data: { action } }, {
      onSuccess: () => {
        toast({ title: "Status Updated", description: `Estimation ${action}d.` });
        queryClient.invalidateQueries({ queryKey: getListEstimationsQueryKey() });
      },
      onError: (err) => {
        toast({ title: "Error", description: err.message, variant: "destructive" });
      },
    });
  };

  const handleApproveVouch = (id: number, action: "approve" | "reject") => {
    approveVoucher.mutate({ id, data: { action } }, {
      onSuccess: () => {
        toast({ title: "Status Updated", description: `Voucher ${action}d.` });
        queryClient.invalidateQueries({ queryKey: getListVouchersQueryKey() });
      },
      onError: (err) => {
        toast({ title: "Error", description: err.message, variant: "destructive" });
      },
    });
  };

  const pendingEst = estimations?.filter((e) => e.approvalState === "Pending Approval") || [];
  const pendingVouch = vouchers?.filter((v) => v.approvalState === "Pending Approval") || [];

  return (
    <div className="space-y-6">
      <div className="flex flex-col space-y-1">
        <div className="flex justify-between items-center">
          <h1 className="text-2xl font-bold tracking-tight uppercase font-mono text-foreground flex items-center gap-2">
            <Shield className="h-5 w-5 text-secondary" /> Creator_Panel
          </h1>
          <Link href="/payroll">
            <Button
              size="sm"
              variant="outline"
              className="font-mono text-xs uppercase border-secondary/50 text-secondary hover:bg-secondary/20"
            >
              Payroll Ledger
            </Button>
          </Link>
        </div>
        <p className="text-muted-foreground text-sm font-mono">Authorization queue</p>
      </div>

      <div className="space-y-4">
        <h2 className="text-sm font-bold uppercase font-mono text-primary flex items-center gap-2 border-b border-border pb-2">
          Pending Estimations
        </h2>
        {isLoadingEst ? (
          <Loader2 className="h-6 w-6 animate-spin mx-auto text-primary" />
        ) : pendingEst.length === 0 ? (
          <div className="text-center p-4 text-muted-foreground font-mono text-xs border border-dashed border-border rounded">
            No pending estimations
          </div>
        ) : (
          pendingEst.map((est) => (
            <Card key={est.id} className="bg-card/40 border-primary/20">
              <CardContent className="p-3">
                <div className="flex justify-between mb-2">
                  <span className="font-mono font-bold text-sm">{est.projectTitle}</span>
                  <span className="font-mono font-bold text-primary text-sm">
                    SAR {est.recommendedBid.toLocaleString()}
                  </span>
                </div>
                <div className="flex gap-2 mt-3">
                  <Button
                    size="sm"
                    onClick={() => handleApproveEst(est.id, "approve")}
                    className="flex-1 bg-[#ccff00]/20 text-[#ccff00] hover:bg-[#ccff00]/30 border border-[#ccff00]/50 font-mono uppercase text-[10px]"
                    data-testid={`button-approve-est-${est.id}`}
                  >
                    <CheckCircle className="h-3 w-3 mr-1" /> Approve
                  </Button>
                  <Button
                    size="sm"
                    onClick={() => handleApproveEst(est.id, "reject")}
                    className="flex-1 bg-[#f43f5e]/20 text-[#f43f5e] hover:bg-[#f43f5e]/30 border border-[#f43f5e]/50 font-mono uppercase text-[10px]"
                    data-testid={`button-reject-est-${est.id}`}
                  >
                    <XCircle className="h-3 w-3 mr-1" /> Reject
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))
        )}
      </div>

      <div className="space-y-4 mt-8">
        <h2 className="text-sm font-bold uppercase font-mono text-secondary flex items-center gap-2 border-b border-border pb-2">
          Pending Vouchers
        </h2>
        {isLoadingVouch ? (
          <Loader2 className="h-6 w-6 animate-spin mx-auto text-secondary" />
        ) : pendingVouch.length === 0 ? (
          <div className="text-center p-4 text-muted-foreground font-mono text-xs border border-dashed border-border rounded">
            No pending vouchers
          </div>
        ) : (
          pendingVouch.map((vouch) => (
            <Card key={vouch.id} className="bg-card/40 border-secondary/20 flex flex-col">
              <div className="p-3 flex gap-3">
                {vouch.imageUrl && (
                  <div className="w-16 h-16 shrink-0 rounded overflow-hidden bg-background/50 border border-border">
                    <img src={vouch.imageUrl} alt="Receipt" className="w-full h-full object-cover" />
                  </div>
                )}
                <div className="flex-1 flex flex-col justify-center">
                  <span className="font-mono font-bold text-sm">{vouch.expenseClass}</span>
                  <span className="font-mono text-[10px] text-muted-foreground">
                    {vouch.narrative || "No description"}
                  </span>
                  <span className="font-mono font-bold text-secondary text-sm mt-1">
                    SAR {vouch.amount.toLocaleString()}
                  </span>
                </div>
              </div>
              <div className="flex gap-2 p-3 pt-0">
                <Button
                  size="sm"
                  onClick={() => handleApproveVouch(vouch.id, "approve")}
                  className="flex-1 bg-[#ccff00]/20 text-[#ccff00] hover:bg-[#ccff00]/30 border border-[#ccff00]/50 font-mono uppercase text-[10px]"
                  data-testid={`button-approve-vouch-${vouch.id}`}
                >
                  <CheckCircle className="h-3 w-3 mr-1" /> Approve
                </Button>
                <Button
                  size="sm"
                  onClick={() => handleApproveVouch(vouch.id, "reject")}
                  className="flex-1 bg-[#f43f5e]/20 text-[#f43f5e] hover:bg-[#f43f5e]/30 border border-[#f43f5e]/50 font-mono uppercase text-[10px]"
                  data-testid={`button-reject-vouch-${vouch.id}`}
                >
                  <XCircle className="h-3 w-3 mr-1" /> Reject
                </Button>
              </div>
            </Card>
          ))
        )}
      </div>
    </div>
  );
}
