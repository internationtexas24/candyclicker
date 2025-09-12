import { cn } from '@/lib/utils';

interface GameState {
  gameSave: {
    candies: string;
    candiesPerSecond: string;
  };
  buildings: Array<{
    type: string;
    count: number;
  }>;
  achievements: Array<{
    type: string;
  }>;
}

interface StatsPanelProps {
  gameState: GameState;
  className?: string;
}

const BUILDING_CONFIG = {
  candyMakers: { name: 'Candy Makers', baseProduction: 0.5 },
  candyMachines: { name: 'Candy Machines', baseProduction: 4 },
  candyFactories: { name: 'Candy Factories', baseProduction: 20 },
  candyLabs: { name: 'Candy Labs', baseProduction: 100 },
};

const ACHIEVEMENT_CONFIG = {
  sweetStart: { name: 'Sweet Start', icon: '🍭' },
  clickMaster: { name: 'Click Master', icon: '🏆' },
  candyMaker: { name: 'Candy Maker', icon: '👵' },
  industrialist: { name: 'Industrialist', icon: '🏭' },
  tycoon: { name: 'Candy Tycoon', icon: '💰' },
};

export default function StatsPanel({ gameState, className }: StatsPanelProps) {
  const formatNumber = (num: string | number) => {
    const n = typeof num === 'string' ? parseFloat(num) : num;
    if (n >= 1e9) return (n / 1e9).toFixed(1) + 'B';
    if (n >= 1e6) return (n / 1e6).toFixed(1) + 'M';
    if (n >= 1e3) return (n / 1e3).toFixed(1) + 'K';
    return n.toLocaleString();
  };

  const getBuildingProduction = (building: { type: string; count: number }) => {
    const config = BUILDING_CONFIG[building.type as keyof typeof BUILDING_CONFIG];
    if (!config) return 0;
    return config.baseProduction * building.count;
  };

  return (
    <div className={cn("", className)}>
      <div className="bg-card/80 backdrop-blur-sm rounded-xl border border-border p-6 sticky top-24">
        <h2 className="text-xl font-candy text-foreground mb-4">Sweet Stats</h2>
        
        <div className="space-y-4">
          <div className="text-center">
            <div className="text-3xl font-mono font-bold text-primary" data-testid="text-candy-count">
              {formatNumber(gameState.gameSave.candies)}
            </div>
            <div className="text-sm text-muted-foreground">candies</div>
          </div>
          
          <div className="text-center">
            <div className="text-lg font-mono font-semibold text-secondary" data-testid="text-candies-per-second">
              {formatNumber(gameState.gameSave.candiesPerSecond)}
            </div>
            <div className="text-sm text-muted-foreground">per second</div>
          </div>

          <div className="pt-4 border-t border-border">
            <h3 className="font-semibold text-foreground mb-3">Production</h3>
            <div className="space-y-2">
              {gameState.buildings.length === 0 ? (
                <div className="text-sm text-muted-foreground text-center py-2">
                  No buildings yet
                </div>
              ) : (
                gameState.buildings.map((building) => {
                  const config = BUILDING_CONFIG[building.type as keyof typeof BUILDING_CONFIG];
                  const production = getBuildingProduction(building);
                  
                  return (
                    <div key={building.type} className="flex justify-between text-sm">
                      <span className="text-muted-foreground">
                        {config?.name || building.type} ({building.count})
                      </span>
                      <span className="font-mono text-foreground" data-testid={`text-${building.type}-production`}>
                        {production.toFixed(1)}/sec
                      </span>
                    </div>
                  );
                })
              )}
            </div>
          </div>

          <div className="pt-4 border-t border-border">
            <h3 className="font-semibold text-foreground mb-3">Achievements</h3>
            <div className="grid grid-cols-3 gap-2">
              {Object.entries(ACHIEVEMENT_CONFIG).slice(0, 6).map(([key, config]) => {
                const isUnlocked = gameState.achievements.some(a => a.type === key);
                
                return (
                  <div 
                    key={key}
                    className={cn(
                      "rounded-lg p-2 text-center transition-all",
                      isUnlocked 
                        ? "bg-accent/10 text-accent" 
                        : "bg-muted/50 opacity-50 text-muted-foreground"
                    )}
                    data-testid={`achievement-${key}`}
                  >
                    <div className="text-sm mb-1">{config.icon}</div>
                    <div className="text-xs">{config.name}</div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
