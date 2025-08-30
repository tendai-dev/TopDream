import { useState } from "react";
import { Search, Bell, Menu, User } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useAuth } from "@/hooks/useAuth";

export default function TopBar() {
  const [searchQuery, setSearchQuery] = useState("");
  const { user } = useAuth();

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    // TODO: Implement search functionality
    console.log("Searching for:", searchQuery);
  };

  return (
    <header className="bg-card border-b border-border" data-testid="topbar">
      <div className="flex items-center justify-between h-16 px-4 sm:px-6 lg:px-8">
        <div className="flex items-center">
          <Button 
            variant="ghost" 
            size="sm" 
            className="lg:hidden p-2 text-muted-foreground hover:text-foreground hover:bg-muted"
            data-testid="button-mobile-menu"
          >
            <Menu className="h-5 w-5" />
          </Button>
          <h1 className="ml-4 lg:ml-0 text-xl font-semibold text-foreground">
            Dashboard
          </h1>
        </div>
        
        <div className="flex items-center space-x-4">
          {/* Search */}
          <form onSubmit={handleSearch} className="relative hidden md:block">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
              <Search className="h-4 w-4 text-muted-foreground" />
            </div>
            <Input
              type="text"
              placeholder="Search clients..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="block w-full pl-10 pr-3 py-2 bg-background text-foreground placeholder-muted-foreground sm:text-sm"
              data-testid="input-search"
            />
          </form>
          
          {/* Notifications */}
          <Button 
            variant="ghost" 
            size="sm" 
            className="relative p-2 text-muted-foreground hover:text-foreground hover:bg-muted"
            data-testid="button-notifications"
          >
            <Bell className="h-5 w-5" />
            <span className="absolute top-1 right-1 h-2 w-2 bg-destructive rounded-full"></span>
          </Button>
          
          {/* User Menu */}
          <Button 
            variant="ghost" 
            size="sm" 
            className="p-2 text-muted-foreground hover:text-foreground hover:bg-muted"
            data-testid="button-user-menu"
          >
            <User className="h-5 w-5" />
          </Button>
        </div>
      </div>
    </header>
  );
}
