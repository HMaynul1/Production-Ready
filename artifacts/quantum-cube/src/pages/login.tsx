import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { useLogin } from "@workspace/api-client-react";
import { Button } from "@/components/ui/button";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { useToast } from "@/hooks/use-toast";
import { useLocation } from "wouter";
import { Terminal } from "lucide-react";
import { useQueryClient } from "@tanstack/react-query";

const loginSchema = z.object({
  email: z.string().email("Invalid email address"),
  password: z.string().min(6, "Password must be at least 6 characters"),
});

export default function Login() {
  const loginMutation = useLogin();
  const { toast } = useToast();
  const [_, setLocation] = useLocation();
  const queryClient = useQueryClient();

  const form = useForm<z.infer<typeof loginSchema>>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: "", password: "" },
  });

  const onSubmit = (data: z.infer<typeof loginSchema>) => {
    loginMutation.mutate({ data }, {
      onSuccess: () => {
        queryClient.invalidateQueries();
        setLocation("/dashboard");
      },
      onError: (err) => {
        toast({
          title: "Authentication Failed",
          description: (err as { error?: string }).error || "Invalid credentials",
          variant: "destructive",
        });
      }
    });
  };

  return (
    <div className="min-h-screen w-full flex items-center justify-center bg-background p-4 relative overflow-hidden">
      <div className="scanlines"></div>
      
      <div className="absolute inset-0 flex items-center justify-center opacity-[0.03] pointer-events-none">
        <Terminal className="w-[120vw] h-[120vw]" />
      </div>

      <div className="w-full max-w-sm space-y-8 z-10 relative">
        <div className="flex flex-col items-center text-center space-y-2">
          <div className="h-16 w-16 bg-primary/10 border border-primary/50 flex items-center justify-center rounded-lg shadow-[0_0_30px_rgba(99,102,241,0.3)] mb-4">
            <Terminal className="h-8 w-8 text-primary" />
          </div>
          <h1 className="text-3xl font-bold tracking-tighter text-foreground uppercase font-mono">Quantum_Cube</h1>
          <p className="text-muted-foreground text-sm font-mono tracking-widest uppercase">Command Authorization</p>
        </div>

        <div className="bg-card/80 backdrop-blur border border-card-border p-6 rounded-lg shadow-xl relative overflow-hidden">
          <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-transparent via-primary to-transparent opacity-50"></div>
          
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
              <FormField
                control={form.control}
                name="email"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="font-mono text-xs uppercase text-primary">Operator ID [Email]</FormLabel>
                    <FormControl>
                      <Input placeholder="operator@quantum.sys" className="font-mono bg-background/50 border-input focus-visible:ring-primary focus-visible:border-primary" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="password"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="font-mono text-xs uppercase text-primary">Access Code</FormLabel>
                    <FormControl>
                      <Input type="password" placeholder="••••••••" className="font-mono bg-background/50 border-input focus-visible:ring-primary focus-visible:border-primary" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <Button type="submit" className="w-full font-mono font-bold tracking-widest uppercase bg-primary hover:bg-primary/90 text-primary-foreground" disabled={loginMutation.isPending}>
                {loginMutation.isPending ? "Authenticating..." : "Initialize Session"}
              </Button>
            </form>
          </Form>
        </div>
      </div>
    </div>
  );
}