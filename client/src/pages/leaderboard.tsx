import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { useAuth } from '@/hooks/useAuth';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import GameHeader from '@/components/GameHeader';
import { Link } from 'wouter';
import { ArrowLeft, Trophy, Medal, Award, Crown } from 'lucide-react';

interface LeaderboardEntry {
  rank: number;
  userId: string;
  username: string | null;
  firstName: string | null;
  lastName: string | null;
  profileImageUrl: string | null;
  totalCandies: string;
  candiesPerSecond: string;
  totalClicks: number;
  playtimeSeconds: number;
  updatedAt: Date | null;
}

interface UserPosition {
  rank: number;
  entry: LeaderboardEntry;
}

export default function Leaderboard() {
  const { user } = useAuth();
  const [currentPage, setCurrentPage] = useState(0);
  const ENTRIES_PER_PAGE = 20;

  // Fetch leaderboard data
  const { data: leaderboard, isLoading: leaderboardLoading } = useQuery<LeaderboardEntry[]>({
    queryKey: ['/api/leaderboard', currentPage],
    queryFn: async () => {
      const response = await fetch(`/api/leaderboard?limit=${ENTRIES_PER_PAGE}&offset=${currentPage * ENTRIES_PER_PAGE}`, {
        credentials: 'include'
      });
      if (!response.ok) throw new Error('Failed to fetch leaderboard');
      return response.json();
    },
  });

  // Fetch user's position
  const { data: userPosition } = useQuery<UserPosition>({
    queryKey: ['/api/leaderboard/position'],
    queryFn: async () => {
      const response = await fetch('/api/leaderboard/position', {
        credentials: 'include'
      });
      if (!response.ok) throw new Error('Failed to fetch user position');
      return response.json();
    },
  });

  const formatNumber = (num: string | number) => {
    const n = typeof num === 'string' ? parseInt(num) : num;
    if (n >= 1e12) return `${(n / 1e12).toFixed(1)}T`;
    if (n >= 1e9) return `${(n / 1e9).toFixed(1)}B`;
    if (n >= 1e6) return `${(n / 1e6).toFixed(1)}M`;
    if (n >= 1e3) return `${(n / 1e3).toFixed(1)}K`;
    return n.toLocaleString();
  };

  const formatTime = (seconds: number) => {
    const days = Math.floor(seconds / 86400);
    const hours = Math.floor((seconds % 86400) / 3600);
    const mins = Math.floor((seconds % 3600) / 60);
    
    if (days > 0) return `${days}d ${hours}h`;
    if (hours > 0) return `${hours}h ${mins}m`;
    return `${mins}m`;
  };

  const getRankIcon = (rank: number) => {
    switch (rank) {
      case 1:
        return <Crown className="w-6 h-6 text-yellow-500" data-testid="icon-rank-1" />;
      case 2:
        return <Trophy className="w-6 h-6 text-gray-400" data-testid="icon-rank-2" />;
      case 3:
        return <Medal className="w-6 h-6 text-amber-600" data-testid="icon-rank-3" />;
      default:
        return <Award className="w-5 h-5 text-muted-foreground" data-testid={`icon-rank-${rank}`} />;
    }
  };

  const getRankColor = (rank: number) => {
    if (rank === 1) return 'bg-gradient-to-r from-yellow-50 to-yellow-100 dark:from-yellow-900/20 dark:to-yellow-800/20 border-yellow-200 dark:border-yellow-800';
    if (rank === 2) return 'bg-gradient-to-r from-gray-50 to-gray-100 dark:from-gray-800/20 dark:to-gray-700/20 border-gray-200 dark:border-gray-700';
    if (rank === 3) return 'bg-gradient-to-r from-amber-50 to-amber-100 dark:from-amber-900/20 dark:to-amber-800/20 border-amber-200 dark:border-amber-800';
    return '';
  };

  const getDisplayName = (entry: LeaderboardEntry) => {
    if (entry.username) return entry.username;
    if (entry.firstName) return entry.firstName;
    return `Player ${entry.rank}`;
  };

  const isCurrentUser = (entry: LeaderboardEntry) => {
    return user && entry.userId === (user as any).id;
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-pink-50 via-orange-50 to-purple-50 dark:from-gray-900 dark:via-gray-800 dark:to-gray-900">
      <GameHeader />
      
      <main className="container mx-auto px-4 py-6">
        <div className="max-w-4xl mx-auto">
          {/* Header */}
          <div className="flex items-center gap-4 mb-6">
            <Link href="/" className="text-muted-foreground hover:text-foreground transition-colors">
              <Button variant="ghost" size="sm" data-testid="button-back">
                <ArrowLeft className="w-4 h-4 mr-2" />
                Back to Game
              </Button>
            </Link>
            
            <div className="flex items-center gap-2">
              <Trophy className="w-8 h-8 text-yellow-500" />
              <h1 className="text-3xl font-candy text-foreground">Leaderboard</h1>
            </div>
          </div>

          {/* Current User Position */}
          {userPosition && (
            <Card className="mb-6 bg-primary/5 border-primary/20">
              <CardHeader className="pb-3">
                <CardTitle className="text-lg flex items-center gap-2">
                  <Badge variant="outline" className="bg-primary text-primary-foreground">
                    Your Rank: #{userPosition.rank}
                  </Badge>
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    {(user as any)?.profileImageUrl && (
                      <img
                        src={(user as any).profileImageUrl}
                        alt="Your avatar"
                        className="w-10 h-10 rounded-full object-cover"
                        data-testid="img-user-avatar"
                      />
                    )}
                    <div>
                      <div className="font-semibold text-foreground" data-testid="text-user-name">
                        {getDisplayName(userPosition.entry)}
                      </div>
                      <div className="text-sm text-muted-foreground">
                        {formatTime(userPosition.entry.playtimeSeconds)} played
                      </div>
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="text-2xl font-bold text-primary" data-testid="text-user-candies">
                      🍭 {formatNumber(userPosition.entry.totalCandies)}
                    </div>
                    <div className="text-sm text-muted-foreground">
                      {formatNumber(userPosition.entry.candiesPerSecond)}/sec
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          )}

          {/* Leaderboard List */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center justify-between">
                <span>Top Players</span>
                <div className="text-sm text-muted-foreground">
                  Showing {currentPage * ENTRIES_PER_PAGE + 1}-{currentPage * ENTRIES_PER_PAGE + (leaderboard?.length || 0)}
                </div>
              </CardTitle>
            </CardHeader>
            <CardContent className="p-0">
              <div className="divide-y divide-border">
                {leaderboardLoading ? (
                  Array.from({ length: ENTRIES_PER_PAGE }).map((_, i) => (
                    <div key={i} className="p-4">
                      <div className="flex items-center gap-4">
                        <Skeleton className="w-8 h-8 rounded-full" />
                        <Skeleton className="w-10 h-10 rounded-full" />
                        <div className="flex-1">
                          <Skeleton className="w-32 h-4 mb-2" />
                          <Skeleton className="w-24 h-3" />
                        </div>
                        <div className="text-right">
                          <Skeleton className="w-24 h-6 mb-1" />
                          <Skeleton className="w-16 h-4" />
                        </div>
                      </div>
                    </div>
                  ))
                ) : (
                  leaderboard?.map((entry) => (
                    <div 
                      key={entry.userId} 
                      className={`p-4 ${getRankColor(entry.rank)} ${isCurrentUser(entry) ? 'ring-2 ring-primary ring-inset' : ''}`}
                      data-testid={`leaderboard-entry-${entry.rank}`}
                    >
                      <div className="flex items-center gap-4">
                        {/* Rank */}
                        <div className="flex items-center justify-center min-w-[2rem]">
                          {getRankIcon(entry.rank)}
                        </div>
                        
                        {/* Avatar */}
                        <div className="relative">
                          {entry.profileImageUrl ? (
                            <img
                              src={entry.profileImageUrl}
                              alt={`${getDisplayName(entry)} avatar`}
                              className="w-10 h-10 rounded-full object-cover"
                              data-testid={`img-avatar-${entry.userId}`}
                            />
                          ) : (
                            <div className="w-10 h-10 rounded-full bg-gradient-to-br from-primary to-accent flex items-center justify-center text-white font-bold">
                              {getDisplayName(entry).charAt(0).toUpperCase()}
                            </div>
                          )}
                          {entry.rank <= 3 && (
                            <div className="absolute -top-1 -right-1 w-6 h-6 rounded-full bg-background border-2 border-background flex items-center justify-center text-xs">
                              {entry.rank}
                            </div>
                          )}
                        </div>
                        
                        {/* Player Info */}
                        <div className="flex-1">
                          <div className="font-semibold text-foreground flex items-center gap-2">
                            <span data-testid={`text-player-name-${entry.userId}`}>
                              {getDisplayName(entry)}
                            </span>
                            {isCurrentUser(entry) && (
                              <Badge variant="secondary" className="text-xs">You</Badge>
                            )}
                          </div>
                          <div className="text-sm text-muted-foreground">
                            <span className="mr-3">{formatNumber(entry.totalClicks)} clicks</span>
                            <span>{formatTime(entry.playtimeSeconds)} played</span>
                          </div>
                        </div>
                        
                        {/* Stats */}
                        <div className="text-right">
                          <div className="text-xl font-bold text-foreground" data-testid={`text-candies-${entry.userId}`}>
                            🍭 {formatNumber(entry.totalCandies)}
                          </div>
                          <div className="text-sm text-muted-foreground">
                            {formatNumber(entry.candiesPerSecond)}/sec
                          </div>
                        </div>
                      </div>
                    </div>
                  ))
                )}
              </div>
              
              {/* Pagination */}
              <div className="p-4 border-t border-border">
                <div className="flex items-center justify-between">
                  <Button 
                    variant="outline" 
                    onClick={() => setCurrentPage(prev => Math.max(0, prev - 1))} 
                    disabled={currentPage === 0}
                    data-testid="button-previous-page"
                  >
                    Previous
                  </Button>
                  
                  <span className="text-sm text-muted-foreground">
                    Page {currentPage + 1}
                  </span>
                  
                  <Button 
                    variant="outline" 
                    onClick={() => setCurrentPage(prev => prev + 1)} 
                    disabled={!leaderboard || leaderboard.length < ENTRIES_PER_PAGE}
                    data-testid="button-next-page"
                  >
                    Next
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </main>
    </div>
  );
}