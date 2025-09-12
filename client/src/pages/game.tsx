import { useEffect, useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useAuth } from '@/hooks/useAuth';
import { useToast } from '@/hooks/use-toast';
import { isUnauthorizedError } from '@/lib/authUtils';
import { apiRequest } from '@/lib/queryClient';
import GameHeader from '@/components/GameHeader';
import MainGameArea from '@/components/MainGameArea';
import StatsPanel from '@/components/StatsPanel';
import ShopPanel from '@/components/ShopPanel';
import AchievementNotification from '@/components/AchievementNotification';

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

export default function Game() {
  const { isAuthenticated, isLoading } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [newAchievements, setNewAchievements] = useState<string[]>([]);
  const [lastUpdate, setLastUpdate] = useState<number>(Date.now());

  // Redirect if not authenticated
  useEffect(() => {
    if (!isLoading && !isAuthenticated) {
      toast({
        title: "Unauthorized",
        description: "You are logged out. Logging in again...",
        variant: "destructive",
      });
      setTimeout(() => {
        window.location.href = "/api/login";
      }, 500);
    }
  }, [isAuthenticated, isLoading, toast]);

  // Fetch game state
  const { data: gameState, isLoading: gameLoading } = useQuery<GameState>({
    queryKey: ['/api/game/save'],
    enabled: isAuthenticated,
    refetchInterval: 30000, // Refetch every 30 seconds
  });

  // Process passive income on focus
  useEffect(() => {
    if (!gameState) return;

    const handleVisibilityChange = () => {
      if (!document.hidden && gameState) {
        const now = Date.now();
        const secondsElapsed = Math.floor((now - lastUpdate) / 1000);
        
        if (secondsElapsed >= 5) { // Only process if away for 5+ seconds
          processPassiveIncome.mutate({ secondsElapsed });
        }
        setLastUpdate(now);
      }
    };

    document.addEventListener('visibilitychange', handleVisibilityChange);
    window.addEventListener('focus', handleVisibilityChange);

    return () => {
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      window.removeEventListener('focus', handleVisibilityChange);
    };
  }, [gameState, lastUpdate]);

  // Click candy mutation
  const clickCandy = useMutation({
    mutationFn: async (clicks: number = 1) => {
      const response = await apiRequest('POST', '/api/game/click', { clicks });
      return response.json();
    },
    onSuccess: (data) => {
      queryClient.setQueryData(['/api/game/save'], (oldData: GameState | undefined) => {
        if (!oldData) return oldData;
        return {
          ...oldData,
          gameSave: data.gameSave,
        };
      });

      if (data.newAchievements?.length > 0) {
        setNewAchievements(prev => [...prev, ...data.newAchievements]);
      }
    },
    onError: (error) => {
      if (isUnauthorizedError(error)) {
        toast({
          title: "Unauthorized",
          description: "You are logged out. Logging in again...",
          variant: "destructive",
        });
        setTimeout(() => {
          window.location.href = "/api/login";
        }, 500);
      } else {
        toast({
          title: "Error",
          description: "Failed to process click",
          variant: "destructive",
        });
      }
    },
  });

  // Purchase building mutation
  const purchaseBuilding = useMutation({
    mutationFn: async (buildingType: string) => {
      const response = await apiRequest('POST', '/api/game/building/purchase', { buildingType });
      return response.json();
    },
    onSuccess: (data) => {
      queryClient.setQueryData(['/api/game/save'], (oldData: GameState | undefined) => {
        if (!oldData) return oldData;
        return {
          ...oldData,
          gameSave: data.gameSave,
          buildings: data.buildings,
        };
      });

      toast({
        title: "Building Purchased!",
        description: `Cost: ${data.cost} candies`,
      });
    },
    onError: (error) => {
      if (isUnauthorizedError(error)) {
        toast({
          title: "Unauthorized",
          description: "You are logged out. Logging in again...",
          variant: "destructive",
        });
        setTimeout(() => {
          window.location.href = "/api/login";
        }, 500);
      } else {
        toast({
          title: "Purchase Failed",
          description: error.message || "Not enough candies",
          variant: "destructive",
        });
      }
    },
  });

  // Purchase upgrade mutation
  const purchaseUpgrade = useMutation({
    mutationFn: async (upgradeType: string) => {
      const response = await apiRequest('POST', '/api/game/upgrade/purchase', { upgradeType });
      return response.json();
    },
    onSuccess: (data) => {
      queryClient.setQueryData(['/api/game/save'], (oldData: GameState | undefined) => {
        if (!oldData) return oldData;
        return {
          ...oldData,
          gameSave: data.gameSave,
          upgrades: data.upgrades,
        };
      });

      toast({
        title: "Upgrade Purchased!",
        description: `Cost: ${data.cost} candies`,
      });
    },
    onError: (error) => {
      if (isUnauthorizedError(error)) {
        toast({
          title: "Unauthorized",
          description: "You are logged out. Logging in again...",
          variant: "destructive",
        });
        setTimeout(() => {
          window.location.href = "/api/login";
        }, 500);
      } else {
        toast({
          title: "Purchase Failed",
          description: error.message || "Not enough candies or already purchased",
          variant: "destructive",
        });
      }
    },
  });

  // Process passive income mutation
  const processPassiveIncome = useMutation({
    mutationFn: async ({ secondsElapsed }: { secondsElapsed: number }) => {
      const response = await apiRequest('POST', '/api/game/passive-income', { secondsElapsed });
      return response.json();
    },
    onSuccess: (data) => {
      if (data.passiveIncome > 0) {
        queryClient.setQueryData(['/api/game/save'], (oldData: GameState | undefined) => {
          if (!oldData) return oldData;
          return {
            ...oldData,
            gameSave: data.gameSave,
          };
        });

        toast({
          title: "Welcome Back!",
          description: `You earned ${data.passiveIncome} candies while away!`,
        });
      }
    },
  });

  if (isLoading || gameLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-pink-50 via-orange-50 to-purple-50 flex items-center justify-center">
        <div className="text-center">
          <div className="text-6xl animate-bounce mb-4">🍭</div>
          <div className="text-xl font-candy text-foreground">Loading your candy empire...</div>
        </div>
      </div>
    );
  }

  if (!gameState) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-pink-50 via-orange-50 to-purple-50 flex items-center justify-center">
        <div className="text-center">
          <div className="text-6xl mb-4">❌</div>
          <div className="text-xl font-candy text-foreground">Failed to load game data</div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-pink-50 via-orange-50 to-purple-50">
      <GameHeader />
      
      <main className="container mx-auto px-4 py-6">
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6 max-w-7xl mx-auto">
          <StatsPanel 
            gameState={gameState} 
            className="lg:col-span-1 order-2 lg:order-1"
          />
          
          <MainGameArea 
            gameState={gameState}
            onCandyClick={() => clickCandy.mutate(1)}
            isClicking={clickCandy.isPending}
            className="lg:col-span-2 order-1 lg:order-2"
          />
          
          <ShopPanel 
            gameState={gameState}
            onPurchaseBuilding={(type) => purchaseBuilding.mutate(type)}
            onPurchaseUpgrade={(type) => purchaseUpgrade.mutate(type)}
            isPurchasing={purchaseBuilding.isPending || purchaseUpgrade.isPending}
            className="lg:col-span-1 order-3"
          />
        </div>
      </main>

      <AchievementNotification 
        achievements={newAchievements}
        onClose={(achievement) => setNewAchievements(prev => prev.filter(a => a !== achievement))}
      />
    </div>
  );
}
