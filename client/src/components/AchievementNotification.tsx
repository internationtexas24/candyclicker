import { useEffect, useState } from 'react';
import { cn } from '@/lib/utils';

interface AchievementNotificationProps {
  achievements: string[];
  onClose: (achievement: string) => void;
}

const ACHIEVEMENT_CONFIG = {
  sweetStart: { name: 'Sweet Start', description: 'Earned your first 100 candies!', icon: '🍭' },
  clickMaster: { name: 'Click Master', description: 'Clicked 1,000 times!', icon: '🏆' },
  candyMaker: { name: 'Candy Maker', description: 'Own 10 Candy Makers!', icon: '👵' },
  industrialist: { name: 'Industrialist', description: 'Own 5 Candy Machines!', icon: '🏭' },
  tycoon: { name: 'Candy Tycoon', description: 'Earned 1 million candies!', icon: '💰' },
};

export default function AchievementNotification({ achievements, onClose }: AchievementNotificationProps) {
  const [visibleAchievements, setVisibleAchievements] = useState<string[]>([]);

  useEffect(() => {
    achievements.forEach((achievement, index) => {
      setTimeout(() => {
        setVisibleAchievements(prev => [...prev, achievement]);
        
        // Auto-hide after 4 seconds
        setTimeout(() => {
          setVisibleAchievements(prev => prev.filter(a => a !== achievement));
          onClose(achievement);
        }, 4000);
      }, index * 500); // Stagger multiple achievements
    });
  }, [achievements, onClose]);

  return (
    <>
      {visibleAchievements.map((achievementType, index) => {
        const config = ACHIEVEMENT_CONFIG[achievementType as keyof typeof ACHIEVEMENT_CONFIG];
        if (!config) return null;

        return (
          <div
            key={achievementType}
            className={cn(
              "fixed right-4 bg-accent text-accent-foreground rounded-lg p-4 shadow-lg transition-all duration-300 z-50",
              "transform translate-x-0"
            )}
            style={{ 
              top: `${20 + index * 80}px`,
            }}
            data-testid={`notification-achievement-${achievementType}`}
          >
            <div className="flex items-center space-x-3">
              <div className="w-8 h-8 bg-white/20 rounded-full flex items-center justify-center">
                <span className="text-sm">{config.icon}</span>
              </div>
              <div>
                <div className="font-semibold">Achievement Unlocked!</div>
                <div className="text-sm opacity-90">{config.name}</div>
                <div className="text-xs opacity-75">{config.description}</div>
              </div>
              <button 
                onClick={() => {
                  setVisibleAchievements(prev => prev.filter(a => a !== achievementType));
                  onClose(achievementType);
                }}
                className="text-white/60 hover:text-white text-sm"
                data-testid={`button-close-${achievementType}`}
              >
                ×
              </button>
            </div>
          </div>
        );
      })}
    </>
  );
}
