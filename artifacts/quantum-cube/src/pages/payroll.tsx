import { useState } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Form, FormControl, FormField, FormItem, FormLabel } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { useToast } from "@/hooks/use-toast";
import { useQueryClient } from "@tanstack/react-query";
import { Users, Plus, Loader2 } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import {
  useListPayroll,
  getListPayrollQueryKey,
  useCreatePayrollEntry,
} from "@workspace/api-client-react";

const payrollSchema = z.object({
  workerName: z.string().min(1, "Required"),
  roleDesignation: z.string().min(1, "Required"),
  dailyRate: z.coerce.number().min(0.01),
  daysTracked: z.coerce.number().min(0.5),
});

type PayrollEntry = {
  id: number;
  workerName: string;
  roleDesignation: string;
  dailyRate: number;
  daysTracked: number;
  totalPayout: number;
  approvalState: string;
  createdAt: string;
};

export default function Payroll() {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const { data: payrollEntries, isLoading } = useListPayroll({
    query: { queryKey: getListPayrollQueryKey() },
  });
  const createPayroll = useCreatePayrollEntry();

  const [showForm, setShowForm] = useState(false);

  const form = useForm<z.infer<typeof payrollSchema>>({
    resolver: zodResolver(payrollSchema),
    defaultValues: {
      workerName: "",
      roleDesignation: "",
      dailyRate: 100,
      daysTracked: 1,
    },
  });

  const onSubmit = (data: z.infer<typeof payrollSchema>) => {
    createPayroll.mutate(
      { data },
      {
        onSuccess: () => {
          toast({ title: "Entry Saved", description: "Payroll record added." });
          queryClient.invalidateQueries({ queryKey: getListPayrollQueryKey() });
          form.reset();
          setShowForm(false);
        },
        onError: (err) => {
          toast({
            title: "Failed",
            description: err.message || "Could not save entry",
            variant: "destructive",
          });
        },
      }
    );
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col space-y-1">
        <div className="flex justify-between items-center">
          <h1 className="text-2xl font-bold tracking-tight uppercase font-mono text-foreground flex items-center gap-2">
            <Users className="h-5 w-5 text-accent" /> Payroll
          </h1>
          <Button
            size="sm"
            onClick={() => setShowForm(!showForm)}
            className="font-mono uppercase bg-accent/20 text-accent hover:bg-accent/30 border border-accent/50"
            data-testid="button-toggle-payroll-form"
          >
            {showForm ? "Cancel" : <><Plus className="h-4 w-4 mr-1" /> Add</>}
          </Button>
        </div>
        <p className="text-muted-foreground text-sm font-mono">Worker ledger</p>
      </div>

      {showForm && (
        <Card className="bg-card/50 border-accent shadow-[0_0_15px_rgba(236,72,153,0.1)]">
          <CardHeader>
            <CardTitle className="text-sm uppercase font-mono text-accent">New Entry</CardTitle>
          </CardHeader>
          <CardContent>
            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                <FormField
                  control={form.control}
                  name="workerName"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="font-mono text-xs uppercase">Worker Name</FormLabel>
                      <FormControl>
                        <Input className="font-mono" data-testid="input-worker-name" {...field} />
                      </FormControl>
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="roleDesignation"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="font-mono text-xs uppercase">Role / Trade</FormLabel>
                      <FormControl>
                        <Input className="font-mono" data-testid="input-role-designation" {...field} />
                      </FormControl>
                    </FormItem>
                  )}
                />
                <div className="grid grid-cols-2 gap-4">
                  <FormField
                    control={form.control}
                    name="dailyRate"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className="font-mono text-xs uppercase">Daily Rate (SAR)</FormLabel>
                        <FormControl>
                          <Input type="number" step="0.01" className="font-mono" data-testid="input-daily-rate" {...field} />
                        </FormControl>
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="daysTracked"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className="font-mono text-xs uppercase">Days</FormLabel>
                        <FormControl>
                          <Input type="number" step="0.1" className="font-mono" data-testid="input-days-tracked" {...field} />
                        </FormControl>
                      </FormItem>
                    )}
                  />
                </div>
                <Button
                  type="submit"
                  className="w-full font-mono uppercase tracking-wider bg-accent text-accent-foreground hover:bg-accent/90"
                  disabled={createPayroll.isPending}
                  data-testid="button-submit-payroll"
                >
                  {createPayroll.isPending ? (
                    <><Loader2 className="h-4 w-4 mr-2 animate-spin" /> Saving...</>
                  ) : (
                    "Record Entry"
                  )}
                </Button>
              </form>
            </Form>
          </CardContent>
        </Card>
      )}

      {isLoading ? (
        <div className="flex items-center justify-center py-8">
          <Loader2 className="h-8 w-8 animate-spin text-accent" />
        </div>
      ) : (
        <div className="space-y-3">
          {!payrollEntries || payrollEntries.length === 0 ? (
            <div className="text-center p-8 text-muted-foreground font-mono text-sm border border-dashed border-border rounded-lg">
              No records found
            </div>
          ) : (
            (payrollEntries as unknown as PayrollEntry[]).map((entry) => (
              <Card key={entry.id} className="bg-card/40 border-border overflow-hidden" data-testid={`card-payroll-${entry.id}`}>
                <div
                  className={`h-1 w-full ${
                    entry.approvalState === "Pending Approval"
                      ? "bg-amber-500"
                      : entry.approvalState === "Approved"
                      ? "bg-[#ccff00]"
                      : "bg-[#f43f5e]"
                  }`}
                />
                <CardContent className="p-4">
                  <div className="flex justify-between items-start mb-2">
                    <div className="flex flex-col">
                      <span className="font-mono font-bold text-foreground">{entry.workerName}</span>
                      <span className="font-mono text-[10px] text-muted-foreground uppercase">
                        {entry.roleDesignation}
                      </span>
                    </div>
                    <Badge
                      variant="outline"
                      className={`font-mono text-[10px] uppercase ${
                        entry.approvalState === "Pending Approval"
                          ? "text-amber-500 border-amber-500/50"
                          : entry.approvalState === "Approved"
                          ? "text-[#ccff00] border-[#ccff00]/50"
                          : "text-[#f43f5e] border-[#f43f5e]/50"
                      }`}
                    >
                      {entry.approvalState}
                    </Badge>
                  </div>
                  <div className="grid grid-cols-3 gap-2 mt-3 pt-3 border-t border-border/50 text-[10px] font-mono text-muted-foreground">
                    <div className="flex flex-col">
                      <span>Rate</span>
                      <span className="text-foreground">SAR {entry.dailyRate}</span>
                    </div>
                    <div className="flex flex-col items-center">
                      <span>Days</span>
                      <span className="text-foreground">{entry.daysTracked}</span>
                    </div>
                    <div className="flex flex-col items-end">
                      <span>Payout</span>
                      <span className="font-bold text-accent text-sm">SAR {entry.totalPayout?.toLocaleString()}</span>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))
          )}
        </div>
      )}
    </div>
  );
}
