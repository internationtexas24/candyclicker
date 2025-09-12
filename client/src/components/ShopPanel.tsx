import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

interface GameState {
  gameSave: {
    candies: string;
  };
  buildings: Array<{
    type: string;
    count: number;
  }>;
  upgrades: Array<{
    type: string;
    purchased: boolean;
  }>;
}

interface ShopPanelProps {
  gameState: GameState;
  onPurchaseBuilding: (type: string) => void;
  onPurchaseUpgrade: (type: string) => void;
  isPurchasing: boolean;
  className?: string;
}

const BUILDING_CONFIG = {
  // Early Game (Super Cheap - Progression Starters)
  candyJars: {
    name: 'Candy Jars',
    description: 'Simple glass jars that slowly collect candies',
    baseCost: 15,
    baseProduction: 0.1,
    icon: '🫙',
    emoji: '🫙'
  },
  candyBowls: {
    name: 'Candy Bowls',
    description: 'Small bowls that gather sweet treats',
    baseCost: 50,
    baseProduction: 0.2,
    icon: '🥣',
    emoji: '🥣'
  },
  candyBoxes: {
    name: 'Candy Boxes',
    description: 'Organized storage for candy collection',
    baseCost: 100,
    baseProduction: 0.3,
    icon: '📦',
    emoji: '📦'
  },
  
  // Original Buildings (Early-Mid Game)
  candyMakers: { 
    name: 'Candy Makers', 
    description: 'Each one makes 0.5 candies per second',
    baseCost: 150, 
    baseProduction: 0.5,
    icon: '👵',
    emoji: '👵'
  },
  candyStands: {
    name: 'Candy Stands',
    description: 'Street vendors selling fresh candy',
    baseCost: 300,
    baseProduction: 1,
    icon: '🏪',
    emoji: '🏪'
  },
  candyShops: {
    name: 'Candy Shops',
    description: 'Specialized candy retail stores',
    baseCost: 600,
    baseProduction: 2,
    icon: '🛍️',
    emoji: '🛍️'
  },
  
  // Mid Game Buildings
  candyMachines: { 
    name: 'Candy Machines', 
    description: 'Automated candy production: 4 candies per second',
    baseCost: 1200, 
    baseProduction: 4,
    icon: '⚙️',
    emoji: '🏭'
  },
  candyKitchens: {
    name: 'Candy Kitchens',
    description: 'Professional candy cooking facilities',
    baseCost: 2500,
    baseProduction: 8,
    icon: '🍳',
    emoji: '🍳'
  },
  candyWarehouses: {
    name: 'Candy Warehouses',
    description: 'Large storage and distribution centers',
    baseCost: 4500,
    baseProduction: 15,
    icon: '🏬',
    emoji: '🏬'
  },
  
  // Original Late-Mid Game
  candyFactories: { 
    name: 'Candy Factories', 
    description: 'Mass production facility: 20 candies per second',
    baseCost: 8500, 
    baseProduction: 20,
    icon: '🏭',
    emoji: '🏭'
  },
  candyPlants: {
    name: 'Candy Plants',
    description: 'Industrial candy manufacturing plants',
    baseCost: 15000,
    baseProduction: 35,
    icon: '🏭',
    emoji: '🏭'
  },
  candyRefineries: {
    name: 'Candy Refineries',
    description: 'High-tech sugar refinement facilities',
    baseCost: 25000,
    baseProduction: 60,
    icon: '🔬',
    emoji: '🔬'
  },
  
  // Original High-End
  candyLabs: { 
    name: 'Candy Labs', 
    description: 'Advanced candy research: 100 candies per second',
    baseCost: 50000, 
    baseProduction: 100,
    icon: '🔬',
    emoji: '🔬'
  },
  
  // Ultra High-End (Late Game)
  candyResearch: {
    name: 'Candy Research Centers',
    description: 'Cutting-edge candy innovation hubs',
    baseCost: 100000,
    baseProduction: 175,
    icon: '🧪',
    emoji: '🧪'
  },
  candyUniversities: {
    name: 'Candy Universities',
    description: 'Educational institutions for candy science',
    baseCost: 200000,
    baseProduction: 300,
    icon: '🏛️',
    emoji: '🏛️'
  },
  candyMegaCorps: {
    name: 'Candy MegaCorps',
    description: 'Global candy conglomerate headquarters',
    baseCost: 500000,
    baseProduction: 500,
    icon: '🏢',
    emoji: '🏢'
  },
  
  // End Game (Ultra Expensive)
  candyEmpires: {
    name: 'Candy Empires',
    description: 'Vast candy empires spanning continents',
    baseCost: 1000000,
    baseProduction: 1000,
    icon: '🌍',
    emoji: '🌍'
  },
  candyGalaxies: {
    name: 'Candy Galaxies',
    description: 'Intergalactic candy production networks',
    baseCost: 5000000,
    baseProduction: 2500,
    icon: '🌌',
    emoji: '🌌'
  },
  candyUniverses: {
    name: 'Candy Universes',
    description: 'Infinite candy production across all realities',
    baseCost: 10000000,
    baseProduction: 10000,
    icon: '✨',
    emoji: '✨'
  },
};

const UPGRADE_CONFIG = {
  sugarRushFingers: { 
    name: 'Sugar Rush Fingers', 
    description: 'Double your clicking power!',
    cost: 500,
    icon: '👆'
  },
  happyCandyMakers: { 
    name: 'Happy Candy Makers', 
    description: 'Candy makers are 50% more efficient',
    cost: 2500,
    icon: '👵'
  },
  turboMachines: { 
    name: 'Turbo Machines', 
    description: 'Candy machines are 50% more efficient',
    cost: 15000,
    icon: '⚡'
  },
  efficientFactories: { 
    name: 'Efficient Factories', 
    description: 'Candy factories are 50% more efficient',
    cost: 100000,
    icon: '🔧'
  },
};

export default function ShopPanel({ 
  gameState, 
  onPurchaseBuilding, 
  onPurchaseUpgrade, 
  isPurchasing, 
  className 
}: ShopPanelProps) {
  const currentCandies = parseInt(gameState.gameSave.candies);

  const formatNumber = (num: number) => {
    if (num >= 1e9) return (num / 1e9).toFixed(1) + 'B';
    if (num >= 1e6) return (num / 1e6).toFixed(1) + 'M';
    if (num >= 1e3) return (num / 1e3).toFixed(1) + 'K';
    return num.toLocaleString();
  };

  const calculateBuildingCost = (baseCost: number, count: number) => {
    return Math.floor(baseCost * Math.pow(1.15, count));
  };

  const getBuildingCount = (type: string) => {
    return gameState.buildings.find(b => b.type === type)?.count || 0;
  };

  const isUpgradePurchased = (type: string) => {
    return gameState.upgrades.find(u => u.type === type)?.purchased || false;
  };

  return (
    <div className={cn("", className)}>
      <div className="bg-card/80 backdrop-blur-sm rounded-xl border border-border sticky top-24 max-h-[calc(100vh-7rem)] overflow-hidden">
        <div className="p-6 border-b border-border">
          <h2 className="text-xl font-candy text-foreground">Candy Shop</h2>
          <p className="text-sm text-muted-foreground mt-1">Upgrade your candy empire!</p>
        </div>
        
        <div className="overflow-y-auto max-h-[calc(100vh-12rem)]">
          <div className="p-6 space-y-4">
            {/* Buildings Section */}
            <div>
              <h3 className="font-semibold text-foreground mb-3 flex items-center">
                <span className="mr-2">🏢</span>
                Buildings
              </h3>
              
              {Object.entries(BUILDING_CONFIG).map(([type, config]) => {
                const count = getBuildingCount(type);
                const cost = calculateBuildingCost(config.baseCost, count);
                const canAfford = currentCandies >= cost;

                return (
                  <div 
                    key={type}
                    className="bg-white/60 rounded-lg border border-border p-4 mb-3 hover:bg-white/80 transition-colors"
                  >
                    <div className="flex items-center space-x-3">
                      <div className="text-3xl">{config.emoji}</div>
                      <div className="flex-1">
                        <div className="flex items-center justify-between">
                          <h4 className="font-semibold text-foreground">{config.name}</h4>
                          <div className="bg-primary/10 rounded-full px-2 py-1">
                            <span className="text-xs font-mono text-primary" data-testid={`text-${type}-count`}>
                              {count}
                            </span>
                          </div>
                        </div>
                        <div className="text-sm text-muted-foreground">{config.description}</div>
                        <div className="flex items-center justify-between mt-2">
                          <span className="font-mono text-sm font-semibold text-secondary" data-testid={`text-${type}-cost`}>
                            {formatNumber(cost)} candies
                          </span>
                          <Button
                            onClick={() => onPurchaseBuilding(type)}
                            disabled={!canAfford || isPurchasing}
                            size="sm"
                            className={cn(
                              "text-xs transition-colors",
                              canAfford 
                                ? "bg-primary hover:bg-primary/90 text-white" 
                                : "bg-muted text-muted-foreground cursor-not-allowed"
                            )}
                            data-testid={`button-buy-${type}`}
                          >
                            Buy
                          </Button>
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Upgrades Section */}
            <div className="border-t border-border pt-4">
              <h3 className="font-semibold text-foreground mb-3 flex items-center">
                <span className="mr-2">⬆️</span>
                Upgrades
              </h3>
              
              {Object.entries(UPGRADE_CONFIG).map(([type, config]) => {
                const isPurchased = isUpgradePurchased(type);
                const canAfford = currentCandies >= config.cost && !isPurchased;

                return (
                  <div 
                    key={type}
                    className={cn(
                      "rounded-lg border p-4 mb-3 transition-colors",
                      isPurchased 
                        ? "bg-green-50 border-green-200 opacity-75" 
                        : "bg-gradient-to-r from-primary/10 to-accent/10 border-primary/20 hover:from-primary/20 hover:to-accent/20"
                    )}
                  >
                    <div className="flex items-center space-x-3">
                      <div className={cn(
                        "w-10 h-10 rounded-lg flex items-center justify-center text-lg",
                        isPurchased ? "bg-green-200" : "bg-primary/20"
                      )}>
                        {isPurchased ? '✅' : config.icon}
                      </div>
                      <div className="flex-1">
                        <h4 className="font-semibold text-foreground">{config.name}</h4>
                        <div className="text-sm text-muted-foreground">{config.description}</div>
                        <div className="flex items-center justify-between mt-2">
                          <span className={cn(
                            "font-mono text-sm font-semibold",
                            isPurchased ? "text-green-600" : "text-primary"
                          )} data-testid={`text-${type}-cost`}>
                            {isPurchased ? 'PURCHASED' : `${formatNumber(config.cost)} candies`}
                          </span>
                          <Button
                            onClick={() => onPurchaseUpgrade(type)}
                            disabled={!canAfford || isPurchasing}
                            size="sm"
                            className={cn(
                              "text-xs transition-colors",
                              isPurchased 
                                ? "bg-green-500 text-white cursor-default" 
                                : canAfford 
                                  ? "bg-primary hover:bg-primary/90 text-white" 
                                  : "bg-muted text-muted-foreground cursor-not-allowed"
                            )}
                            data-testid={`button-buy-${type}`}
                          >
                            {isPurchased ? 'Owned' : 'Upgrade'}
                          </Button>
                        </div>
                      </div>
                    </div>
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
