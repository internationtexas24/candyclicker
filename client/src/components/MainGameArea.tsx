import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

interface GameState {
  gameSave: {
    candies: string;
    totalCandies: string;
    totalClicks: number;
    clickPower: number;
    candiesPerSecond: string;
    playtimeSeconds: number;
  };
  upgrades: Array<{
    type: string;
    purchased: boolean;
  }>;
}

interface MainGameAreaProps {
  gameState: GameState;
  onCandyClick: () => void;
  isClicking: boolean;
  className?: string;
}

interface ClickEffect {
  id: number;
  x: number;
  y: number;
  value: number;
}

export default function MainGameArea({ 
  gameState, 
  onCandyClick, 
  isClicking, 
  className 
}: MainGameAreaProps) {
  const [clickEffects, setClickEffects] = useState<ClickEffect[]>([]);
  const MAX_CLICK_EFFECTS = 8; // Limit concurrent animations
  const [clickAnimation, setClickAnimation] = useState(false);

  // Calculate actual click power including upgrades
  const getClickPower = () => {
    let power = parseInt(gameState.gameSave.clickPower.toString());
    
    // Apply all click power upgrades
    const purchasedUpgrades = gameState.upgrades.filter(u => u.purchased);
    for (const upgrade of purchasedUpgrades) {
      // Define upgrade effects to match server
      const upgradeEffects: Record<string, { effect: string; multiplier: number }> = {
        sugarRushFingers: { effect: 'clickPower', multiplier: 2 },
        goldenFinger: { effect: 'clickPower', multiplier: 1.2 },
        diamondTouch: { effect: 'clickPower', multiplier: 1.5 },
        rainbowClick: { effect: 'clickPower', multiplier: 3 },
        cosmicFinger: { effect: 'clickPower', multiplier: 1.3 },
        infiniteTouch: { effect: 'clickPower', multiplier: 4 },
        godlyClick: { effect: 'clickPower', multiplier: 1.4 },
        universalFinger: { effect: 'clickPower', multiplier: 5 },
        transcendentTouch: { effect: 'clickPower', multiplier: 1.5 },
        omnipotentClick: { effect: 'clickPower', multiplier: 10 },
        fingerOfPower: { effect: 'clickPower', multiplier: 1.25 },
        handOfGold: { effect: 'clickPower', multiplier: 1.35 },
        armOfStrength: { effect: 'clickPower', multiplier: 1.45 },
        bodyOfMight: { effect: 'clickPower', multiplier: 1.55 },
        spiritOfCandy: { effect: 'clickPower', multiplier: 1.65 },
        prestigeClick: { effect: 'clickPower', multiplier: 100 },
      };
      
      const upgradeConfig = upgradeEffects[upgrade.type];
      if (upgradeConfig && upgradeConfig.effect === 'clickPower') {
        power = Math.floor(power * upgradeConfig.multiplier);
      }
    }
    
    return power;
  };

  const formatPlaytime = (seconds: number) => {
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    if (hours > 0) {
      return `${hours}h ${minutes}m`;
    }
    return `${minutes}m`;
  };

  const formatNumber = (num: string | number) => {
    const n = typeof num === 'string' ? parseInt(num) : num;
    if (n >= 1e9) return (n / 1e9).toFixed(1) + 'B';
    if (n >= 1e6) return (n / 1e6).toFixed(1) + 'M';
    if (n >= 1e3) return (n / 1e3).toFixed(1) + 'K';
    return n.toLocaleString();
  };

  const handleCandyClick = (e: React.MouseEvent<HTMLButtonElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    
    // Create click effect (limit concurrent animations)
    const effectId = Date.now() + Math.random();
    setClickEffects(prev => {
      const newEffects = [...prev, { id: effectId, x, y, value: getClickPower() }];
      // Keep only the most recent effects to prevent visual chaos
      return newEffects.slice(-MAX_CLICK_EFFECTS);
    });

    // Trigger click animation
    setClickAnimation(true);
    setTimeout(() => setClickAnimation(false), 200);

    // Remove effect after animation
    setTimeout(() => {
      setClickEffects(prev => prev.filter(effect => effect.id !== effectId));
    }, 1000);

    onCandyClick();
  };

  return (
    <div className={cn("", className)}>
      <div className="bg-card/60 backdrop-blur-sm rounded-xl border border-border p-8 text-center">
        <div className="mb-6">
          <h2 className="text-2xl font-candy text-foreground mb-2">Click the Candy!</h2>
          <p className="text-muted-foreground">
            Each click gives you <span className="font-semibold text-primary">{getClickPower()}</span> candies
          </p>
        </div>

        {/* Main Candy Button */}
        <div className="relative mb-8">
          {/* Floating candy pieces animation */}
          <div className="absolute inset-0 pointer-events-none">
            <div className="absolute top-4 left-8 animate-float text-2xl">🍬</div>
            <div className="absolute top-12 right-6 animate-bounce text-2xl" style={{animationDelay: '0.5s'}}>🍭</div>
            <div className="absolute bottom-8 left-12 animate-float text-2xl" style={{animationDelay: '1s'}}>🍫</div>
            <div className="absolute bottom-4 right-16 animate-bounce text-2xl" style={{animationDelay: '1.5s'}}>🧁</div>
          </div>

          {/* Click effects */}
          {clickEffects.map(effect => (
            <div
              key={effect.id}
              className="absolute pointer-events-none text-2xl font-bold text-primary z-10 animate-float opacity-100 transition-all duration-1000 ease-out"
              style={{
                left: effect.x,
                top: effect.y,
                transform: 'translate(-50%, -50%)',
                animation: 'float 1s ease-out forwards, fadeOut 1s ease-out forwards',
              }}
            >
              +{effect.value}
            </div>
          ))}

          {/* Main clickable candy */}
          <Button
            onClick={handleCandyClick}
            className={cn(
              "relative w-64 h-64 mx-auto rounded-full bg-gradient-to-br from-primary via-secondary to-accent hover:from-primary/90 hover:via-secondary/90 hover:to-accent/90 transition-all duration-200 border-4 border-white/50 p-0 overflow-hidden",
              clickAnimation && "animate-pulse scale-110",
              "shadow-lg hover:shadow-xl active:scale-95"
            )}
            data-testid="button-main-candy"
          >
            {/* Candy emoji as main visual */}
            <div className="text-8xl">🍭</div>
            
            {/* Click effect overlay */}
            <div className="absolute inset-0 rounded-full bg-white/20 opacity-0 hover:opacity-100 transition-opacity duration-200 pointer-events-none"></div>
          </Button>

          {/* Click multiplier indicator */}
          <div className="mt-4">
            <div className="inline-flex items-center bg-accent/10 rounded-full px-4 py-2">
              <span className="text-accent mr-2">👆</span>
              <span className="text-sm font-semibold text-foreground">
                Click Power: <span className="text-accent">x{getClickPower()}</span>
              </span>
            </div>
          </div>
        </div>

        {/* Quick stats bar */}
        <div className="grid grid-cols-3 gap-4 mt-8">
          <div className="bg-primary/10 rounded-lg p-4">
            <div className="text-2xl font-mono font-bold text-primary" data-testid="text-total-clicks">
              {formatNumber(gameState.gameSave.totalClicks)}
            </div>
            <div className="text-sm text-muted-foreground">Total Clicks</div>
          </div>
          <div className="bg-secondary/10 rounded-lg p-4">
            <div className="text-2xl font-mono font-bold text-secondary" data-testid="text-total-candies">
              {formatNumber(gameState.gameSave.totalCandies)}
            </div>
            <div className="text-sm text-muted-foreground">Total Candies</div>
          </div>
          <div className="bg-accent/10 rounded-lg p-4">
            <div className="text-2xl font-mono font-bold text-accent" data-testid="text-playtime">
              {formatPlaytime(gameState.gameSave.playtimeSeconds)}
            </div>
            <div className="text-sm text-muted-foreground">Play Time</div>
          </div>
        </div>
      </div>
    </div>
  );
}
