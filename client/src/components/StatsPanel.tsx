import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { cn } from '@/lib/utils';

interface GameState {
  gameSave: {
    id: string;
    candies: string;
    totalCandies: string;
    totalClicks: number;
    clickPower: number;
    candiesPerSecond: string;
    playtimeSeconds: number;
  };
  buildings: Array<{
    id: string;
    type: string;
    count: number;
    level: number;
  }>;
  upgrades: Array<{
    id: string;
    type: string;
    purchased: boolean;
  }>;
  achievements: Array<{
    id: string;
    type: string;
    unlockedAt: string;
  }>;
}

// Achievement descriptions
const ACHIEVEMENT_DESCRIPTIONS = {
  sweetStart: 'Earn your first 100 candies - Welcome to the sweet life!',
  clickMaster: 'Click 1,000 times - Your fingers are getting stronger!',
  candyMaker: 'Build 10 Candy Makers - Starting your candy empire!',
  industrialist: 'Build 5 Candy Machines - Automation is the future!',
  tycoon: 'Earn 1,000,000 candies - You are a true candy tycoon!',
};

// Building configuration for production display
const BUILDING_CONFIG = {
  candyJars: { name: 'Candy Jars', baseProduction: 0.1, emoji: '🫙' },
  candyBowls: { name: 'Candy Bowls', baseProduction: 0.2, emoji: '🥣' },
  candyBoxes: { name: 'Candy Boxes', baseProduction: 0.3, emoji: '📦' },
  candyMakers: { name: 'Candy Makers', baseProduction: 0.5, emoji: '👵' },
  candyStands: { name: 'Candy Stands', baseProduction: 1, emoji: '🏪' },
  candyShops: { name: 'Candy Shops', baseProduction: 2, emoji: '🛍️' },
  candyMachines: { name: 'Candy Machines', baseProduction: 4, emoji: '⚙️' },
  candyKitchens: { name: 'Candy Kitchens', baseProduction: 8, emoji: '🍳' },
  candyWarehouses: { name: 'Candy Warehouses', baseProduction: 15, emoji: '🏬' },
  candyFactories: { name: 'Candy Factories', baseProduction: 20, emoji: '🏭' },
  candyPlants: { name: 'Candy Plants', baseProduction: 35, emoji: '🏭' },
  candyRefineries: { name: 'Candy Refineries', baseProduction: 60, emoji: '🔬' },
  candyLabs: { name: 'Candy Labs', baseProduction: 100, emoji: '🔬' },
  candyResearch: { name: 'Candy Research Centers', baseProduction: 175, emoji: '🧪' },
  candyUniversities: { name: 'Candy Universities', baseProduction: 300, emoji: '🏛️' },
  candyMegaCorps: { name: 'Candy MegaCorps', baseProduction: 500, emoji: '🏢' },
  candyEmpires: { name: 'Candy Empires', baseProduction: 1000, emoji: '🌍' },
  candyGalaxies: { name: 'Candy Galaxies', baseProduction: 2500, emoji: '🌌' },
  candyUniverses: { name: 'Candy Universes', baseProduction: 10000, emoji: '✨' },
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

          {/* Production Section */}
          <div className="space-y-3">
            <h3 className="font-semibold text-foreground flex items-center">
              <span className="mr-2">🏭</span>
              Production
            </h3>
            <div className="text-center mb-4">
              <div className="text-2xl font-bold text-primary">
                {formatNumber(parseFloat(gameState.gameSave.candiesPerSecond || '0'))}
              </div>
              <div className="text-sm text-muted-foreground">candies per second</div>
            </div>

            {/* Building Production Breakdown */}
            <div className="space-y-2">
              {gameState.buildings
                .filter(building => building.count > 0)
                .sort((a, b) => (BUILDING_CONFIG[b.type as keyof typeof BUILDING_CONFIG]?.baseProduction || 0) * b.count -
                               (BUILDING_CONFIG[a.type as keyof typeof BUILDING_CONFIG]?.baseProduction || 0) * a.count)
                .map(building => {
                  const config = BUILDING_CONFIG[building.type as keyof typeof BUILDING_CONFIG];
                  if (!config) return null;

                  const totalProduction = config.baseProduction * building.count;

                  return (
                    <div key={building.id} className="flex items-center justify-between bg-white/50 rounded-lg p-2">
                      <div className="flex items-center space-x-2">
                        <span className="text-lg">{config.emoji}</span>
                        <div>
                          <div className="text-sm font-medium text-foreground">{config.name}</div>
                          <div className="text-xs text-muted-foreground">x{building.count}</div>
                        </div>
                      </div>
                      <div className="text-right">
                        <div className="text-sm font-semibold text-primary">
                          {formatNumber(totalProduction)}/s
                        </div>
                        <div className="text-xs text-muted-foreground">
                          {formatNumber(config.baseProduction)} each
                        </div>
                      </div>
                    </div>
                  );
                })
              }

              {gameState.buildings.filter(b => b.count > 0).length === 0 && (
                <div className="text-center text-muted-foreground text-sm py-4">
                  No production buildings yet
                </div>
              )}
            </div>
          </div>

          {/* Achievements Section */}
          <div className="space-y-3">
            <h3 className="font-semibold text-foreground flex items-center">
              <span className="mr-2">🏆</span>
              Achievements ({gameState.achievements.length})
            </h3>
            <div className="grid grid-cols-3 gap-2">
              {gameState.achievements.map(achievement => (
                <div
                  key={achievement.id}
                  className="aspect-square bg-gradient-to-br from-yellow-100 to-orange-100 rounded-lg flex items-center justify-center border border-yellow-200 relative group cursor-pointer"
                  title={ACHIEVEMENT_DESCRIPTIONS[achievement.type as keyof typeof ACHIEVEMENT_DESCRIPTIONS] || 'Achievement unlocked!'}
                >
                  <span className="text-2xl">🏆</span>

                  {/* Tooltip */}
                  <div className="absolute bottom-full left-1/2 transform -translate-x-1/2 mb-2 px-3 py-2 bg-gray-900 text-white text-xs rounded-lg opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none whitespace-nowrap z-50">
                    {ACHIEVEMENT_DESCRIPTIONS[achievement.type as keyof typeof ACHIEVEMENT_DESCRIPTIONS] || 'Achievement unlocked!'}
                    <div className="absolute top-full left-1/2 transform -translate-x-1/2 border-4 border-transparent border-t-gray-900"></div>
                  </div>
                </div>
              ))}

              {/* Empty slots */}
              {Array.from({ length: Math.max(0, 9 - gameState.achievements.length) }).map((_, index) => (
                <div
                  key={`empty-${index}`}
                  className="aspect-square bg-gray-100 rounded-lg border-2 border-dashed border-gray-300 flex items-center justify-center group cursor-pointer"
                  title="Achievement locked - Keep playing to unlock!"
                >
                  <span className="text-2xl text-gray-400">🔒</span>

                  {/* Tooltip for locked achievements */}
                  <div className="absolute bottom-full left-1/2 transform -translate-x-1/2 mb-2 px-3 py-2 bg-gray-900 text-white text-xs rounded-lg opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none whitespace-nowrap z-50">
                    Achievement locked - Keep playing to unlock!
                    <div className="absolute top-full left-1/2 transform -translate-x-1/2 border-4 border-transparent border-t-gray-900"></div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}