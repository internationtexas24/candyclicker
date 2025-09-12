import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

export default function Landing() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-pink-50 via-orange-50 to-purple-50">
      {/* Header */}
      <header className="bg-white/80 backdrop-blur-sm border-b border-border">
        <div className="container mx-auto px-4 py-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-primary to-accent flex items-center justify-center">
                <span className="text-white text-lg">🍭</span>
              </div>
              <h1 className="text-2xl font-candy text-foreground">Candy Clicker</h1>
            </div>
            
            <Button 
              onClick={() => window.location.href = '/api/login'}
              className="bg-primary hover:bg-primary/90 text-primary-foreground"
              data-testid="button-login"
            >
              Login to Play
            </Button>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <main className="container mx-auto px-4 py-16">
        <div className="text-center max-w-4xl mx-auto">
          <div className="mb-8">
            <div className="text-8xl mb-6 animate-bounce">🍬</div>
            <h2 className="text-5xl font-candy text-foreground mb-4">
              Welcome to Candy Clicker!
            </h2>
            <p className="text-xl text-muted-foreground mb-8 max-w-2xl mx-auto">
              Build your candy empire! Click candies, buy upgrades, and become the ultimate candy tycoon. 
              Your progress is automatically saved when you sign in.
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-6 mb-12">
            <Card className="bg-primary/10 border-primary/20">
              <CardContent className="p-6 text-center">
                <div className="text-4xl mb-4">👆</div>
                <h3 className="text-xl font-semibold text-foreground mb-2">Click Candies</h3>
                <p className="text-muted-foreground">
                  Start by clicking the big candy to earn your first candies
                </p>
              </CardContent>
            </Card>

            <Card className="bg-secondary/10 border-secondary/20">
              <CardContent className="p-6 text-center">
                <div className="text-4xl mb-4">🏭</div>
                <h3 className="text-xl font-semibold text-foreground mb-2">Buy Buildings</h3>
                <p className="text-muted-foreground">
                  Purchase candy makers, machines, and factories for passive income
                </p>
              </CardContent>
            </Card>

            <Card className="bg-accent/10 border-accent/20">
              <CardContent className="p-6 text-center">
                <div className="text-4xl mb-4">🏆</div>
                <h3 className="text-xl font-semibold text-foreground mb-2">Unlock Achievements</h3>
                <p className="text-muted-foreground">
                  Complete challenges and unlock special rewards as you progress
                </p>
              </CardContent>
            </Card>
          </div>

          <div className="space-y-4">
            <Button 
              size="lg"
              onClick={() => window.location.href = '/api/login'}
              className="bg-primary hover:bg-primary/90 text-primary-foreground px-8 py-4 text-lg font-semibold"
              data-testid="button-start-playing"
            >
              🍭 Start Playing Now!
            </Button>
            <p className="text-sm text-muted-foreground">
              Sign in to save your progress and compete with friends
            </p>
          </div>
        </div>
      </main>

      {/* Features Section */}
      <section className="bg-white/50 py-16">
        <div className="container mx-auto px-4">
          <h3 className="text-3xl font-candy text-center text-foreground mb-12">
            Sweet Features
          </h3>
          
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
            <div className="text-center">
              <div className="text-3xl mb-4">👵</div>
              <h4 className="font-semibold text-foreground mb-2">Candy Makers</h4>
              <p className="text-sm text-muted-foreground">
                Hire sweet grandmas to make candies for you
              </p>
            </div>
            
            <div className="text-center">
              <div className="text-3xl mb-4">⚙️</div>
              <h4 className="font-semibold text-foreground mb-2">Upgrades</h4>
              <p className="text-sm text-muted-foreground">
                Boost your clicking power and production efficiency
              </p>
            </div>
            
            <div className="text-center">
              <div className="text-3xl mb-4">💾</div>
              <h4 className="font-semibold text-foreground mb-2">Auto-Save</h4>
              <p className="text-sm text-muted-foreground">
                Your progress is automatically saved to the cloud
              </p>
            </div>
            
            <div className="text-center">
              <div className="text-3xl mb-4">📱</div>
              <h4 className="font-semibold text-foreground mb-2">Mobile Ready</h4>
              <p className="text-sm text-muted-foreground">
                Play on any device, anywhere, anytime
              </p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
