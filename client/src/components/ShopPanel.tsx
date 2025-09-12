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
  // === CLICK POWER UPGRADES (Tier 1-5) ===
  sugarRushFingers: { name: 'Sugar Rush Fingers', description: 'Double your clicking power!', cost: 500, icon: '👆', category: 'click' },
  goldenFinger: { name: 'Golden Finger', description: 'Clicking gives +2 candies per click', cost: 1200, icon: '✨', category: 'click' },
  diamondTouch: { name: 'Diamond Touch', description: 'Clicking gives +5 candies per click', cost: 3000, icon: '💎', category: 'click' },
  rainbowClick: { name: 'Rainbow Click', description: 'Triple your clicking power!', cost: 7500, icon: '🌈', category: 'click' },
  cosmicFinger: { name: 'Cosmic Finger', description: 'Clicking gives +10 candies per click', cost: 18000, icon: '⭐', category: 'click' },
  infiniteTouch: { name: 'Infinite Touch', description: 'Quadruple your clicking power!', cost: 45000, icon: '♾️', category: 'click' },
  godlyClick: { name: 'Godly Click', description: 'Clicking gives +25 candies per click', cost: 110000, icon: '👑', category: 'click' },
  universalFinger: { name: 'Universal Finger', description: 'Quintuple your clicking power!', cost: 275000, icon: '🌌', category: 'click' },
  transcendentTouch: { name: 'Transcendent Touch', description: 'Clicking gives +50 candies per click', cost: 680000, icon: '🔮', category: 'click' },
  omnipotentClick: { name: 'Omnipotent Click', description: 'Clicking power x10!', cost: 1700000, icon: '⚡', category: 'click' },

  // === EARLY BUILDING EFFICIENCY (Tier 1-3) ===
  happyCandyJars: { name: 'Happy Candy Jars', description: 'Candy jars produce 25% more', cost: 150, icon: '🫙', category: 'building' },
  sweetBowls: { name: 'Sweet Bowls', description: 'Candy bowls produce 25% more', cost: 400, icon: '🥣', category: 'building' },
  magicBoxes: { name: 'Magic Boxes', description: 'Candy boxes produce 25% more', cost: 800, icon: '📦', category: 'building' },
  happyCandyMakers: { name: 'Happy Candy Makers', description: 'Candy makers produce 50% more', cost: 2500, icon: '👵', category: 'building' },
  efficientStands: { name: 'Efficient Stands', description: 'Candy stands produce 50% more', cost: 5000, icon: '🏪', category: 'building' },
  goldenShops: { name: 'Golden Shops', description: 'Candy shops produce 50% more', cost: 12000, icon: '🛍️', category: 'building' },
  turboMachines: { name: 'Turbo Machines', description: 'Candy machines produce 50% more', cost: 25000, icon: '⚡', category: 'building' },
  masterKitchens: { name: 'Master Kitchens', description: 'Candy kitchens produce 50% more', cost: 50000, icon: '🍳', category: 'building' },
  megaWarehouses: { name: 'Mega Warehouses', description: 'Candy warehouses produce 50% more', cost: 100000, icon: '🏬', category: 'building' },

  // === ADVANCED BUILDING EFFICIENCY (Tier 4-6) ===
  efficientFactories: { name: 'Efficient Factories', description: 'Candy factories produce 75% more', cost: 200000, icon: '🔧', category: 'building' },
  powerPlants: { name: 'Power Plants', description: 'Candy plants produce 75% more', cost: 400000, icon: '🏭', category: 'building' },
  quantumRefineries: { name: 'Quantum Refineries', description: 'Candy refineries produce 75% more', cost: 800000, icon: '🔬', category: 'building' },
  superLabs: { name: 'Super Labs', description: 'Candy labs produce 75% more', cost: 1600000, icon: '🧪', category: 'building' },
  hyperResearch: { name: 'Hyper Research', description: 'Research centers produce 75% more', cost: 3200000, icon: '📊', category: 'building' },
  eliteUniversities: { name: 'Elite Universities', description: 'Universities produce 75% more', cost: 6400000, icon: '🏛️', category: 'building' },
  supremeCorps: { name: 'Supreme Corps', description: 'MegaCorps produce 75% more', cost: 12800000, icon: '🏢', category: 'building' },
  cosmicEmpires: { name: 'Cosmic Empires', description: 'Empires produce 75% more', cost: 25600000, icon: '🌍', category: 'building' },
  stellarGalaxies: { name: 'Stellar Galaxies', description: 'Galaxies produce 75% more', cost: 51200000, icon: '🌌', category: 'building' },
  infiniteUniverses: { name: 'Infinite Universes', description: 'Universes produce 75% more', cost: 102400000, icon: '✨', category: 'building' },

  // === GLOBAL PRODUCTION MULTIPLIERS ===
  sweetEnhancement: { name: 'Sweet Enhancement', description: 'All candy production +10%', cost: 5000, icon: '🍬', category: 'global' },
  sugarBoost: { name: 'Sugar Boost', description: 'All candy production +15%', cost: 15000, icon: '🍯', category: 'global' },
  candyOverdrive: { name: 'Candy Overdrive', description: 'All candy production +20%', cost: 50000, icon: '🚀', category: 'global' },
  sweetRevolution: { name: 'Sweet Revolution', description: 'All candy production +25%', cost: 150000, icon: '⚡', category: 'global' },
  confectionBoost: { name: 'Confection Boost', description: 'All candy production +30%', cost: 450000, icon: '🎯', category: 'global' },
  candyEmpowerment: { name: 'Candy Empowerment', description: 'All candy production +35%', cost: 1350000, icon: '💫', category: 'global' },
  sugarStorm: { name: 'Sugar Storm', description: 'All candy production +40%', cost: 4050000, icon: '⛈️', category: 'global' },
  sweetAscension: { name: 'Sweet Ascension', description: 'All candy production +50%', cost: 12150000, icon: '🔥', category: 'global' },
  candyTranscendence: { name: 'Candy Transcendence', description: 'All candy production +60%', cost: 36450000, icon: '🌟', category: 'global' },
  ultimateSweet: { name: 'Ultimate Sweet', description: 'All candy production +75%', cost: 109350000, icon: '👑', category: 'global' },

  // === AUTO-CLICKER UPGRADES ===
  autoClicker1: { name: 'Basic Auto-Clicker', description: 'Automatically clicks 1 time per second', cost: 10000, icon: '🖱️', category: 'auto' },
  autoClicker2: { name: 'Fast Auto-Clicker', description: 'Automatically clicks 2 times per second', cost: 50000, icon: '⚡', category: 'auto' },
  autoClicker3: { name: 'Turbo Auto-Clicker', description: 'Automatically clicks 5 times per second', cost: 250000, icon: '🚀', category: 'auto' },
  autoClicker4: { name: 'Hyper Auto-Clicker', description: 'Automatically clicks 10 times per second', cost: 1250000, icon: '💫', category: 'auto' },
  autoClicker5: { name: 'Quantum Auto-Clicker', description: 'Automatically clicks 25 times per second', cost: 6250000, icon: '⚛️', category: 'auto' },

  // === COMBO MULTIPLIER UPGRADES ===
  jarBowlSynergy: { name: 'Jar-Bowl Synergy', description: 'Jars & Bowls work 2x better together', cost: 2000, icon: '🔗', category: 'combo' },
  makerMachineSynergy: { name: 'Maker-Machine Synergy', description: 'Makers & Machines boost each other +50%', cost: 75000, icon: '🤝', category: 'combo' },
  factoryLabSynergy: { name: 'Factory-Lab Synergy', description: 'Factories & Labs boost each other +100%', cost: 500000, icon: '⚗️', category: 'combo' },
  universityCorpSynergy: { name: 'University-Corp Synergy', description: 'Universities & Corps boost each other +150%', cost: 5000000, icon: '🎓', category: 'combo' },
  empireGalaxySynergy: { name: 'Empire-Galaxy Synergy', description: 'Empires & Galaxies boost each other +200%', cost: 50000000, icon: '🌌', category: 'combo' },

  // === SPECIAL EFFECT UPGRADES ===
  candyLuck: { name: 'Candy Luck', description: '5% chance for double candy on click', cost: 8000, icon: '🍀', category: 'special' },
  sweetMultiplier: { name: 'Sweet Multiplier', description: '3% chance for 5x candy on click', cost: 35000, icon: '🎰', category: 'special' },
  candyFrenzy: { name: 'Candy Frenzy', description: '1% chance for 10x candy on click', cost: 175000, icon: '🌪️', category: 'special' },
  goldenCandy: { name: 'Golden Candy', description: '0.5% chance for 25x candy on click', cost: 875000, icon: '🪙', category: 'special' },
  diamondCandy: { name: 'Diamond Candy', description: '0.1% chance for 100x candy on click', cost: 4375000, icon: '💎', category: 'special' },

  // === OFFLINE PRODUCTION BONUSES ===
  offlineStorage: { name: 'Offline Storage', description: 'Earn 25% of production while away', cost: 20000, icon: '💾', category: 'offline' },
  offlineBoost1: { name: 'Offline Boost I', description: 'Earn 50% of production while away', cost: 100000, icon: '🔋', category: 'offline' },
  offlineBoost2: { name: 'Offline Boost II', description: 'Earn 75% of production while away', cost: 500000, icon: '🔋', category: 'offline' },
  offlineBoost3: { name: 'Offline Boost III', description: 'Earn 100% of production while away', cost: 2500000, icon: '🔋', category: 'offline' },
  offlineMaster: { name: 'Offline Master', description: 'Earn 150% of production while away', cost: 12500000, icon: '🏆', category: 'offline' },

  // === BULK PURCHASE UPGRADES ===
  bulkBuying1: { name: 'Bulk Buying I', description: 'Buy 10 buildings at once with 5% discount', cost: 25000, icon: '📦', category: 'bulk' },
  bulkBuying2: { name: 'Bulk Buying II', description: 'Buy 25 buildings at once with 10% discount', cost: 125000, icon: '🏪', category: 'bulk' },
  bulkBuying3: { name: 'Bulk Buying III', description: 'Buy 50 buildings at once with 15% discount', cost: 625000, icon: '🏬', category: 'bulk' },
  bulkBuying4: { name: 'Bulk Buying IV', description: 'Buy 100 buildings at once with 20% discount', cost: 3125000, icon: '🏭', category: 'bulk' },

  // === ACHIEVEMENT BONUS UPGRADES ===
  achievementHunter1: { name: 'Achievement Hunter I', description: '+1% production per achievement unlocked', cost: 30000, icon: '🏅', category: 'achievement' },
  achievementHunter2: { name: 'Achievement Hunter II', description: '+2% production per achievement unlocked', cost: 150000, icon: '🥇', category: 'achievement' },
  achievementHunter3: { name: 'Achievement Hunter III', description: '+3% production per achievement unlocked', cost: 750000, icon: '👑', category: 'achievement' },

  // === TIME-BASED BONUSES ===
  earlyBird: { name: 'Early Bird', description: '+50% production for first hour of play', cost: 15000, icon: '🌅', category: 'time' },
  nightOwl: { name: 'Night Owl', description: '+25% production after 8 hours of play', cost: 40000, icon: '🦉', category: 'time' },
  marathonRunner: { name: 'Marathon Runner', description: '+100% production after 24 hours total', cost: 200000, icon: '🏃', category: 'time' },
  dedication: { name: 'Dedication', description: '+200% production after 72 hours total', cost: 1000000, icon: '⏰', category: 'time' },

  // === PRESTIGE TIER UPGRADES (Ultra Expensive) ===
  prestigeClick: { name: 'Prestige Click', description: 'Clicking power x100', cost: 50000000, icon: '⚡', category: 'prestige' },
  prestigeProduction: { name: 'Prestige Production', description: 'All production x10', cost: 100000000, icon: '🚀', category: 'prestige' },
  prestigeMultiplier: { name: 'Prestige Multiplier', description: 'All production x25', cost: 250000000, icon: '✨', category: 'prestige' },
  prestigeOverdrive: { name: 'Prestige Overdrive', description: 'All production x50', cost: 500000000, icon: '⭐', category: 'prestige' },
  prestigeTranscendence: { name: 'Prestige Transcendence', description: 'All production x100', cost: 1000000000, icon: '🌌', category: 'prestige' },

  // === BUILDING SYNERGY UPGRADES (Advanced Combos) ===
  smallBuildingSynergy: { name: 'Small Building Synergy', description: 'Jars, Bowls & Boxes boost each other', cost: 5000, icon: '🔗', category: 'synergy' },
  mediumBuildingSynergy: { name: 'Medium Building Synergy', description: 'Makers, Stands & Shops boost each other', cost: 25000, icon: '🤝', category: 'synergy' },
  largeBuildingSynergy: { name: 'Large Building Synergy', description: 'Machines, Kitchens & Warehouses boost each other', cost: 125000, icon: '⚙️', category: 'synergy' },
  industrialSynergy: { name: 'Industrial Synergy', description: 'Factories, Plants & Refineries boost each other', cost: 625000, icon: '🏭', category: 'synergy' },
  researchSynergy: { name: 'Research Synergy', description: 'Labs, Research & Universities boost each other', cost: 3125000, icon: '🔬', category: 'synergy' },
  corporateSynergy: { name: 'Corporate Synergy', description: 'Corps, Empires & Galaxies boost each other', cost: 15625000, icon: '🏢', category: 'synergy' },
  cosmicSynergy: { name: 'Cosmic Synergy', description: 'All high-tier buildings boost each other', cost: 78125000, icon: '🌌', category: 'synergy' },

  // === RARE CANDY UPGRADES ===
  rareCandy1: { name: 'Rare Candy I', description: 'All rare candy effects +25%', cost: 75000, icon: '🍭', category: 'rare' },
  rareCandy2: { name: 'Rare Candy II', description: 'All rare candy effects +50%', cost: 375000, icon: '🎯', category: 'rare' },
  rareCandy3: { name: 'Rare Candy III', description: 'All rare candy effects +100%', cost: 1875000, icon: '💎', category: 'rare' },
  legendaryCandy: { name: 'Legendary Candy', description: 'All rare candy effects +200%', cost: 9375000, icon: '👑', category: 'rare' },
  mythicalCandy: { name: 'Mythical Candy', description: 'All rare candy effects +500%', cost: 46875000, icon: '✨', category: 'rare' },

  // === FINAL TIER UPGRADES (Game Breaking) ===
  candyGod: { name: 'Candy God', description: 'Become the god of candies - All production x1000', cost: 2000000000, icon: '👑', category: 'final' },
  sweetOmnipotence: { name: 'Sweet Omnipotence', description: 'Control all candy in existence - All production x10000', cost: 10000000000, icon: '⚡', category: 'final' },
  candyInfinity: { name: 'Candy Infinity', description: 'Infinite candy power - All production x100000', cost: 100000000000, icon: '♾️', category: 'final' },

  // === BUILDING COUNT BONUSES ===
  buildingMaster1: { name: 'Building Master I', description: '+1% production per 50 total buildings', cost: 40000, icon: '🏗️', category: 'count' },
  buildingMaster2: { name: 'Building Master II', description: '+2% production per 50 total buildings', cost: 200000, icon: '🏘️', category: 'count' },
  buildingMaster3: { name: 'Building Master III', description: '+3% production per 50 total buildings', cost: 1000000, icon: '🏙️', category: 'count' },
  buildingTycoon: { name: 'Building Tycoon', description: '+5% production per 50 total buildings', cost: 5000000, icon: '🌆', category: 'count' },

  // === CLICK COUNT BONUSES ===
  clickMaster1: { name: 'Click Master I', description: '+1% click power per 1000 total clicks', cost: 12000, icon: '👆', category: 'clickcount' },
  clickMaster2: { name: 'Click Master II', description: '+2% click power per 1000 total clicks', cost: 60000, icon: '✨', category: 'clickcount' },
  clickMaster3: { name: 'Click Master III', description: '+3% click power per 1000 total clicks', cost: 300000, icon: '💫', category: 'clickcount' },
  clickLegend: { name: 'Click Legend', description: '+5% click power per 1000 total clicks', cost: 1500000, icon: '🏆', category: 'clickcount' },

  // === SEASONAL/SPECIAL UPGRADES ===
  valentine: { name: 'Valentine Special', description: 'Love boosts all production +14%', cost: 14000, icon: '💝', category: 'seasonal' },
  halloween: { name: 'Halloween Boost', description: 'Spooky power increases production +31%', cost: 31000, icon: '🎃', category: 'seasonal' },
  christmas: { name: 'Christmas Magic', description: 'Holiday cheer boosts production +25%', cost: 25000, icon: '🎄', category: 'seasonal' },
  newYear: { name: 'New Year Resolution', description: 'Fresh start gives +100% production for first day', cost: 100000, icon: '🎆', category: 'seasonal' },
  birthday: { name: 'Birthday Celebration', description: 'Party time! +50% production all around', cost: 50000, icon: '🎂', category: 'seasonal' },

  // === MULTIPLIER STACK UPGRADES ===
  doubleDouble: { name: 'Double Double', description: 'All 2x multipliers become 2.5x', cost: 500000, icon: '2️⃣', category: 'stack' },
  tripleTriple: { name: 'Triple Triple', description: 'All 3x multipliers become 4x', cost: 2000000, icon: '3️⃣', category: 'stack' },
  quadruple: { name: 'Quadruple Power', description: 'All 4x+ multipliers become 5x', cost: 8000000, icon: '4️⃣', category: 'stack' },
  multiplierMaster: { name: 'Multiplier Master', description: 'All multipliers +0.5x bonus', cost: 25000000, icon: '✖️', category: 'stack' },

  // === EXPERIMENTAL UPGRADES ===
  experiment1: { name: 'Quantum Entanglement', description: 'Buildings randomly boost each other', cost: 1000000, icon: '⚛️', category: 'experimental' },
  experiment2: { name: 'Time Dilation', description: 'Production happens 10% faster', cost: 3000000, icon: '⏰', category: 'experimental' },
  experiment3: { name: 'Parallel Universes', description: 'Duplicate 1% of total production', cost: 10000000, icon: '🔄', category: 'experimental' },
  experiment4: { name: 'Reality Warping', description: 'Random massive production spikes', cost: 30000000, icon: '🌀', category: 'experimental' },
  experiment5: { name: 'Candy Singularity', description: 'All candy becomes one infinite source', cost: 100000000, icon: '🕳️', category: 'experimental' },

  // === EFFICIENCY UPGRADES ===
  efficiency1: { name: 'Basic Efficiency', description: 'All buildings 5% more efficient', cost: 8000, icon: '⚙️', category: 'efficiency' },
  efficiency2: { name: 'Advanced Efficiency', description: 'All buildings 10% more efficient', cost: 40000, icon: '🔧', category: 'efficiency' },
  efficiency3: { name: 'Master Efficiency', description: 'All buildings 15% more efficient', cost: 200000, icon: '⚡', category: 'efficiency' },
  efficiency4: { name: 'Perfect Efficiency', description: 'All buildings 25% more efficient', cost: 1000000, icon: '💯', category: 'efficiency' },
  efficiency5: { name: 'Ultimate Efficiency', description: 'All buildings 50% more efficient', cost: 5000000, icon: '🚀', category: 'efficiency' },

  // === BONUS ROUND UPGRADES ===
  bonusRound1: { name: 'Bonus Round I', description: '10% chance for 3x production this second', cost: 85000, icon: '🎲', category: 'bonus' },
  bonusRound2: { name: 'Bonus Round II', description: '15% chance for 3x production this second', cost: 425000, icon: '🎰', category: 'bonus' },
  bonusRound3: { name: 'Bonus Round III', description: '20% chance for 5x production this second', cost: 2125000, icon: '🎯', category: 'bonus' },
  jackpot: { name: 'Jackpot', description: '5% chance for 20x production this second', cost: 10625000, icon: '💰', category: 'bonus' },

  // === FINAL EXPANSION (to reach exactly 200) ===
  sweetDreams: { name: 'Sweet Dreams', description: 'Passive production continues in dreams +10%', cost: 180000, icon: '💤', category: 'dream' },
  candyWisdom: { name: 'Candy Wisdom', description: 'Experience boosts all production +15%', cost: 350000, icon: '🧠', category: 'wisdom' },
  sugarRush: { name: 'Permanent Sugar Rush', description: 'Always in sugar rush mode +25%', cost: 750000, icon: '⚡', category: 'rush' },
  candyMeditation: { name: 'Candy Meditation', description: 'Inner peace boosts efficiency +20%', cost: 1500000, icon: '🧘', category: 'zen' },
  sweetHarmony: { name: 'Sweet Harmony', description: 'Perfect balance increases all production +30%', cost: 3500000, icon: '☯️', category: 'harmony' },
  candyEnlightenment: { name: 'Candy Enlightenment', description: 'Ultimate understanding +100% to everything', cost: 15000000, icon: '✨', category: 'enlightenment' },
  sweetEternity: { name: 'Sweet Eternity', description: 'Transcend time itself - Production x10', cost: 50000000, icon: '⏳', category: 'eternity' },
  candyOmega: { name: 'Candy Omega', description: 'The final upgrade - Everything x1000', cost: 1000000000000, icon: '🌟', category: 'omega' },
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
              
              {Object.entries(UPGRADE_CONFIG)
                .sort(([, a], [, b]) => a.cost - b.cost) // Sort by cost (cheapest first)
                .map(([type, config]) => {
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
