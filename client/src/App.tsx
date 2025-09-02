import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { useAuth } from "./hooks/useClerkAuth";
import { ClerkProvider } from "./providers/ClerkProvider";
import { SignedIn, SignedOut } from "@clerk/clerk-react";
import NotFound from "@/pages/not-found";
import Landing from "@/pages/Landing";
import Dashboard from "@/pages/Dashboard";
import PatientDashboard from "@/pages/dashboard/PatientDashboard";
import NurseDashboard from "@/pages/dashboard/NurseDashboard";
import ClerkSignIn from "@/pages/auth/ClerkSignIn";
import ClerkSignUp from "@/pages/auth/ClerkSignUp";
import PatientSearch from "@/pages/patients/PatientSearch";
import PatientCreate from "@/pages/patients/PatientCreate";
import PatientHistory from "@/pages/patients/PatientHistory";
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
import Screenings from "@/pages/Screenings";
import Reports from "@/pages/Reports";
import { LoadingSpinner } from "./components/shared/LoadingSpinner";
import AppLayout from "./components/layout/AppLayout";

function RoleDashboard() {
  const { user } = useAuth();

  return (
    <ProtectedRoute>
      {(() => {
        if (user?.role === "admin") {
          return <Dashboard />;
        } else if (user?.role === "nurse") {
          return <NurseDashboard />;
        } else if (user?.role === "client") {
          return <PatientDashboard />;
        }
        return <Dashboard />;
      })()}
    </ProtectedRoute>
  );
}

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
    return <ClerkSignIn />;
  }

  if (adminOnly && user.role !== "admin") {
    // Redirect non-admin users to their appropriate dashboard
    if (user.role === "client") {
      return <AppLayout><PatientDashboard /></AppLayout>;
    } else if (user.role === "nurse") {
      return <AppLayout><NurseDashboard /></AppLayout>;
    }
    return <AppLayout><Dashboard /></AppLayout>;
  }

  return <AppLayout>{children}</AppLayout>;
}

function Router() {
  const { user, isLoading } = useAuth();

  // Show landing page if not authenticated
  if (!isLoading && !user) {
    return (
      <Switch>
        <Route path="/signin" component={ClerkSignIn} />
        <Route path="/signup" component={ClerkSignUp} />
        <Route path="/signin/sso-callback" component={ClerkSignIn} />
        <Route path="/signup/sso-callback" component={ClerkSignUp} />
        <Route component={Landing} />
      </Switch>
    );
  }

  return (
    <Switch>
      <Route path="/signin" component={ClerkSignIn} />
      <Route path="/signup" component={ClerkSignUp} />
      <Route path="/signin/sso-callback" component={ClerkSignIn} />
      <Route path="/signup/sso-callback" component={ClerkSignUp} />
      
      {/* Protected routes */}
      <Route path="/" component={RoleDashboard} />
      <Route path="/dashboard" component={RoleDashboard} />
      
      <Route path="/screenings">
        <ProtectedRoute>
          <Screenings />
        </ProtectedRoute>
      </Route>

      <Route path="/reports">
        <ProtectedRoute>
          <Reports />
        </ProtectedRoute>
      </Route>
      
      <Route path="/patients/search">
        <ProtectedRoute>
          <PatientSearch />
        </ProtectedRoute>
      </Route>
      
      <Route path="/patients/create">
        <ProtectedRoute>
          <PatientCreate />
        </ProtectedRoute>
      </Route>
      
      <Route path="/patients/:id/history">
        {params => (
          <ProtectedRoute>
            <PatientHistory patientId={params.id} />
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
    <ClerkProvider>
      <QueryClientProvider client={queryClient}>
        <TooltipProvider>
          <Toaster />
          <Router />
        </TooltipProvider>
      </QueryClientProvider>
    </ClerkProvider>
  );
}

export default App;
