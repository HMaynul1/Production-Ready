import { useState } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { useRunEstimate, useCreateEstimation, getListEstimationsQueryKey } from "@workspace/api-client-react";
import type { EstimateResult } from "@workspace/api-client-react";
import { Button } from "@/components/ui/button";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useToast } from "@/hooks/use-toast";
import { useQueryClient } from "@tanstack/react-query";
import { Calculator, Save, AlertCircle } from "lucide-react";

const estimateSchema = z.object({
  workType: z.enum(["tiles", "paint", "gypsum"]),
  area: z.coerce.number().min(1),
  techSalary: z.coerce.number().min(0),
  laborSalary: z.coerce.number().min(0),
  transport: z.coerce.number().min(0),
  food: z.coerce.number().min(0),
  accommodation: z.coerce.number().min(0),
  tools: z.coerce.number().min(0),
  supervisor: z.coerce.number().min(0),
  office: z.coerce.number().min(0),
  depreciation: z.coerce.number().min(0),
  retention: z.coerce.number().min(0),
  gov: z.coerce.number().min(0),
  materialCost: z.coerce.number().min(0),
  margin: z.coerce.number().min(0).max(100),
});

export default function Estimator() {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const runEstimate = useRunEstimate();
  const createEstimation = useCreateEstimation();
  const [result, setResult] = useState<EstimateResult | null>(null);
  const [projectTitle, setProjectTitle] = useState("");

  const form = useForm<z.infer<typeof estimateSchema>>({
    resolver: zodResolver(estimateSchema),
    defaultValues: {
      workType: "tiles",
      area: 100,
      techSalary: 150,
      laborSalary: 100,
      transport: 50,
      food: 30,
      accommodation: 40,
      tools: 20,
      supervisor: 200,
      office: 50,
      depreciation: 10,
      retention: 5,
      gov: 15,
      materialCost: 45,
      margin: 20,
    },
  });

  const onSubmit = (data: z.infer<typeof estimateSchema>) => {
    runEstimate.mutate({ data }, {
      onSuccess: (res) => {
        setResult(res);
        toast({ title: "Calculation Complete", description: "Review the results below." });
      },
      onError: (err) => {
        toast({ title: "Calculation Failed", description: err.message, variant: "destructive" });
      }
    });
  };

  const handleSave = () => {
    if (!result || !projectTitle) {
      toast({ title: "Missing Data", description: "Please provide a project title.", variant: "destructive" });
      return;
    }
    const data = form.getValues();
    createEstimation.mutate({
      data: {
        projectTitle,
        ...data,
        ...result
      }
    }, {
      onSuccess: () => {
        toast({ title: "Estimation Saved", description: "Successfully saved to database." });
        queryClient.invalidateQueries({ queryKey: getListEstimationsQueryKey() });
        setResult(null);
        setProjectTitle("");
      },
      onError: (err) => {
        toast({ title: "Save Failed", description: err.message, variant: "destructive" });
      }
    });
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col space-y-1">
        <h1 className="text-2xl font-bold tracking-tight uppercase font-mono text-foreground flex items-center gap-2">
          <Calculator className="h-5 w-5 text-primary" /> Estimator
        </h1>
        <p className="text-muted-foreground text-sm font-mono">Run cost calculations</p>
      </div>

      <Card className="bg-card/50 border-border">
        <CardContent className="pt-6">
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <FormField
                  control={form.control}
                  name="workType"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="font-mono text-xs uppercase">Work Type</FormLabel>
                      <Select onValueChange={field.onChange} defaultValue={field.value}>
                        <FormControl>
                          <SelectTrigger className="font-mono">
                            <SelectValue placeholder="Select type" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          <SelectItem value="tiles">Tiles</SelectItem>
                          <SelectItem value="paint">Paint</SelectItem>
                          <SelectItem value="gypsum">Gypsum</SelectItem>
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="area"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="font-mono text-xs uppercase">Area (sqm)</FormLabel>
                      <FormControl>
                        <Input type="number" className="font-mono" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <FormField control={form.control} name="techSalary" render={({ field }) => (
                  <FormItem><FormLabel className="font-mono text-xs uppercase">Tech Salary</FormLabel><FormControl><Input type="number" className="font-mono" {...field} /></FormControl></FormItem>
                )} />
                <FormField control={form.control} name="laborSalary" render={({ field }) => (
                  <FormItem><FormLabel className="font-mono text-xs uppercase">Labor Salary</FormLabel><FormControl><Input type="number" className="font-mono" {...field} /></FormControl></FormItem>
                )} />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <FormField control={form.control} name="materialCost" render={({ field }) => (
                  <FormItem><FormLabel className="font-mono text-xs uppercase">Material/sqm</FormLabel><FormControl><Input type="number" className="font-mono" {...field} /></FormControl></FormItem>
                )} />
                <FormField control={form.control} name="margin" render={({ field }) => (
                  <FormItem><FormLabel className="font-mono text-xs uppercase">Margin %</FormLabel><FormControl><Input type="number" className="font-mono" {...field} /></FormControl></FormItem>
                )} />
              </div>

              <Button type="submit" className="w-full font-mono uppercase tracking-wider" disabled={runEstimate.isPending}>
                {runEstimate.isPending ? "Calculating..." : "Run Calculation"}
              </Button>
            </form>
          </Form>
        </CardContent>
      </Card>

      {result && (
        <Card className="bg-card/50 border-primary shadow-[0_0_15px_rgba(99,102,241,0.1)]">
          <CardHeader>
            <CardTitle className="text-sm uppercase font-mono text-primary flex items-center gap-2">
              <AlertCircle className="h-4 w-4" /> Results
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="flex flex-col">
                <span className="text-[10px] uppercase font-mono text-muted-foreground">Total Outflow</span>
                <span className="font-mono text-lg font-bold text-foreground">SAR {result.totalOutflow.toLocaleString()}</span>
              </div>
              <div className="flex flex-col">
                <span className="text-[10px] uppercase font-mono text-muted-foreground">Recommended Bid</span>
                <span className="font-mono text-lg font-bold text-primary">SAR {result.recommendedBid.toLocaleString()}</span>
              </div>
              <div className="flex flex-col">
                <span className="text-[10px] uppercase font-mono text-muted-foreground">Net Yield</span>
                <span className="font-mono text-lg font-bold text-[#ccff00]">SAR {result.netYield.toLocaleString()}</span>
              </div>
              <div className="flex flex-col">
                <span className="text-[10px] uppercase font-mono text-muted-foreground">Duration</span>
                <span className="font-mono text-lg font-bold">{result.daysNeeded} Days</span>
              </div>
            </div>

            <div className="space-y-2 pt-4 border-t border-border">
              <div className="flex flex-col space-y-1">
                <label className="font-mono text-xs uppercase text-muted-foreground">Project Title</label>
                <Input 
                  value={projectTitle} 
                  onChange={(e) => setProjectTitle(e.target.value)} 
                  placeholder="Enter project name to save..." 
                  className="font-mono"
                />
              </div>
              <Button onClick={handleSave} className="w-full bg-secondary hover:bg-secondary/90 text-secondary-foreground font-mono uppercase tracking-wider mt-2" disabled={createEstimation.isPending || !projectTitle}>
                <Save className="h-4 w-4 mr-2" /> Save Estimation
              </Button>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}