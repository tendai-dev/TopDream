import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { 
  Table, 
  TableBody, 
  TableCell, 
  TableHead, 
  TableHeader, 
  TableRow 
} from "@/components/ui/table";
import { Search, Plus, User, Calendar, Eye, FileText, Trash2 } from "lucide-react";
import { Link } from "wouter";
import { LoadingSpinner } from "@/components/shared/LoadingSpinner";
import { Patient } from "@shared/schema";
import { useAuth } from "@/hooks/useClerkAuth";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";

export default function PatientSearch() {
  const [searchQuery, setSearchQuery] = useState("");
  const [debouncedQuery, setDebouncedQuery] = useState("");
  const { authenticatedFetch } = useAuth();
  const { toast } = useToast();

  // Debounce search query
  useState(() => {
    const timeoutId = setTimeout(() => {
      setDebouncedQuery(searchQuery);
    }, 300);

    return () => clearTimeout(timeoutId);
  });

  // Fetch all patients or search results
  const { data: patients, isLoading, error, refetch } = useQuery({
    queryKey: ["/api/patients/search", { q: debouncedQuery }],
    queryFn: async () => {
      const query = debouncedQuery.trim() ? `?q=${encodeURIComponent(debouncedQuery)}` : "";
      const response = await authenticatedFetch(`/api/patients/search${query}`);
      if (!response.ok) throw new Error("Failed to fetch patients");
      return response.json();
    },
  });

  const handleDeletePatient = async (patientId: string, patientName: string) => {
    if (confirm(`Are you sure you want to delete ${patientName}? This action cannot be undone.`)) {
      try {
        const response = await authenticatedFetch(`/api/patients/${patientId}`, {
          method: "DELETE"
        });
        if (!response.ok) throw new Error("Failed to delete patient");
        
        toast({
          title: "Success",
          description: "Patient deleted successfully!",
        });
        refetch();
      } catch (error) {
        toast({
          title: "Error",
          description: "Failed to delete patient. Please try again.",
          variant: "destructive",
        });
      }
    }
  };

  return (
    <div className="max-w-4xl mx-auto" data-testid="patient-search">
      <div className="mb-8">
        <div className="flex items-center justify-between">
          <h1 className="text-2xl font-bold text-foreground">Find Patient</h1>
          <Link href="/patients/create">
            <Button data-testid="button-create-patient">
              <Plus className="h-4 w-4 mr-2" />
              New Patient
            </Button>
          </Link>
        </div>
        <p className="text-muted-foreground mt-2">
          Search by name, email, or date of birth
        </p>
      </div>

      <Card className="mb-8">
        <CardHeader>
          <CardTitle>Search Patients</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search patients by name, email, or date of birth..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10"
              data-testid="input-patient-search"
            />
          </div>
        </CardContent>
      </Card>

      {isLoading && (
        <div className="flex justify-center py-8">
          <LoadingSpinner size="lg" />
        </div>
      )}

      {error && (
        <Card>
          <CardContent className="text-center py-8">
            <p className="text-destructive">Error searching patients. Please try again.</p>
          </CardContent>
        </Card>
      )}

      {patients && patients.length === 0 && debouncedQuery && (
        <Card>
          <CardContent className="text-center py-8">
            <User className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
            <p className="text-muted-foreground">No patients found matching your search.</p>
            <Link href="/patients/create">
              <Button className="mt-4">
                <Plus className="h-4 w-4 mr-2" />
                Create New Patient
              </Button>
            </Link>
          </CardContent>
        </Card>
      )}

      {patients && patients.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center justify-between">
              <span>All Patients ({patients.length})</span>
              {debouncedQuery && (
                <Badge variant="secondary">
                  Search Results
                </Badge>
              )}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Patient Name</TableHead>
                  <TableHead>Email</TableHead>
                  <TableHead>Date of Birth</TableHead>
                  <TableHead>Phone</TableHead>
                  <TableHead>Consent</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {patients.map((patient: Patient) => (
                  <TableRow key={patient.id} data-testid={`patient-row-${patient.id}`}>
                    <TableCell>
                      <div className="flex items-center space-x-3">
                        <div className="w-8 h-8 bg-primary/10 rounded-full flex items-center justify-center">
                          <User className="h-4 w-4 text-primary" />
                        </div>
                        <div>
                          <div className="font-medium">
                            {patient.firstName} {patient.lastName}
                          </div>
                          <div className="text-sm text-muted-foreground">
                            ID: {patient.id.slice(0, 8)}...
                          </div>
                        </div>
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="text-sm">{patient.email}</div>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center text-sm">
                        <Calendar className="h-4 w-4 mr-1 text-muted-foreground" />
                        {new Date(patient.dateOfBirth).toLocaleDateString()}
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="text-sm">{patient.phone || "N/A"}</div>
                    </TableCell>
                    <TableCell>
                      <div className="flex space-x-1">
                        {patient.consentEmail && (
                          <Badge variant="outline" className="text-xs">Email</Badge>
                        )}
                        {patient.consentReferral && (
                          <Badge variant="outline" className="text-xs">Referral</Badge>
                        )}
                      </div>
                    </TableCell>
                    <TableCell className="text-right">
                      <div className="flex items-center justify-end space-x-2">
                        <Link href={`/patients/${patient.id}/history`}>
                          <Button variant="ghost" size="sm" title="View History">
                            <Eye className="h-4 w-4" />
                          </Button>
                        </Link>
                        <Link href="/patients/create">
                          <Button variant="ghost" size="sm" title="New Visit">
                            <FileText className="h-4 w-4" />
                          </Button>
                        </Link>
                        <Button 
                          variant="ghost" 
                          size="sm" 
                          title="Delete Patient"
                          onClick={() => handleDeletePatient(patient.id, `${patient.firstName} ${patient.lastName}`)}
                          className="text-red-600 hover:text-red-700"
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      )}

      {patients && patients.length === 0 && (
        <Card>
          <CardContent className="text-center py-12">
            <User className="h-16 w-16 text-muted-foreground mx-auto mb-4" />
            <h3 className="text-lg font-semibold text-foreground mb-2">
              {debouncedQuery ? "No patients found" : "No patients in system"}
            </h3>
            <p className="text-muted-foreground mb-4">
              {debouncedQuery 
                ? "No patients match your search criteria. Try a different search term."
                : "Get started by creating your first patient."
              }
            </p>
            <Link href="/patients/create">
              <Button>
                <Plus className="h-4 w-4 mr-2" />
                Create New Patient
              </Button>
            </Link>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
