import { Switch, Route, Router as WouterRouter } from "wouter";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { AuthProvider, useAuth } from "@/lib/auth-context";
import { Layout } from "@/components/layout";
import NotFound from "@/pages/not-found";
import Login from "@/pages/login";
import Dashboard from "@/pages/dashboard";
import Estimator from "@/pages/estimator";
import Estimations from "@/pages/estimations";
import Vouchers from "@/pages/vouchers";
import Creator from "@/pages/creator";
import Payroll from "@/pages/payroll";

const queryClient = new QueryClient();

function ProtectedRoute({ component: Component }: { component: React.ComponentType }) {
  const { user } = useAuth();
  if (!user) return null; // AuthProvider handles redirect
  return <Layout><Component /></Layout>;
}

function Router() {
  return (
    <Switch>
      <Route path="/" component={Login} />
      <Route path="/dashboard"><ProtectedRoute component={Dashboard} /></Route>
      <Route path="/estimator"><ProtectedRoute component={Estimator} /></Route>
      <Route path="/estimations"><ProtectedRoute component={Estimations} /></Route>
      <Route path="/vouchers"><ProtectedRoute component={Vouchers} /></Route>
      <Route path="/creator"><ProtectedRoute component={Creator} /></Route>
      <Route path="/payroll"><ProtectedRoute component={Payroll} /></Route>
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <WouterRouter base={import.meta.env.BASE_URL.replace(/\/$/, "")}>
          <AuthProvider>
            <Router />
          </AuthProvider>
        </WouterRouter>
        <Toaster />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
