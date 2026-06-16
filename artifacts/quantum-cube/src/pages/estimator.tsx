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
import { Checkbox } from "@/components/ui/checkbox";
import { useToast } from "@/hooks/use-toast";
import { useQueryClient } from "@tanstack/react-query";
import { Calculator, Save, ChevronDown, ChevronUp, AlertTriangle, TrendingUp, Shield, Zap } from "lucide-react";
import { cn } from "@/lib/utils";

const schema = z.object({
  // Layer A
  estimateClass: z.enum(["conceptual", "preliminary", "detailed", "bid"]),
  projectType: z.enum(["residential", "commercial", "industrial", "infrastructure", "fit-out"]),
  executionCity: z.enum(["Riyadh", "Jeddah", "Dammam", "Jubail", "Remote"]),
  clientType: z.enum(["private", "public", "developer", "internal"]),
  contractType: z.enum(["lump_sum", "unit_rate", "cost_plus", "GMP"]),
  inputConfidenceScore: z.coerce.number().min(0).max(100),
  // Layer B
  workType: z.enum(["tiles", "paint", "gypsum", "MEP", "civil", "joinery"]),
  area: z.coerce.number().positive(),
  quantityWastagePct: z.coerce.number().min(0).max(50),
  designComplexityScore: z.coerce.number().min(1).max(10),
  importedMaterialDependencyPct: z.coerce.number().min(0).max(100),
  drawingCompletenessScore: z.coerce.number().min(1).max(10),
  // Layer C
  foremanCount: z.coerce.number().min(0),
  technicianCount: z.coerce.number().min(0),
  helperCount: z.coerce.number().min(0),
  laborerCount: z.coerce.number().min(0),
  specialistCount: z.coerce.number().min(0),
  baseProductivityOverride: z.coerce.number().min(0),
  shiftType: z.enum(["normal", "split", "night", "overtime"]),
  workfaceAccessFactor: z.coerce.number().min(0.1).max(2),
  congestionFactor: z.coerce.number().min(0.1).max(2),
  heightFactor: z.coerce.number().min(0.1).max(2),
  reworkFactor: z.coerce.number().min(1).max(3),
  weatherHeatFactor: z.coerce.number().min(0.1).max(1.5),
  phasingFactor: z.coerce.number().min(0.1).max(1.5),
  occupiedFacilityFactor: z.coerce.number().min(0.1).max(1.5),
  crewAvailabilityFactor: z.coerce.number().min(0.1).max(1.5),
  overtimeFactor: z.coerce.number().min(0.5).max(2),
  absenteeismFactor: z.coerce.number().min(0.5).max(1.5),
  wageForemanDay: z.coerce.number().min(0),
  wageTechnicianDay: z.coerce.number().min(0),
  wageHelperDay: z.coerce.number().min(0),
  wageLaborerDay: z.coerce.number().min(0),
  wageSpecialistDay: z.coerce.number().min(0),
  payrollBurdenPct: z.coerce.number().min(0).max(100),
  insuranceBurdenPct: z.coerce.number().min(0).max(50),
  foodCostPersonDay: z.coerce.number().min(0),
  transportCostPersonDay: z.coerce.number().min(0),
  accommodationCostPersonDay: z.coerce.number().min(0),
  visaMobilizationBurdenPerPerson: z.coerce.number().min(0),
  // Layer D
  materialUnitRate: z.coerce.number().min(0),
  materialSource: z.enum(["local", "GCC", "imported"]),
  materialEscalationPct: z.coerce.number().min(0).max(100),
  importCustomsPct: z.coerce.number().min(0).max(100),
  freightCostTotal: z.coerce.number().min(0),
  handlingCostTotal: z.coerce.number().min(0),
  bulkDiscountPct: z.coerce.number().min(0).max(50),
  // Layer E
  equipmentDailyRate: z.coerce.number().min(0),
  equipmentFuelDay: z.coerce.number().min(0),
  equipmentOperatorDay: z.coerce.number().min(0),
  equipmentDeliveryCost: z.coerce.number().min(0),
  equipmentStandbyAllowance: z.coerce.number().min(0),
  scaffoldingCost: z.coerce.number().min(0),
  protectionMaskingCost: z.coerce.number().min(0),
  tempPowerCost: z.coerce.number().min(0),
  tempLightingCost: z.coerce.number().min(0),
  wasteDisposalCost: z.coerce.number().min(0),
  // Layer F
  supervisorDayRate: z.coerce.number().min(0),
  officeDayRate: z.coerce.number().min(0),
  depreciationDayRate: z.coerce.number().min(0),
  insurancePct: z.coerce.number().min(0).max(20),
  bondPct: z.coerce.number().min(0).max(20),
  retentionPct: z.coerce.number().min(0).max(50),
  warrantyReservePct: z.coerce.number().min(0).max(20),
  paymentCycleDays: z.coerce.number().min(0),
  financingCostPct: z.coerce.number().min(0).max(50),
  subcontractSharePct: z.coerce.number().min(0).max(100),
  targetMarginPct: z.coerce.number().min(0).max(200),
  minAcceptableMarginPct: z.coerce.number().min(0).max(200),
  aggressiveBidAdjPct: z.coerce.number().min(0).max(50),
  protectedBidAdjPct: z.coerce.number().min(0).max(50),
  // Layer G
  peakSummerExecution: z.boolean(),
  exposedExternalWorks: z.boolean(),
  indoorConditionedSpace: z.boolean(),
  weatherRiskScore: z.coerce.number().min(0).max(10),
  sandstormRiskScore: z.coerce.number().min(0).max(10),
  supplyChainRiskScore: z.coerce.number().min(0).max(10),
  importDelayRiskScore: z.coerce.number().min(0).max(10),
  designChangeRiskScore: z.coerce.number().min(0).max(10),
  laborShortageRiskScore: z.coerce.number().min(0).max(10),
  clientPaymentRiskScore: z.coerce.number().min(0).max(10),
  regulatoryRiskScore: z.coerce.number().min(0).max(10),
  technicalComplexityRiskScore: z.coerce.number().min(0).max(10),
  contingencyPct: z.coerce.number().min(0).max(50),
  globalEscalationPct: z.coerce.number().min(0).max(50),
});

type FormValues = z.infer<typeof schema>;

const DEFAULTS: FormValues = {
  estimateClass: "detailed",
  projectType: "commercial",
  executionCity: "Riyadh",
  clientType: "private",
  contractType: "lump_sum",
  inputConfidenceScore: 70,
  workType: "tiles",
  area: 200,
  quantityWastagePct: 5,
  designComplexityScore: 5,
  importedMaterialDependencyPct: 20,
  drawingCompletenessScore: 7,
  foremanCount: 1,
  technicianCount: 2,
  helperCount: 2,
  laborerCount: 2,
  specialistCount: 0,
  baseProductivityOverride: 0,
  shiftType: "normal",
  workfaceAccessFactor: 1.0,
  congestionFactor: 1.0,
  heightFactor: 1.0,
  reworkFactor: 1.05,
  weatherHeatFactor: 0.85,
  phasingFactor: 1.0,
  occupiedFacilityFactor: 1.0,
  crewAvailabilityFactor: 0.95,
  overtimeFactor: 1.0,
  absenteeismFactor: 0.95,
  wageForemanDay: 300,
  wageTechnicianDay: 220,
  wageHelperDay: 130,
  wageLaborerDay: 110,
  wageSpecialistDay: 400,
  payrollBurdenPct: 12,
  insuranceBurdenPct: 3,
  foodCostPersonDay: 25,
  transportCostPersonDay: 20,
  accommodationCostPersonDay: 35,
  visaMobilizationBurdenPerPerson: 1200,
  materialUnitRate: 55,
  materialSource: "GCC",
  materialEscalationPct: 3,
  importCustomsPct: 5,
  freightCostTotal: 0,
  handlingCostTotal: 0,
  bulkDiscountPct: 0,
  equipmentDailyRate: 150,
  equipmentFuelDay: 40,
  equipmentOperatorDay: 0,
  equipmentDeliveryCost: 500,
  equipmentStandbyAllowance: 0,
  scaffoldingCost: 0,
  protectionMaskingCost: 200,
  tempPowerCost: 0,
  tempLightingCost: 0,
  wasteDisposalCost: 300,
  supervisorDayRate: 250,
  officeDayRate: 80,
  depreciationDayRate: 30,
  insurancePct: 1.5,
  bondPct: 1.0,
  retentionPct: 5,
  warrantyReservePct: 1,
  paymentCycleDays: 60,
  financingCostPct: 6,
  subcontractSharePct: 0,
  targetMarginPct: 20,
  minAcceptableMarginPct: 10,
  aggressiveBidAdjPct: 5,
  protectedBidAdjPct: 8,
  peakSummerExecution: false,
  exposedExternalWorks: false,
  indoorConditionedSpace: true,
  weatherRiskScore: 4,
  sandstormRiskScore: 3,
  supplyChainRiskScore: 4,
  importDelayRiskScore: 3,
  designChangeRiskScore: 3,
  laborShortageRiskScore: 4,
  clientPaymentRiskScore: 3,
  regulatoryRiskScore: 2,
  technicalComplexityRiskScore: 4,
  contingencyPct: 8,
  globalEscalationPct: 2,
};

function NumField({ control, name, label, step = "1", min = "0", max }: {
  control: any; name: any; label: string; step?: string; min?: string; max?: string;
}) {
  return (
    <FormField control={control} name={name} render={({ field }) => (
      <FormItem>
        <FormLabel className="font-mono text-[10px] uppercase text-muted-foreground">{label}</FormLabel>
        <FormControl>
          <Input type="number" step={step} min={min} max={max} className="font-mono text-sm h-8" {...field} />
        </FormControl>
        <FormMessage className="text-[10px]" />
      </FormItem>
    )} />
  );
}

function SelectField({ control, name, label, options }: {
  control: any; name: any; label: string;
  options: { value: string; label: string }[];
}) {
  return (
    <FormField control={control} name={name} render={({ field }) => (
      <FormItem>
        <FormLabel className="font-mono text-[10px] uppercase text-muted-foreground">{label}</FormLabel>
        <Select onValueChange={field.onChange} value={String(field.value)}>
          <FormControl>
            <SelectTrigger className="font-mono text-sm h-8">
              <SelectValue />
            </SelectTrigger>
          </FormControl>
          <SelectContent>
            {options.map(o => <SelectItem key={o.value} value={o.value} className="font-mono text-sm">{o.label}</SelectItem>)}
          </SelectContent>
        </Select>
        <FormMessage className="text-[10px]" />
      </FormItem>
    )} />
  );
}

function CheckField({ control, name, label }: { control: any; name: any; label: string }) {
  return (
    <FormField control={control} name={name} render={({ field }) => (
      <FormItem className="flex flex-row items-center space-x-2 space-y-0">
        <FormControl>
          <Checkbox checked={field.value} onCheckedChange={field.onChange} />
        </FormControl>
        <FormLabel className="font-mono text-[10px] uppercase text-muted-foreground cursor-pointer">{label}</FormLabel>
      </FormItem>
    )} />
  );
}

interface SectionProps {
  title: string;
  subtitle: string;
  children: React.ReactNode;
  badge?: string;
}

function Section({ title, subtitle, children, badge }: SectionProps) {
  const [open, setOpen] = useState(false);
  return (
    <div className="border border-border rounded-lg overflow-hidden">
      <button
        type="button"
        onClick={() => setOpen(p => !p)}
        className="w-full flex items-center justify-between px-4 py-3 bg-card/60 hover:bg-card/90 transition-colors"
      >
        <div className="flex items-center gap-3">
          <span className="font-mono text-xs uppercase tracking-wider text-primary">{title}</span>
          {badge && <span className="text-[9px] font-mono text-muted-foreground border border-border px-1.5 py-0.5 rounded">{badge}</span>}
        </div>
        <div className="flex items-center gap-2">
          <span className="text-[10px] font-mono text-muted-foreground hidden sm:block">{subtitle}</span>
          {open ? <ChevronUp className="h-3 w-3 text-muted-foreground" /> : <ChevronDown className="h-3 w-3 text-muted-foreground" />}
        </div>
      </button>
      {open && (
        <div className="px-4 py-4 bg-background/40 border-t border-border">
          {children}
        </div>
      )}
    </div>
  );
}

function sar(n: number) {
  return `SAR ${n.toLocaleString("en-SA", { maximumFractionDigits: 0 })}`;
}

function pct(n: number) {
  return `${n.toFixed(1)}%`;
}

function RiskBar({ score }: { score: number }) {
  const color = score >= 7 ? "#ff2d55" : score >= 4 ? "#f59e0b" : "#ccff00";
  return (
    <div className="flex items-center gap-2">
      <div className="flex-1 bg-border/40 rounded-full h-1.5">
        <div className="h-1.5 rounded-full transition-all" style={{ width: `${score * 10}%`, backgroundColor: color }} />
      </div>
      <span className="font-mono text-[10px] w-6 text-right" style={{ color }}>{score.toFixed(1)}</span>
    </div>
  );
}

function ConfidenceBadge({ score }: { score: number }) {
  const color = score >= 70 ? "#ccff00" : score >= 45 ? "#f59e0b" : "#ff2d55";
  const label = score >= 70 ? "HIGH" : score >= 45 ? "MEDIUM" : "LOW";
  return (
    <span className="font-mono text-[10px] px-2 py-0.5 rounded border" style={{ color, borderColor: color }}>
      {label} {score}%
    </span>
  );
}

export default function Estimator() {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const runEstimate = useRunEstimate();
  const createEstimation = useCreateEstimation();
  const [result, setResult] = useState<EstimateResult | null>(null);
  const [projectTitle, setProjectTitle] = useState("");
  const [activeTab, setActiveTab] = useState<"form" | "results">("form");

  const form = useForm<FormValues>({ resolver: zodResolver(schema), defaultValues: DEFAULTS });

  const onSubmit = (data: FormValues) => {
    runEstimate.mutate({ data } as any, {
      onSuccess: (res) => {
        setResult(res);
        setActiveTab("results");
        toast({ title: "Calculation Complete", description: "Review the advanced cost analysis below." });
      },
      onError: (err) => {
        toast({ title: "Calculation Failed", description: err.message, variant: "destructive" });
      }
    });
  };

  const handleSave = () => {
    if (!result || !projectTitle) {
      toast({ title: "Missing Data", description: "Please enter a project title.", variant: "destructive" });
      return;
    }
    const inputs = form.getValues();
    createEstimation.mutate({
      data: {
        projectTitle,
        workType: inputs.workType,
        area: inputs.area,
        estimateClass: inputs.estimateClass,
        projectType: inputs.projectType,
        executionCity: inputs.executionCity,
        clientType: inputs.clientType,
        contractType: inputs.contractType,
        directCostTotal: result.directCostTotal,
        indirectCostTotal: result.indirectCostTotal,
        expectedTotalCost: result.expectedTotalCost,
        aggressiveBidPrice: result.aggressiveBidPrice,
        targetBidPrice: result.targetBidPrice,
        protectedBidPrice: result.protectedBidPrice,
        costPerSqm: result.costPerSqm,
        durationForecastDays: result.durationForecastDays,
        crewSize: result.crewSize,
        laborHoursTotal: result.laborHoursTotal,
        estimateConfidenceScore: result.estimateConfidenceScore,
        scheduleRiskScore: result.scheduleRiskScore,
        costRiskScore: result.costRiskScore,
        contingencyTotal: result.contingencyTotal,
        escalationTotal: result.escalationTotal,
        inputsSnapshot: inputs as unknown as Record<string, unknown>,
        outputsSnapshot: result as unknown as Record<string, unknown>,
        daysNeeded: result.daysNeeded,
        totalPeople: result.totalPeople,
        totalOutflow: result.totalOutflow,
        recommendedBid: result.recommendedBid,
        netYield: result.netYield,
      }
    } as any, {
      onSuccess: () => {
        toast({ title: "Estimation Saved", description: "Committed to project ledger." });
        queryClient.invalidateQueries({ queryKey: getListEstimationsQueryKey() });
        setProjectTitle("");
      },
      onError: (err) => {
        toast({ title: "Save Failed", description: err.message, variant: "destructive" });
      }
    });
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-col space-y-0.5">
        <h1 className="text-xl font-bold tracking-tight uppercase font-mono text-foreground flex items-center gap-2">
          <Calculator className="h-4 w-4 text-primary" />
          Riyadh Adaptive Risk-Weighted Estimator
        </h1>
        <p className="text-muted-foreground text-[11px] font-mono">v2.0 — 7-Layer Project Controls Engine</p>
      </div>

      <div className="flex gap-1 border border-border rounded-lg p-1">
        <button
          type="button"
          onClick={() => setActiveTab("form")}
          className={cn("flex-1 py-1.5 text-[11px] font-mono uppercase tracking-wider rounded transition-colors", activeTab === "form" ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:text-foreground")}
        >Inputs</button>
        <button
          type="button"
          onClick={() => setActiveTab("results")}
          disabled={!result}
          className={cn("flex-1 py-1.5 text-[11px] font-mono uppercase tracking-wider rounded transition-colors", activeTab === "results" && result ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:text-foreground disabled:opacity-30")}
        >Results {result && <span className="ml-1 text-[9px]">•</span>}</button>
      </div>

      {activeTab === "form" && (
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-3">

            {/* LAYER A */}
            <Section title="A — Project Identity" subtitle="Governance" badge="LAYER A">
              <div className="grid grid-cols-2 gap-3">
                <SelectField control={form.control} name="estimateClass" label="Estimate Class" options={[
                  { value: "conceptual", label: "Conceptual" },
                  { value: "preliminary", label: "Preliminary" },
                  { value: "detailed", label: "Detailed" },
                  { value: "bid", label: "Bid" },
                ]} />
                <SelectField control={form.control} name="projectType" label="Project Type" options={[
                  { value: "residential", label: "Residential" },
                  { value: "commercial", label: "Commercial" },
                  { value: "industrial", label: "Industrial" },
                  { value: "infrastructure", label: "Infrastructure" },
                  { value: "fit-out", label: "Fit-Out" },
                ]} />
                <SelectField control={form.control} name="executionCity" label="Execution City" options={[
                  { value: "Riyadh", label: "Riyadh" },
                  { value: "Jeddah", label: "Jeddah (×1.05)" },
                  { value: "Dammam", label: "Dammam (×1.03)" },
                  { value: "Jubail", label: "Jubail (×1.08)" },
                  { value: "Remote", label: "Remote (×1.15)" },
                ]} />
                <SelectField control={form.control} name="clientType" label="Client Type" options={[
                  { value: "private", label: "Private" },
                  { value: "public", label: "Public" },
                  { value: "developer", label: "Developer" },
                  { value: "internal", label: "Internal" },
                ]} />
                <SelectField control={form.control} name="contractType" label="Contract Type" options={[
                  { value: "lump_sum", label: "Lump Sum" },
                  { value: "unit_rate", label: "Unit Rate" },
                  { value: "cost_plus", label: "Cost Plus" },
                  { value: "GMP", label: "GMP" },
                ]} />
                <NumField control={form.control} name="inputConfidenceScore" label="Confidence Score (0-100)" />
              </div>
            </Section>

            {/* LAYER B */}
            <Section title="B — Scope & Quantities" subtitle="BOQ" badge="LAYER B">
              <div className="grid grid-cols-2 gap-3">
                <SelectField control={form.control} name="workType" label="Work Type" options={[
                  { value: "tiles", label: "Tiles (12 sqm/day)" },
                  { value: "paint", label: "Paint (25 sqm/day)" },
                  { value: "gypsum", label: "Gypsum (15 sqm/day)" },
                  { value: "MEP", label: "MEP (8 sqm/day)" },
                  { value: "civil", label: "Civil (10 sqm/day)" },
                  { value: "joinery", label: "Joinery (6 sqm/day)" },
                ]} />
                <NumField control={form.control} name="area" label="Area (sqm)" />
                <NumField control={form.control} name="quantityWastagePct" label="Wastage %" step="0.5" />
                <NumField control={form.control} name="designComplexityScore" label="Design Complexity (1-10)" step="1" />
                <NumField control={form.control} name="importedMaterialDependencyPct" label="Imported Material %" step="5" />
                <NumField control={form.control} name="drawingCompletenessScore" label="Drawing Completeness (1-10)" step="1" />
                <NumField control={form.control} name="baseProductivityOverride" label="Productivity Override (sqm/day, 0=auto)" step="0.5" />
              </div>
            </Section>

            {/* LAYER C */}
            <Section title="C — Labor Engine" subtitle="Crew + Rates + Modifiers" badge="LAYER C">
              <div className="space-y-4">
                <p className="text-[10px] font-mono text-muted-foreground uppercase">Crew Composition</p>
                <div className="grid grid-cols-3 gap-3">
                  <NumField control={form.control} name="foremanCount" label="Foreman" step="1" />
                  <NumField control={form.control} name="technicianCount" label="Technician" step="1" />
                  <NumField control={form.control} name="helperCount" label="Helper" step="1" />
                  <NumField control={form.control} name="laborerCount" label="Laborer" step="1" />
                  <NumField control={form.control} name="specialistCount" label="Specialist" step="1" />
                  <SelectField control={form.control} name="shiftType" label="Shift Type" options={[
                    { value: "normal", label: "Normal (×1.0)" },
                    { value: "split", label: "Split (×1.1)" },
                    { value: "night", label: "Night (×1.25)" },
                    { value: "overtime", label: "Overtime (×1.35)" },
                  ]} />
                </div>
                <p className="text-[10px] font-mono text-muted-foreground uppercase pt-1">Daily Wages (SAR/person/day)</p>
                <div className="grid grid-cols-2 gap-3">
                  <NumField control={form.control} name="wageForemanDay" label="Foreman" />
                  <NumField control={form.control} name="wageTechnicianDay" label="Technician" />
                  <NumField control={form.control} name="wageHelperDay" label="Helper" />
                  <NumField control={form.control} name="wageLaborerDay" label="Laborer" />
                  <NumField control={form.control} name="wageSpecialistDay" label="Specialist" />
                </div>
                <p className="text-[10px] font-mono text-muted-foreground uppercase pt-1">Labor Burden & Allowances</p>
                <div className="grid grid-cols-2 gap-3">
                  <NumField control={form.control} name="payrollBurdenPct" label="Payroll Burden %" step="0.5" />
                  <NumField control={form.control} name="insuranceBurdenPct" label="Insurance Burden %" step="0.5" />
                  <NumField control={form.control} name="foodCostPersonDay" label="Food (SAR/person/day)" />
                  <NumField control={form.control} name="transportCostPersonDay" label="Transport (SAR/person/day)" />
                  <NumField control={form.control} name="accommodationCostPersonDay" label="Accom. (SAR/person/day)" />
                  <NumField control={form.control} name="visaMobilizationBurdenPerPerson" label="Visa/Mob (SAR/person)" />
                </div>
                <p className="text-[10px] font-mono text-muted-foreground uppercase pt-1">Productivity Modifiers (1.0 = neutral)</p>
                <div className="grid grid-cols-2 gap-3">
                  <NumField control={form.control} name="workfaceAccessFactor" label="Workface Access" step="0.05" />
                  <NumField control={form.control} name="congestionFactor" label="Congestion" step="0.05" />
                  <NumField control={form.control} name="heightFactor" label="Height" step="0.05" />
                  <NumField control={form.control} name="reworkFactor" label="Rework (min 1.0)" step="0.05" min="1" />
                  <NumField control={form.control} name="weatherHeatFactor" label="Weather/Heat" step="0.05" />
                  <NumField control={form.control} name="phasingFactor" label="Phasing" step="0.05" />
                  <NumField control={form.control} name="occupiedFacilityFactor" label="Occupied Facility" step="0.05" />
                  <NumField control={form.control} name="crewAvailabilityFactor" label="Crew Availability" step="0.05" />
                  <NumField control={form.control} name="overtimeFactor" label="Overtime" step="0.05" />
                  <NumField control={form.control} name="absenteeismFactor" label="Absenteeism" step="0.05" />
                </div>
              </div>
            </Section>

            {/* LAYER D */}
            <Section title="D — Materials & Procurement" subtitle="Rates + Escalation" badge="LAYER D">
              <div className="grid grid-cols-2 gap-3">
                <NumField control={form.control} name="materialUnitRate" label="Material Rate (SAR/sqm)" step="5" />
                <SelectField control={form.control} name="materialSource" label="Material Source" options={[
                  { value: "local", label: "Local" },
                  { value: "GCC", label: "GCC" },
                  { value: "imported", label: "Imported" },
                ]} />
                <NumField control={form.control} name="materialEscalationPct" label="Escalation %" step="0.5" />
                <NumField control={form.control} name="bulkDiscountPct" label="Bulk Discount %" step="0.5" />
                <NumField control={form.control} name="importCustomsPct" label="Import Customs %" step="1" />
                <NumField control={form.control} name="freightCostTotal" label="Freight (SAR total)" />
                <NumField control={form.control} name="handlingCostTotal" label="Handling (SAR total)" />
              </div>
            </Section>

            {/* LAYER E */}
            <Section title="E — Equipment & Temp Works" subtitle="Plant + Access Systems" badge="LAYER E">
              <div className="space-y-3">
                <p className="text-[10px] font-mono text-muted-foreground uppercase">Equipment</p>
                <div className="grid grid-cols-2 gap-3">
                  <NumField control={form.control} name="equipmentDailyRate" label="Equipment Rate (SAR/day)" />
                  <NumField control={form.control} name="equipmentFuelDay" label="Fuel (SAR/day)" />
                  <NumField control={form.control} name="equipmentOperatorDay" label="Operator (SAR/day)" />
                  <NumField control={form.control} name="equipmentDeliveryCost" label="Delivery (SAR total)" />
                  <NumField control={form.control} name="equipmentStandbyAllowance" label="Standby Allowance (SAR)" />
                </div>
                <p className="text-[10px] font-mono text-muted-foreground uppercase pt-1">Temporary Works</p>
                <div className="grid grid-cols-2 gap-3">
                  <NumField control={form.control} name="scaffoldingCost" label="Scaffolding (SAR)" />
                  <NumField control={form.control} name="protectionMaskingCost" label="Protection/Masking (SAR)" />
                  <NumField control={form.control} name="tempPowerCost" label="Temp Power (SAR)" />
                  <NumField control={form.control} name="tempLightingCost" label="Temp Lighting (SAR)" />
                  <NumField control={form.control} name="wasteDisposalCost" label="Waste Disposal (SAR)" />
                </div>
              </div>
            </Section>

            {/* LAYER F */}
            <Section title="F — Commercial & Indirect" subtitle="Overhead + Margin + Finance" badge="LAYER F">
              <div className="grid grid-cols-2 gap-3">
                <NumField control={form.control} name="supervisorDayRate" label="Supervisor (SAR/day)" />
                <NumField control={form.control} name="officeDayRate" label="Office Admin (SAR/day)" />
                <NumField control={form.control} name="depreciationDayRate" label="Depreciation (SAR/day)" />
                <NumField control={form.control} name="insurancePct" label="Insurance %" step="0.25" />
                <NumField control={form.control} name="bondPct" label="Bond/Guarantee %" step="0.25" />
                <NumField control={form.control} name="retentionPct" label="Retention %" step="0.5" />
                <NumField control={form.control} name="warrantyReservePct" label="Warranty Reserve %" step="0.5" />
                <NumField control={form.control} name="paymentCycleDays" label="Payment Cycle (days)" step="15" />
                <NumField control={form.control} name="financingCostPct" label="Financing Rate % p.a." step="0.5" />
                <NumField control={form.control} name="subcontractSharePct" label="Subcontract Share %" step="5" />
                <NumField control={form.control} name="targetMarginPct" label="Target Margin %" step="1" />
                <NumField control={form.control} name="minAcceptableMarginPct" label="Min Margin %" step="1" />
                <NumField control={form.control} name="aggressiveBidAdjPct" label="Aggressive Adj. %" step="1" />
                <NumField control={form.control} name="protectedBidAdjPct" label="Protected Adj. %" step="1" />
              </div>
            </Section>

            {/* LAYER G */}
            <Section title="G — Saudi Risk & Climate" subtitle="Riyadh Risk Modifiers" badge="LAYER G">
              <div className="space-y-4">
                <p className="text-[10px] font-mono text-muted-foreground uppercase">Site Conditions</p>
                <div className="grid grid-cols-1 gap-2">
                  <CheckField control={form.control} name="peakSummerExecution" label="Peak Summer Execution (Jun–Sep)" />
                  <CheckField control={form.control} name="exposedExternalWorks" label="Exposed External Works" />
                  <CheckField control={form.control} name="indoorConditionedSpace" label="Indoor Conditioned Space" />
                </div>
                <p className="text-[10px] font-mono text-muted-foreground uppercase pt-1">Risk Scores (0 = none, 10 = severe)</p>
                <div className="grid grid-cols-2 gap-3">
                  <NumField control={form.control} name="weatherRiskScore" label="Weather/Climate" step="1" max="10" />
                  <NumField control={form.control} name="sandstormRiskScore" label="Sandstorm" step="1" max="10" />
                  <NumField control={form.control} name="supplyChainRiskScore" label="Supply Chain" step="1" max="10" />
                  <NumField control={form.control} name="importDelayRiskScore" label="Import Delays" step="1" max="10" />
                  <NumField control={form.control} name="designChangeRiskScore" label="Design Changes" step="1" max="10" />
                  <NumField control={form.control} name="laborShortageRiskScore" label="Labor Shortage" step="1" max="10" />
                  <NumField control={form.control} name="clientPaymentRiskScore" label="Client Payment" step="1" max="10" />
                  <NumField control={form.control} name="regulatoryRiskScore" label="Regulatory" step="1" max="10" />
                  <NumField control={form.control} name="technicalComplexityRiskScore" label="Tech Complexity" step="1" max="10" />
                </div>
                <p className="text-[10px] font-mono text-muted-foreground uppercase pt-1">Contingency & Escalation</p>
                <div className="grid grid-cols-2 gap-3">
                  <NumField control={form.control} name="contingencyPct" label="Contingency %" step="1" />
                  <NumField control={form.control} name="globalEscalationPct" label="Global Escalation %" step="0.5" />
                </div>
              </div>
            </Section>

            <Button type="submit" className="w-full font-mono uppercase tracking-wider h-11" disabled={runEstimate.isPending}>
              {runEstimate.isPending ? "Computing 7-Layer Analysis..." : "Run Advanced Estimation"}
            </Button>
          </form>
        </Form>
      )}

      {activeTab === "results" && result && (
        <div className="space-y-4">

          {/* Intelligence Header */}
          <div className="grid grid-cols-3 gap-2">
            <div className="border border-border/60 rounded-lg p-3 bg-card/40 flex flex-col gap-1">
              <span className="text-[9px] font-mono uppercase text-muted-foreground">Confidence</span>
              <ConfidenceBadge score={result.estimateConfidenceScore} />
            </div>
            <div className="border border-border/60 rounded-lg p-3 bg-card/40 flex flex-col gap-1">
              <span className="text-[9px] font-mono uppercase text-muted-foreground">Duration</span>
              <span className="font-mono text-sm font-bold">{result.durationForecastDays}d</span>
            </div>
            <div className="border border-border/60 rounded-lg p-3 bg-card/40 flex flex-col gap-1">
              <span className="text-[9px] font-mono uppercase text-muted-foreground">Crew / hrs</span>
              <span className="font-mono text-sm font-bold">{result.crewSize} / {Math.round(result.laborHoursTotal)}h</span>
            </div>
          </div>

          {/* Bid Scenarios */}
          <div className="space-y-2">
            <p className="text-[10px] font-mono uppercase text-muted-foreground">Bid Scenarios</p>
            <div className="grid grid-cols-1 gap-2">
              <div className="flex items-center justify-between border border-[#ff2d55]/40 rounded-lg px-4 py-3 bg-[#ff2d55]/5">
                <div className="flex items-center gap-2">
                  <Zap className="h-3.5 w-3.5 text-[#ff2d55]" />
                  <span className="font-mono text-xs text-[#ff2d55] uppercase">Aggressive</span>
                </div>
                <div className="text-right">
                  <p className="font-mono font-bold text-[#ff2d55]">{sar(result.aggressiveBidPrice)}</p>
                  <p className="font-mono text-[9px] text-muted-foreground">Yield: {sar(result.netYieldAtAggressive)}</p>
                </div>
              </div>
              <div className="flex items-center justify-between border border-primary/60 rounded-lg px-4 py-3 bg-primary/10">
                <div className="flex items-center gap-2">
                  <TrendingUp className="h-3.5 w-3.5 text-primary" />
                  <span className="font-mono text-xs text-primary uppercase">Target</span>
                </div>
                <div className="text-right">
                  <p className="font-mono font-bold text-primary">{sar(result.targetBidPrice)}</p>
                  <p className="font-mono text-[9px] text-muted-foreground">Yield: {sar(result.netYieldAtTarget)}</p>
                </div>
              </div>
              <div className="flex items-center justify-between border border-[#ccff00]/40 rounded-lg px-4 py-3 bg-[#ccff00]/5">
                <div className="flex items-center gap-2">
                  <Shield className="h-3.5 w-3.5 text-[#ccff00]" />
                  <span className="font-mono text-xs text-[#ccff00] uppercase">Protected</span>
                </div>
                <div className="text-right">
                  <p className="font-mono font-bold text-[#ccff00]">{sar(result.protectedBidPrice)}</p>
                  <p className="font-mono text-[9px] text-muted-foreground">Contingency rec: {result.recommendedContingencyPct}%</p>
                </div>
              </div>
            </div>
          </div>

          {/* Cost Breakdown */}
          <Card className="bg-card/50 border-border">
            <CardHeader className="pb-2 pt-4 px-4">
              <CardTitle className="text-[11px] uppercase font-mono text-muted-foreground">Cost Layer Breakdown</CardTitle>
            </CardHeader>
            <CardContent className="px-4 pb-4 space-y-0">
              {[
                { label: "Labor (total loaded)", val: result.laborCostTotal, sub: `${result.crewSize} crew × ${result.durationForecastDays}d @ SAR ${Math.round(result.loadedLaborRatePerPersonDay)}/person/day` },
                { label: "Materials (delivered)", val: result.materialCostTotal, sub: `${result.quantityAdjusted.toFixed(0)} sqm adjusted qty` },
                { label: "Equipment", val: result.equipmentCostTotal },
                { label: "Temporary Works", val: result.tempWorksCostTotal },
              ].map(({ label, val, sub }) => (
                <div key={label} className="flex items-center justify-between py-2 border-b border-border/40">
                  <div>
                    <p className="font-mono text-xs text-foreground">{label}</p>
                    {sub && <p className="font-mono text-[9px] text-muted-foreground">{sub}</p>}
                  </div>
                  <span className="font-mono text-xs font-semibold">{sar(val)}</span>
                </div>
              ))}
              <div className="flex justify-between py-2 border-b border-border/40">
                <span className="font-mono text-xs font-semibold text-foreground">Direct Cost Total</span>
                <span className="font-mono text-xs font-bold text-foreground">{sar(result.directCostTotal)}</span>
              </div>
              {[
                { label: "Supervision", val: result.supervisionCostTotal },
                { label: "Office & Admin", val: result.officeCostTotal },
                { label: "Depreciation", val: result.depreciationCostTotal },
                { label: "Compliance (Ins + Bond)", val: result.complianceCostTotal },
                { label: "Financing Cost", val: result.financingCostTotal },
                { label: "Warranty Reserve", val: result.warrantyReserve },
              ].map(({ label, val }) => (
                <div key={label} className="flex justify-between py-1.5 border-b border-border/30">
                  <span className="font-mono text-[11px] text-muted-foreground">{label}</span>
                  <span className="font-mono text-[11px]">{sar(val)}</span>
                </div>
              ))}
              <div className="flex justify-between py-2 border-b border-border/40">
                <span className="font-mono text-xs font-semibold text-foreground">Indirect Cost Total</span>
                <span className="font-mono text-xs font-bold">{sar(result.indirectCostTotal)}</span>
              </div>
              {[
                { label: "Contingency", val: result.contingencyTotal, color: "#f59e0b" },
                { label: "Escalation Allowance", val: result.escalationTotal, color: "#f59e0b" },
                { label: "Risk Allowance", val: result.riskAllowanceTotal, color: "#ff2d55" },
              ].map(({ label, val, color }) => (
                <div key={label} className="flex justify-between py-1.5 border-b border-border/30">
                  <span className="font-mono text-[11px]" style={{ color }}>{label}</span>
                  <span className="font-mono text-[11px]" style={{ color }}>{sar(val)}</span>
                </div>
              ))}
              <div className="flex justify-between py-3 mt-1">
                <span className="font-mono text-sm font-bold uppercase">Expected Total Cost</span>
                <div className="text-right">
                  <p className="font-mono text-sm font-bold text-primary">{sar(result.expectedTotalCost)}</p>
                  <p className="font-mono text-[9px] text-muted-foreground">{sar(result.costPerSqm)}/sqm</p>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Top Cost Drivers */}
          <Card className="bg-card/50 border-border">
            <CardHeader className="pb-2 pt-4 px-4">
              <CardTitle className="text-[11px] uppercase font-mono text-muted-foreground">Top Cost Drivers</CardTitle>
            </CardHeader>
            <CardContent className="px-4 pb-4 space-y-2">
              {result.topCostDrivers.slice(0, 8).map((d) => (
                <div key={d.label} className="space-y-0.5">
                  <div className="flex justify-between">
                    <span className="font-mono text-[10px] text-foreground">{d.label}</span>
                    <span className="font-mono text-[10px] text-muted-foreground">{sar(d.amount)} · {pct(d.pct)}</span>
                  </div>
                  <div className="bg-border/40 rounded-full h-1">
                    <div className="h-1 rounded-full bg-primary/60" style={{ width: `${Math.min(100, d.pct * 3)}%` }} />
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>

          {/* Risk Flags */}
          <Card className="bg-card/50 border-border">
            <CardHeader className="pb-2 pt-4 px-4">
              <CardTitle className="text-[11px] uppercase font-mono text-muted-foreground flex items-center gap-2">
                <AlertTriangle className="h-3 w-3 text-amber-400" /> Top Risk Flags
              </CardTitle>
            </CardHeader>
            <CardContent className="px-4 pb-4 space-y-3">
              {result.topRiskFlags.map((f) => (
                <div key={f.label} className="space-y-1">
                  <div className="flex justify-between items-center">
                    <span className="font-mono text-[11px] text-foreground">{f.label}</span>
                    <RiskBar score={f.score} />
                  </div>
                  <p className="font-mono text-[9px] text-muted-foreground">{f.description}</p>
                </div>
              ))}
              <div className="pt-2 border-t border-border/40 grid grid-cols-2 gap-3">
                <div>
                  <p className="text-[9px] font-mono text-muted-foreground uppercase">Schedule Risk</p>
                  <RiskBar score={result.scheduleRiskScore} />
                </div>
                <div>
                  <p className="text-[9px] font-mono text-muted-foreground uppercase">Cost Risk</p>
                  <RiskBar score={result.costRiskScore} />
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Save */}
          <Card className="bg-card/50 border-border">
            <CardContent className="pt-4 pb-4 space-y-3">
              <p className="font-mono text-[11px] uppercase text-muted-foreground">Save to Project Ledger</p>
              <Input
                value={projectTitle}
                onChange={(e) => setProjectTitle(e.target.value)}
                placeholder="Enter project title..."
                className="font-mono text-sm"
              />
              <Button
                onClick={handleSave}
                className="w-full bg-secondary hover:bg-secondary/90 text-secondary-foreground font-mono uppercase tracking-wider"
                disabled={createEstimation.isPending || !projectTitle}
              >
                <Save className="h-4 w-4 mr-2" /> Save Estimation
              </Button>
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
}
