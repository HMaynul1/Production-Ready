import { useState } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { useListVouchers, getListVouchersQueryKey, useCreateVoucher } from "@workspace/api-client-react";
import { Button } from "@/components/ui/button";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useToast } from "@/hooks/use-toast";
import { useQueryClient } from "@tanstack/react-query";
import { FileText, Upload, Loader2, Plus, Image as ImageIcon } from "lucide-react";
import { Badge } from "@/components/ui/badge";

const voucherSchema = z.object({
  expenseClass: z.string().min(1, "Expense class is required"),
  amount: z.coerce.number().min(0.01, "Amount must be greater than 0"),
  narrative: z.string().optional(),
});

async function uploadImage(file: File): Promise<{ url: string; publicId: string }> {
  const fd = new FormData();
  fd.append("file", file);
  const res = await fetch(`${import.meta.env.BASE_URL}api/vouchers/upload`, { method: "POST", body: fd });
  if (!res.ok) throw new Error("Upload failed");
  return res.json();
}

export default function Vouchers() {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const { data: vouchers, isLoading } = useListVouchers({
    query: { queryKey: getListVouchersQueryKey() }
  });
  const createVoucher = useCreateVoucher();

  const [isUploading, setIsUploading] = useState(false);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [showForm, setShowForm] = useState(false);

  const form = useForm<z.infer<typeof voucherSchema>>({
    resolver: zodResolver(voucherSchema),
    defaultValues: {
      expenseClass: "",
      amount: 0,
      narrative: "",
    },
  });

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setSelectedFile(file);
      setPreviewUrl(URL.createObjectURL(file));
    }
  };

  const onSubmit = async (data: z.infer<typeof voucherSchema>) => {
    if (!selectedFile) {
      toast({ title: "Missing Image", description: "Please upload a receipt image.", variant: "destructive" });
      return;
    }

    try {
      setIsUploading(true);
      const uploadRes = await uploadImage(selectedFile);
      
      createVoucher.mutate({
        data: {
          imageUrl: uploadRes.url,
          expenseClass: data.expenseClass,
          amount: data.amount,
          narrative: data.narrative,
        }
      }, {
        onSuccess: () => {
          toast({ title: "Voucher Submitted", description: "Voucher sent for approval." });
          queryClient.invalidateQueries({ queryKey: getListVouchersQueryKey() });
          form.reset();
          setSelectedFile(null);
          setPreviewUrl(null);
          setShowForm(false);
        },
        onError: (err) => {
          toast({ title: "Submission Failed", description: err.message, variant: "destructive" });
        }
      });
    } catch (err: any) {
      toast({ title: "Upload Failed", description: err.message, variant: "destructive" });
    } finally {
      setIsUploading(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col space-y-1">
        <div className="flex justify-between items-center">
          <h1 className="text-2xl font-bold tracking-tight uppercase font-mono text-foreground flex items-center gap-2">
            <FileText className="h-5 w-5 text-primary" /> Vouchers
          </h1>
          <Button 
            size="sm" 
            onClick={() => setShowForm(!showForm)} 
            className="font-mono uppercase bg-primary/20 text-primary hover:bg-primary/30 border border-primary/50"
          >
            {showForm ? "Cancel" : <><Plus className="h-4 w-4 mr-1" /> New</>}
          </Button>
        </div>
        <p className="text-muted-foreground text-sm font-mono">Receipt capture & expenses</p>
      </div>

      {showForm && (
        <Card className="bg-card/50 border-primary shadow-[0_0_15px_rgba(99,102,241,0.1)]">
          <CardHeader>
            <CardTitle className="text-sm uppercase font-mono text-primary">New Voucher</CardTitle>
          </CardHeader>
          <CardContent>
            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                <div className="space-y-2">
                  <label className="font-mono text-xs uppercase text-muted-foreground">Receipt Image</label>
                  <div className="border-2 border-dashed border-border rounded-lg p-4 flex flex-col items-center justify-center text-center cursor-pointer hover:border-primary/50 transition-colors relative overflow-hidden bg-background/50">
                    <input type="file" accept="image/*" className="absolute inset-0 opacity-0 cursor-pointer z-10" onChange={handleFileChange} />
                    {previewUrl ? (
                      <div className="relative w-full aspect-video">
                        <img src={previewUrl} alt="Preview" className="w-full h-full object-contain" />
                      </div>
                    ) : (
                      <div className="py-6 flex flex-col items-center">
                        <Upload className="h-8 w-8 text-muted-foreground mb-2" />
                        <span className="font-mono text-sm">Tap to upload receipt</span>
                      </div>
                    )}
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <FormField control={form.control} name="expenseClass" render={({ field }) => (
                    <FormItem><FormLabel className="font-mono text-xs uppercase">Class</FormLabel><FormControl><Input placeholder="e.g. Materials" className="font-mono" {...field} /></FormControl></FormItem>
                  )} />
                  <FormField control={form.control} name="amount" render={({ field }) => (
                    <FormItem><FormLabel className="font-mono text-xs uppercase">Amount (SAR)</FormLabel><FormControl><Input type="number" step="0.01" className="font-mono" {...field} /></FormControl></FormItem>
                  )} />
                </div>
                
                <FormField control={form.control} name="narrative" render={({ field }) => (
                  <FormItem><FormLabel className="font-mono text-xs uppercase">Narrative (Optional)</FormLabel><FormControl><Input placeholder="Description..." className="font-mono" {...field} /></FormControl></FormItem>
                )} />

                <Button type="submit" className="w-full font-mono uppercase tracking-wider" disabled={isUploading || createVoucher.isPending}>
                  {isUploading || createVoucher.isPending ? <><Loader2 className="h-4 w-4 mr-2 animate-spin" /> Processing...</> : "Submit Voucher"}
                </Button>
              </form>
            </Form>
          </CardContent>
        </Card>
      )}

      {isLoading ? (
        <div className="flex items-center justify-center py-8">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
        </div>
      ) : (
        <div className="space-y-3">
          {vouchers?.length === 0 ? (
            <div className="text-center p-8 text-muted-foreground font-mono text-sm border border-dashed border-border rounded-lg">No vouchers found</div>
          ) : (
            vouchers?.map(voucher => (
              <Card key={voucher.id} className="bg-card/40 border-border overflow-hidden flex flex-row">
                <div className={`w-1 shrink-0 ${voucher.approvalState === 'Pending' ? 'bg-amber-500' : voucher.approvalState === 'Approved' ? 'bg-[#ccff00]' : 'bg-[#f43f5e]'}`} />
                <div className="w-24 shrink-0 bg-background/50 border-r border-border flex items-center justify-center relative overflow-hidden">
                  {voucher.imageUrl ? (
                    <img src={voucher.imageUrl} alt="Receipt" className="w-full h-full object-cover opacity-80" />
                  ) : (
                    <ImageIcon className="h-6 w-6 text-muted-foreground" />
                  )}
                </div>
                <CardContent className="p-3 flex-1">
                  <div className="flex justify-between items-start mb-1">
                    <span className="font-mono font-bold text-foreground text-sm">{voucher.expenseClass}</span>
                    <Badge variant="outline" className={`font-mono text-[8px] px-1 py-0 uppercase ${
                      voucher.approvalState === 'Pending' ? 'text-amber-500 border-amber-500/50' : 
                      voucher.approvalState === 'Approved' ? 'text-[#ccff00] border-[#ccff00]/50' : 
                      'text-[#f43f5e] border-[#f43f5e]/50'
                    }`}>
                      {voucher.approvalState}
                    </Badge>
                  </div>
                  <div className="text-[10px] text-muted-foreground font-mono mb-2 truncate max-w-[200px]">
                    {voucher.narrative || "No description"}
                  </div>
                  <div className="font-mono font-bold text-primary text-sm">
                    SAR {voucher.amount.toLocaleString()}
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