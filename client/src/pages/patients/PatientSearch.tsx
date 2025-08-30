import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Search, Plus, User, Calendar } from "lucide-react";
import { Link } from "wouter";
import { LoadingSpinner } from "@/components/shared/LoadingSpinner";
import { Patient } from "@shared/schema";

export default function PatientSearch() {
  const [searchQuery, setSearchQuery] = useState("");
  const [debouncedQuery, setDebouncedQuery] = useState("");

  // Debounce search query
  useState(() => {
    const timeoutId = setTimeout(() => {
      setDebouncedQuery(searchQuery);
    }, 300);

    return () => clearTimeout(timeoutId);
  });

  const { data: patients, isLoading, error } = useQuery({
    queryKey: ["/api/patients/search", { q: debouncedQuery }],
    queryFn: async () => {
      if (!debouncedQuery.trim()) return [];
      const response = await fetch(`/api/patients/search?q=${encodeURIComponent(debouncedQuery)}`);
      if (!response.ok) throw new Error("Failed to search patients");
      return response.json();
    },
    enabled: debouncedQuery.length > 0,
  });

  return (
    <div className="max-w-4xl mx-auto" data-testid="patient-search">
      <div className="mb-8">
        <div className="flex items-center justify-between">
          <h1 className="text-2xl font-bold text-foreground">Find Patient</h1>
          <Link href="/patients/create">
            <a>
              <Button data-testid="button-create-patient">
                <Plus className="h-4 w-4 mr-2" />
                New Patient
              </Button>
            </a>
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
              <a>
                <Button className="mt-4">
                  <Plus className="h-4 w-4 mr-2" />
                  Create New Patient
                </Button>
              </a>
            </Link>
          </CardContent>
        </Card>
      )}

      {patients && patients.length > 0 && (
        <div className="space-y-4">
          <h3 className="text-lg font-semibold">Search Results ({patients.length})</h3>
          {patients.map((patient: Patient) => (
            <Card key={patient.id} className="hover-lift cursor-pointer" data-testid={`patient-result-${patient.id}`}>
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-4">
                    <div className="w-12 h-12 bg-primary/10 rounded-full flex items-center justify-center">
                      <User className="h-6 w-6 text-primary" />
                    </div>
                    <div>
                      <h4 className="text-lg font-semibold text-foreground">
                        {patient.firstName} {patient.lastName}
                      </h4>
                      <div className="flex items-center space-x-4 text-sm text-muted-foreground">
                        <span>{patient.email}</span>
                        <span className="flex items-center">
                          <Calendar className="h-4 w-4 mr-1" />
                          {new Date(patient.dateOfBirth).toLocaleDateString()}
                        </span>
                      </div>
                      <div className="flex items-center space-x-2 mt-2">
                        {patient.consentEmail && (
                          <Badge variant="outline" className="text-xs">Email Consent</Badge>
                        )}
                        {patient.consentReferral && (
                          <Badge variant="outline" className="text-xs">Referral Consent</Badge>
                        )}
                      </div>
                    </div>
                  </div>
                  <div className="flex space-x-2">
                    <Link href={`/patients/${patient.id}/history`}>
                      <a>
                        <Button variant="outline" size="sm" data-testid={`button-view-history-${patient.id}`}>
                          View History
                        </Button>
                      </a>
                    </Link>
                    <Button size="sm" data-testid={`button-new-visit-${patient.id}`}>
                      New Visit
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {!debouncedQuery && (
        <Card>
          <CardContent className="text-center py-12">
            <Search className="h-16 w-16 text-muted-foreground mx-auto mb-4" />
            <h3 className="text-lg font-semibold text-foreground mb-2">Search for Patients</h3>
            <p className="text-muted-foreground">
              Enter a name, email, or date of birth to find existing patients
            </p>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
