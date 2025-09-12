import { useAuth } from '@/hooks/useAuth';
import { Button } from '@/components/ui/button';
import { Link } from 'wouter';

export default function GameHeader() {
  const { user } = useAuth();

  return (
    <header className="bg-white/80 backdrop-blur-sm border-b border-border sticky top-0 z-50">
      <div className="container mx-auto px-4 py-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-primary to-accent flex items-center justify-center">
              <span className="text-white text-lg">🍭</span>
            </div>
            <h1 className="text-2xl font-candy text-foreground">Candy Clicker</h1>
          </div>
          
          <nav className="hidden md:flex items-center space-x-6">
            <Link href="/leaderboard" className="text-muted-foreground hover:text-foreground transition-colors" data-testid="link-leaderboard">
              Leaderboard
            </Link>
            <a href="#" className="text-muted-foreground hover:text-foreground transition-colors">
              Achievements
            </a>
            <a href="#" className="text-muted-foreground hover:text-foreground transition-colors">
              Settings
            </a>
          </nav>

          <div className="flex items-center space-x-3">
            <div className="flex items-center space-x-2 bg-muted/50 rounded-lg px-3 py-1">
              <span className="text-sm text-muted-foreground">💾</span>
              <span className="text-sm text-muted-foreground">Auto-saved</span>
            </div>
            
            {user && (
              <div className="flex items-center space-x-2">
                {(user as any).profileImageUrl && (
                  <img 
                    src={(user as any).profileImageUrl} 
                    alt="Profile" 
                    className="w-8 h-8 rounded-full object-cover"
                    data-testid="img-profile-avatar"
                  />
                )}
                <span className="text-sm font-semibold text-foreground" data-testid="text-username">
                  {(user as any).firstName || (user as any).email}
                </span>
              </div>
            )}
            
            <Button 
              onClick={() => window.location.href = '/api/logout'}
              variant="outline"
              size="sm"
              data-testid="button-logout"
            >
              Logout
            </Button>
          </div>
        </div>
      </div>
    </header>
  );
}
