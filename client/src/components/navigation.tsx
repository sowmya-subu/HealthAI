import { Link, useLocation } from "wouter";

export default function Navigation() {
  const [location] = useLocation();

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
            <Link 
              href="/" 
              className={`transition-colors ${location === '/' ? 'text-foreground' : 'text-muted-foreground hover:text-foreground'}`}
              data-testid="nav-home"
            >
              Home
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
              href="/intake" 
              className={`transition-colors ${location === '/intake' ? 'text-foreground' : 'text-muted-foreground hover:text-foreground'}`}
              data-testid="nav-intake"
            >
              Get Started
            </Link>
          </div>
        </div>
      </div>
    </nav>
  );
}
