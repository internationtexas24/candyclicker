import { useEffect, useState, useRef } from 'react';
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
  
  // Click batching state
  const [pendingClicks, setPendingClicks] = useState<number>(0);
  const [batchTimeout, setBatchTimeout] = useState<NodeJS.Timeout | null>(null);
  const [maxBatchTimeout, setMaxBatchTimeout] = useState<NodeJS.Timeout | null>(null);
  const [firstClickTime, setFirstClickTime] = useState<number | null>(null);
  
  // Local optimistic state for real-time updates
  const [localCandies, setLocalCandies] = useState<number>(0);
  const [lastCpsUpdate, setLastCpsUpdate] = useState<number>(Date.now());
  
  // CPS synchronization state - using ref to avoid dependency issues
  const accruedCandiesRef = useRef<number>(0);
  const [lastCpsSync, setLastCpsSync] = useState<number>(Date.now());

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

  // Sync local candies with server state
  useEffect(() => {
    if (gameState?.gameSave.candies) {
      setLocalCandies(parseInt(gameState.gameSave.candies.toString()));
    }
  }, [gameState?.gameSave.candies]);

  // Real-time CPS updates every second
  useEffect(() => {
    if (!gameState) return;
    
    const interval = setInterval(() => {
      const candiesPerSecond = parseFloat(gameState.gameSave.candiesPerSecond?.toString() || '0');
      if (candiesPerSecond > 0) {
        setLocalCandies(prev => prev + candiesPerSecond);
        accruedCandiesRef.current += candiesPerSecond;
        setLastCpsUpdate(Date.now());
      }
    }, 1000);
    
    return () => clearInterval(interval);
  }, [gameState?.gameSave.candiesPerSecond]);

  // Sync accrued CPS with server every 3 seconds - fixed dependency issue
  useEffect(() => {
    if (!gameState) return;
    
    const syncInterval = setInterval(() => {
      if (accruedCandiesRef.current >= 0.01) { // Only sync if we have minimal accrual
        processActiveTick.mutate({ candiesAccrued: accruedCandiesRef.current });
      }
    }, 3000); // Sync every 3 seconds
    
    return () => clearInterval(syncInterval);
  }, [gameState]); // Removed accruedCandies from dependencies to fix broken interval

  // Periodic full refresh every 30 seconds as backup
  useEffect(() => {
    if (!gameState) return;
    
    const refreshInterval = setInterval(() => {
      queryClient.invalidateQueries({ queryKey: ['/api/game/save'] });
    }, 30000); // Full refresh every 30 seconds
    
    return () => clearInterval(refreshInterval);
  }, [gameState, queryClient]);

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

  // Batch click processing
  const processBatchedClicks = () => {
    if (pendingClicks > 0) {
      clickCandy.mutate(pendingClicks);
      setPendingClicks(0);
    }
    if (batchTimeout) {
      clearTimeout(batchTimeout);
      setBatchTimeout(null);
    }
    if (maxBatchTimeout) {
      clearTimeout(maxBatchTimeout);
      setMaxBatchTimeout(null);
    }
    setFirstClickTime(null);
  };

  // Handle individual click with batching
  const handleClick = () => {
    // Immediately update local state for instant feedback
    const clickPower = getClickPower();
    setLocalCandies(prev => prev + clickPower);
    
    // Add to pending batch
    setPendingClicks(prev => prev + 1);
    
    // Set first click time if this is the start of a new batch
    if (firstClickTime === null) {
      const now = Date.now();
      setFirstClickTime(now);
      
      // Set maximum batch timeout (1 second max regardless of continuous clicking)
      const maxTimeout = setTimeout(() => {
        processBatchedClicks();
      }, 1000);
      setMaxBatchTimeout(maxTimeout);
    }
    
    // Clear existing timeout and set new one
    if (batchTimeout) {
      clearTimeout(batchTimeout);
    }
    
    // Process batch after 100ms of no clicks (or when max timeout fires)
    const timeout = setTimeout(() => {
      processBatchedClicks();
    }, 100);
    
    setBatchTimeout(timeout);
  };

  // Calculate click power including upgrades
  const getClickPower = () => {
    if (!gameState) return 1;
    let power = parseInt(gameState.gameSave.clickPower.toString());
    
    // Apply all click power upgrades
    const purchasedUpgrades = gameState.upgrades.filter(u => u.purchased);
    for (const upgrade of purchasedUpgrades) {
      // Define upgrade effects client-side to match server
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

  // Click candy mutation
  const clickCandy = useMutation({
    mutationFn: async (clicks: number = 1) => {
      const response = await apiRequest('POST', '/api/game/click', { clicks });
      
      // Handle 429 rate limit errors
      if (response.status === 429) {
        const errorData = await response.json();
        const error: any = new Error(errorData.message || 'Rate limit exceeded');
        error.status = 429;
        error.data = errorData;
        throw error;
      }
      
      return response.json();
    },
    onSuccess: (data) => {
      // Update server state
      queryClient.setQueryData(['/api/game/save'], (oldData: GameState | undefined) => {
        if (!oldData) return oldData;
        return {
          ...oldData,
          gameSave: data.gameSave,
        };
      });

      // Sync local candies with server response
      setLocalCandies(parseInt(data.gameSave.candies.toString()));

      if (data.newAchievements?.length > 0) {
        setNewAchievements(prev => [...prev, ...data.newAchievements]);
      }
    },
    onError: (error: any) => {
      if (isUnauthorizedError(error)) {
        toast({
          title: "Unauthorized",
          description: "You are logged out. Logging in again...",
          variant: "destructive",
        });
        setTimeout(() => {
          window.location.href = "/api/login";
        }, 500);
      } else if (error.status === 429) {
        // Handle rate limiting with graceful retry
        const { remainingClicks, retryAfter } = error.data || {};
        
        toast({
          title: "Rate Limited",
          description: `Slow down! You can click ${remainingClicks || 0} more times. Try again in ${retryAfter || 1} second(s).`,
          variant: "destructive",
        });
        
        // Auto-retry after the specified delay with reduced click count
        if (retryAfter && retryAfter > 0 && remainingClicks > 0) {
          setTimeout(() => {
            // Retry with available remaining clicks
            const retryClicks = Math.min(pendingClicks, remainingClicks);
            if (retryClicks > 0) {
              setPendingClicks(prev => Math.max(0, prev - retryClicks));
              clickCandy.mutate(retryClicks);
            }
            
            // Reconcile with server state after rate limit
            queryClient.invalidateQueries({ queryKey: ['/api/game/save'] });
          }, retryAfter * 1000);
        } else {
          // Clear pending clicks if no retry possible
          setPendingClicks(0);
          // Reconcile with server state immediately
          queryClient.invalidateQueries({ queryKey: ['/api/game/save'] });
        }
      } else {
        toast({
          title: "Error",
          description: "Failed to process click",
          variant: "destructive",
        });
        
        // Clear pending clicks on other errors and reconcile
        setPendingClicks(0);
        queryClient.invalidateQueries({ queryKey: ['/api/game/save'] });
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

      // Fix purchase consistency - update local candies to match server
      setLocalCandies(parseInt(data.gameSave.candies.toString()));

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

      // Fix purchase consistency - update local candies to match server
      setLocalCandies(parseInt(data.gameSave.candies.toString()));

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

  // Active tick mutation for continuous CPS sync
  const processActiveTick = useMutation({
    mutationFn: async ({ candiesAccrued }: { candiesAccrued: number }) => {
      const response = await apiRequest('POST', '/api/game/active-tick', { candiesAccrued });
      return response.json();
    },
    onSuccess: (data) => {
      // Update server state
      queryClient.setQueryData(['/api/game/save'], (oldData: GameState | undefined) => {
        if (!oldData) return oldData;
        return {
          ...oldData,
          gameSave: data.gameSave,
        };
      });
      
      // Preserve fractional accuracy - carry forward remainder
      const processedAmount = data.candiesAccrued || 0;
      const remainder = accruedCandiesRef.current - processedAmount;
      accruedCandiesRef.current = Math.max(0, remainder); // Keep fractional remainder
      setLocalCandies(parseInt(data.gameSave.candies.toString()));
      setLastCpsSync(Date.now());
    },
    onError: (error) => {
      if (!isUnauthorizedError(error)) {
        // Silently fail for active ticks to avoid spamming user
        console.warn('Active tick failed:', error);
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

  // Create consistent game state with local candies for all components
  const consistentGameState = {
    ...gameState,
    gameSave: {
      ...gameState.gameSave,
      candies: localCandies.toString()
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-pink-50 via-orange-50 to-purple-50">
      <GameHeader />
      
      <main className="container mx-auto px-4 py-6">
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6 max-w-7xl mx-auto">
          <StatsPanel 
            gameState={consistentGameState} 
            className="lg:col-span-1 order-2 lg:order-1"
          />
          
          <MainGameArea 
            gameState={consistentGameState}
            onCandyClick={handleClick}
            isClicking={false}
            className="lg:col-span-2 order-1 lg:order-2"
          />
          
          <ShopPanel 
            gameState={consistentGameState}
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
