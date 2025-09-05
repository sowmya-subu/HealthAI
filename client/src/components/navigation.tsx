import { Link, useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/hooks/useAuth";
import { LogIn, User, LogOut } from "lucide-react";

export default function Navigation() {
  const [location] = useLocation();
  const { isAuthenticated, user } = useAuth();

  return (
    <nav className="bg-card shadow-sm border-b border-border sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          <Link href="/" className="flex items-center space-x-2" data-testid="link-home">
            <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center">
              <span className="text-primary-foreground font-bold text-lg">C</span>
            </div>
            <span className="text-xl font-semibold text-foreground">CoreAyur</span>
          </Link>
          <div className="hidden md:flex items-center space-x-6">
            {isAuthenticated ? (
              <>
                <Link 
                  href="/" 
                  className={`transition-colors ${location === '/' ? 'text-foreground' : 'text-muted-foreground hover:text-foreground'}`}
                  data-testid="nav-home"
                >
                  Home
                </Link>
                <Link 
                  href="/dashboard" 
                  className={`transition-colors ${location === '/dashboard' ? 'text-foreground' : 'text-muted-foreground hover:text-foreground'}`}
                  data-testid="nav-dashboard"
                >
                  Dashboard
                </Link>
                <Link 
                  href="/challenges" 
                  className={`transition-colors ${location === '/challenges' ? 'text-foreground' : 'text-muted-foreground hover:text-foreground'}`}
                  data-testid="nav-challenges"
                >
                  Challenges
                </Link>
                <Link 
                  href="/communities" 
                  className={`transition-colors ${location === '/communities' ? 'text-foreground' : 'text-muted-foreground hover:text-foreground'}`}
                  data-testid="nav-communities"
                >
                  Community
                </Link>
                <Link 
                  href="/profile" 
                  className={`transition-colors ${location === '/profile' ? 'text-foreground' : 'text-muted-foreground hover:text-foreground'}`}
                  data-testid="nav-profile"
                >
                  <User className="h-4 w-4 inline mr-1" />
                  {user?.firstName || user?.nickname || 'Profile'}
                </Link>
                <Button 
                  onClick={async () => {
                    await fetch('/api/auth/logout', { method: 'POST' });
                    window.location.href = '/';
                  }}
                  variant="outline"
                  size="sm"
                  className="border-red-200 text-red-600 hover:bg-red-50"
                  data-testid="nav-logout"
                >
                  <LogOut className="h-4 w-4 mr-2" />
                  Logout
                </Button>
              </>
            ) : (
              <>
                <Link 
                  href="/" 
                  className={`transition-colors ${location === '/' ? 'text-foreground' : 'text-muted-foreground hover:text-foreground'}`}
                  data-testid="nav-home"
                >
                  Home
                </Link>
                <Link 
                  href="/intake" 
                  className={`transition-colors ${location === '/intake' ? 'text-foreground' : 'text-muted-foreground hover:text-foreground'}`}
                  data-testid="nav-intake"
                >
                  Get Started
                </Link>
                <Link 
                  href="/about" 
                  className={`transition-colors ${location === '/about' ? 'text-foreground' : 'text-muted-foreground hover:text-foreground'}`}
                  data-testid="nav-about"
                >
                  About
                </Link>
                <Link href="/login">
                  <Button 
                    className="bg-green-600 hover:bg-green-700"
                    data-testid="nav-login"
                  >
                    <LogIn className="h-4 w-4 mr-2" />
                    Log In
                  </Button>
                </Link>
              </>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
}
