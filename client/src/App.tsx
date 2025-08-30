import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { useAuth } from "./hooks/useAuth";
import NotFound from "@/pages/not-found";
import Dashboard from "@/pages/Dashboard";
import SignIn from "@/pages/auth/SignIn";
import ClientSearch from "@/pages/clients/ClientSearch";
import ClientCreate from "@/pages/clients/ClientCreate";
import ClientHistory from "@/pages/clients/ClientHistory";
import FamilyHistory from "@/pages/visit/FamilyHistory";
import Lifestyle from "@/pages/visit/Lifestyle";
import Physical from "@/pages/visit/Physical";
import Vitals from "@/pages/visit/Vitals";
import Bloods from "@/pages/visit/Bloods";
import Results from "@/pages/visit/Results";
import PDFPreview from "@/pages/visit/PDFPreview";
import AdminDashboard from "@/pages/admin/AdminDashboard";
import Thresholds from "@/pages/admin/Thresholds";
import Resources from "@/pages/admin/Resources";
import Users from "@/pages/admin/Users";
import Exports from "@/pages/admin/Exports";
import Branding from "@/pages/admin/Branding";
import { LoadingSpinner } from "./components/shared/LoadingSpinner";
import AppLayout from "./components/layout/AppLayout";

function ProtectedRoute({ children, adminOnly = false }: { children: React.ReactNode; adminOnly?: boolean }) {
  const { user, isLoading } = useAuth();

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <LoadingSpinner />
      </div>
    );
  }

  if (!user) {
    return <SignIn />;
  }

  if (adminOnly && user.role !== "admin") {
    return <Dashboard />;
  }

  return <AppLayout>{children}</AppLayout>;
}

function Router() {
  return (
    <Switch>
      <Route path="/signin" component={SignIn} />
      
      {/* Protected routes */}
      <Route path="/">
        <ProtectedRoute>
          <Dashboard />
        </ProtectedRoute>
      </Route>
      
      <Route path="/clients/search">
        <ProtectedRoute>
          <ClientSearch />
        </ProtectedRoute>
      </Route>
      
      <Route path="/clients/create">
        <ProtectedRoute>
          <ClientCreate />
        </ProtectedRoute>
      </Route>
      
      <Route path="/clients/:id/history">
        {params => (
          <ProtectedRoute>
            <ClientHistory clientId={params.id} />
          </ProtectedRoute>
        )}
      </Route>
      
      {/* Visit flow routes */}
      <Route path="/visit/:visitId/family">
        {params => (
          <ProtectedRoute>
            <FamilyHistory visitId={params.visitId} />
          </ProtectedRoute>
        )}
      </Route>
      
      <Route path="/visit/:visitId/lifestyle">
        {params => (
          <ProtectedRoute>
            <Lifestyle visitId={params.visitId} />
          </ProtectedRoute>
        )}
      </Route>
      
      <Route path="/visit/:visitId/physical">
        {params => (
          <ProtectedRoute>
            <Physical visitId={params.visitId} />
          </ProtectedRoute>
        )}
      </Route>
      
      <Route path="/visit/:visitId/vitals">
        {params => (
          <ProtectedRoute>
            <Vitals visitId={params.visitId} />
          </ProtectedRoute>
        )}
      </Route>
      
      <Route path="/visit/:visitId/bloods">
        {params => (
          <ProtectedRoute>
            <Bloods visitId={params.visitId} />
          </ProtectedRoute>
        )}
      </Route>
      
      <Route path="/visit/:visitId/results">
        {params => (
          <ProtectedRoute>
            <Results visitId={params.visitId} />
          </ProtectedRoute>
        )}
      </Route>
      
      <Route path="/visit/:visitId/pdf">
        {params => (
          <ProtectedRoute>
            <PDFPreview visitId={params.visitId} />
          </ProtectedRoute>
        )}
      </Route>
      
      {/* Admin routes */}
      <Route path="/admin">
        <ProtectedRoute adminOnly>
          <AdminDashboard />
        </ProtectedRoute>
      </Route>
      
      <Route path="/admin/thresholds">
        <ProtectedRoute adminOnly>
          <Thresholds />
        </ProtectedRoute>
      </Route>
      
      <Route path="/admin/resources">
        <ProtectedRoute adminOnly>
          <Resources />
        </ProtectedRoute>
      </Route>
      
      <Route path="/admin/users">
        <ProtectedRoute adminOnly>
          <Users />
        </ProtectedRoute>
      </Route>
      
      <Route path="/admin/exports">
        <ProtectedRoute adminOnly>
          <Exports />
        </ProtectedRoute>
      </Route>
      
      <Route path="/admin/branding">
        <ProtectedRoute adminOnly>
          <Branding />
        </ProtectedRoute>
      </Route>

      {/* Fallback to 404 */}
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <Toaster />
        <Router />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
