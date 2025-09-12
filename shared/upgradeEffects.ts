
// Shared upgrade effects configuration
export const UPGRADE_EFFECTS: Record<string, { effect: string; multiplier: number }> = {
  // === CLICK POWER UPGRADES ===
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

  // === BUILDING EFFICIENCY ===
  happyCandyJars: { effect: 'candyJars', multiplier: 1.25 },
  sweetBowls: { effect: 'candyBowls', multiplier: 1.25 },
  magicBoxes: { effect: 'candyBoxes', multiplier: 1.25 },
  happyCandyMakers: { effect: 'candyMakers', multiplier: 1.5 },
  efficientStands: { effect: 'candyStands', multiplier: 1.5 },
  goldenShops: { effect: 'candyShops', multiplier: 1.5 },
  turboMachines: { effect: 'candyMachines', multiplier: 1.5 },
  masterKitchens: { effect: 'candyKitchens', multiplier: 1.5 },
  megaWarehouses: { effect: 'candyWarehouses', multiplier: 1.5 },
  efficientFactories: { effect: 'candyFactories', multiplier: 1.75 },
  powerPlants: { effect: 'candyPlants', multiplier: 1.75 },
  quantumRefineries: { effect: 'candyRefineries', multiplier: 1.75 },
  superLabs: { effect: 'candyLabs', multiplier: 1.75 },
  hyperResearch: { effect: 'candyResearch', multiplier: 1.75 },
  eliteUniversities: { effect: 'candyUniversities', multiplier: 1.75 },
  supremeCorps: { effect: 'candyMegaCorps', multiplier: 1.75 },
  cosmicEmpires: { effect: 'candyEmpires', multiplier: 1.75 },
  stellarGalaxies: { effect: 'candyGalaxies', multiplier: 1.75 },
  infiniteUniverses: { effect: 'candyUniverses', multiplier: 1.75 },
  candyJarUpgrade1: { effect: 'candyJars', multiplier: 1.3 },
  candyJarUpgrade2: { effect: 'candyJars', multiplier: 1.4 },
  candyBowlUpgrade1: { effect: 'candyBowls', multiplier: 1.3 },
  candyBowlUpgrade2: { effect: 'candyBowls', multiplier: 1.4 },
  candyBoxUpgrade1: { effect: 'candyBoxes', multiplier: 1.3 },
  candyBoxUpgrade2: { effect: 'candyBoxes', multiplier: 1.4 },

  // === GLOBAL PRODUCTION MULTIPLIERS ===
  sweetEnhancement: { effect: 'globalProduction', multiplier: 1.1 },
  sugarBoost: { effect: 'globalProduction', multiplier: 1.15 },
  candyOverdrive: { effect: 'globalProduction', multiplier: 1.2 },
  sweetRevolution: { effect: 'globalProduction', multiplier: 1.25 },
  confectionBoost: { effect: 'globalProduction', multiplier: 1.3 },
  candyEmpowerment: { effect: 'globalProduction', multiplier: 1.35 },
  sugarStorm: { effect: 'globalProduction', multiplier: 1.4 },
  sweetAscension: { effect: 'globalProduction', multiplier: 1.5 },
  candyTranscendence: { effect: 'globalProduction', multiplier: 1.6 },
  ultimateSweet: { effect: 'globalProduction', multiplier: 1.75 },
  prestigeProduction: { effect: 'globalProduction', multiplier: 10 },
  prestigeMultiplier: { effect: 'globalProduction', multiplier: 25 },
  prestigeOverdrive: { effect: 'globalProduction', multiplier: 50 },
  prestigeTranscendence: { effect: 'globalProduction', multiplier: 100 },
  candyGod: { effect: 'globalProduction', multiplier: 1000 },
  sweetOmnipotence: { effect: 'globalProduction', multiplier: 10000 },
  candyInfinity: { effect: 'globalProduction', multiplier: 100000 },
  sweetPower1: { effect: 'globalProduction', multiplier: 1.08 },
  sweetPower2: { effect: 'globalProduction', multiplier: 1.12 },
  sweetPower3: { effect: 'globalProduction', multiplier: 1.18 },
  candyForce1: { effect: 'globalProduction', multiplier: 1.22 },
  candyForce2: { effect: 'globalProduction', multiplier: 1.28 },
  sweetWave1: { effect: 'globalProduction', multiplier: 1.06 },
  sweetWave2: { effect: 'globalProduction', multiplier: 1.09 },
  sugarTsunami: { effect: 'globalProduction', multiplier: 1.13 },
  candyStorm2: { effect: 'globalProduction', multiplier: 1.17 },
  sweetApocalypse: { effect: 'globalProduction', multiplier: 1.21 },

  // === AUTO-CLICKER UPGRADES ===
  autoClicker1: { effect: 'autoClicker', multiplier: 1 },
  autoClicker2: { effect: 'autoClicker', multiplier: 2 },
  autoClicker3: { effect: 'autoClicker', multiplier: 5 },
  autoClicker4: { effect: 'autoClicker', multiplier: 10 },
  autoClicker5: { effect: 'autoClicker', multiplier: 25 },

  // === COMBO MULTIPLIERS ===
  jarBowlSynergy: { effect: 'comboMultiplier', multiplier: 2 },
  makerMachineSynergy: { effect: 'comboMultiplier', multiplier: 1.5 },
  factoryLabSynergy: { effect: 'comboMultiplier', multiplier: 2 },
  universityCorpSynergy: { effect: 'comboMultiplier', multiplier: 2.5 },
  empireGalaxySynergy: { effect: 'comboMultiplier', multiplier: 3 },

  // === BUILDING SYNERGY ===
  smallBuildingSynergy: { effect: 'buildingSynergy', multiplier: 1.2 },
  mediumBuildingSynergy: { effect: 'buildingSynergy', multiplier: 1.3 },
  largeBuildingSynergy: { effect: 'buildingSynergy', multiplier: 1.4 },
  industrialSynergy: { effect: 'buildingSynergy', multiplier: 1.5 },
  researchSynergy: { effect: 'buildingSynergy', multiplier: 1.6 },
  corporateSynergy: { effect: 'buildingSynergy', multiplier: 1.7 },
  cosmicSynergy: { effect: 'buildingSynergy', multiplier: 2 },
  sweetConnection1: { effect: 'buildingSynergy', multiplier: 1.1 },
  sweetConnection2: { effect: 'buildingSynergy', multiplier: 1.15 },
  candyNetwork1: { effect: 'buildingSynergy', multiplier: 1.18 },
  candyNetwork2: { effect: 'buildingSynergy', multiplier: 1.22 },

  // === EFFICIENCY UPGRADES ===
  efficiency1: { effect: 'efficiency', multiplier: 1.05 },
  efficiency2: { effect: 'efficiency', multiplier: 1.1 },
  efficiency3: { effect: 'efficiency', multiplier: 1.15 },
  efficiency4: { effect: 'efficiency', multiplier: 1.25 },
  efficiency5: { effect: 'efficiency', multiplier: 1.5 },
  streamline1: { effect: 'efficiency', multiplier: 1.06 },
  streamline2: { effect: 'efficiency', multiplier: 1.08 },
  optimize1: { effect: 'efficiency', multiplier: 1.12 },
  optimize2: { effect: 'efficiency', multiplier: 1.16 },
  perfection1: { effect: 'efficiency', multiplier: 1.20 },

  // === CLICK LUCK UPGRADES ===
  candyLuck: { effect: 'clickLuck', multiplier: 1.05 },
  sweetMultiplier: { effect: 'clickLuck', multiplier: 1.1 },
  candyFrenzy: { effect: 'clickLuck', multiplier: 1.15 },
  goldenCandy: { effect: 'clickLuck', multiplier: 1.2 },
  diamondCandy: { effect: 'clickLuck', multiplier: 1.5 },
  luckyCharm1: { effect: 'clickLuck', multiplier: 1.03 },
  luckyCharm2: { effect: 'clickLuck', multiplier: 1.07 },
  fortuneSmile: { effect: 'clickLuck', multiplier: 1.12 },
  miracleTouch: { effect: 'clickLuck', multiplier: 1.18 },

  // === OFFLINE PRODUCTION ===
  offlineStorage: { effect: 'offlineProduction', multiplier: 0.25 },
  offlineBoost1: { effect: 'offlineProduction', multiplier: 0.5 },
  offlineBoost2: { effect: 'offlineProduction', multiplier: 0.75 },
  offlineBoost3: { effect: 'offlineProduction', multiplier: 1.0 },
  offlineMaster: { effect: 'offlineProduction', multiplier: 1.5 },

  // === BULK PURCHASE ===
  bulkBuying1: { effect: 'bulkDiscount', multiplier: 0.05 },
  bulkBuying2: { effect: 'bulkDiscount', multiplier: 0.1 },
  bulkBuying3: { effect: 'bulkDiscount', multiplier: 0.15 },
  bulkBuying4: { effect: 'bulkDiscount', multiplier: 0.2 },

  // === ACHIEVEMENT BONUS ===
  achievementHunter1: { effect: 'achievementBonus', multiplier: 0.01 },
  achievementHunter2: { effect: 'achievementBonus', multiplier: 0.02 },
  achievementHunter3: { effect: 'achievementBonus', multiplier: 0.03 },

  // === TIME-BASED BONUSES ===
  earlyBird: { effect: 'timeBonus', multiplier: 1.5 },
  nightOwl: { effect: 'timeBonus', multiplier: 1.25 },
  marathonRunner: { effect: 'timeBonus', multiplier: 2 },
  dedication: { effect: 'timeBonus', multiplier: 3 },

  // === RARE CANDY ===
  rareCandy1: { effect: 'rareCandyBonus', multiplier: 1.25 },
  rareCandy2: { effect: 'rareCandyBonus', multiplier: 1.5 },
  rareCandy3: { effect: 'rareCandyBonus', multiplier: 2 },
  legendaryCandy: { effect: 'rareCandyBonus', multiplier: 3 },
  mythicalCandy: { effect: 'rareCandyBonus', multiplier: 6 },

  // === BUILDING COUNT BONUSES ===
  buildingMaster1: { effect: 'buildingCountBonus', multiplier: 0.01 },
  buildingMaster2: { effect: 'buildingCountBonus', multiplier: 0.02 },
  buildingMaster3: { effect: 'buildingCountBonus', multiplier: 0.03 },
  buildingTycoon: { effect: 'buildingCountBonus', multiplier: 0.05 },

  // === CLICK COUNT BONUSES ===
  clickMaster1: { effect: 'clickCountBonus', multiplier: 0.01 },
  clickMaster2: { effect: 'clickCountBonus', multiplier: 0.02 },
  clickMaster3: { effect: 'clickCountBonus', multiplier: 0.03 },
  clickLegend: { effect: 'clickCountBonus', multiplier: 0.05 },

  // === SEASONAL/SPECIAL ===
  valentine: { effect: 'seasonalBonus', multiplier: 1.14 },
  halloween: { effect: 'seasonalBonus', multiplier: 1.31 },
  christmas: { effect: 'seasonalBonus', multiplier: 1.25 },
  newYear: { effect: 'seasonalBonus', multiplier: 2 },
  birthday: { effect: 'seasonalBonus', multiplier: 1.5 },

  // === MULTIPLIER STACK ===
  doubleDouble: { effect: 'multiplierStack', multiplier: 1.25 },
  tripleTriple: { effect: 'multiplierStack', multiplier: 1.33 },
  quadruple: { effect: 'multiplierStack', multiplier: 1.25 },
  multiplierMaster: { effect: 'multiplierStack', multiplier: 1.5 },

  // === EXPERIMENTAL ===
  experiment1: { effect: 'experimental', multiplier: 1.2 },
  experiment2: { effect: 'experimental', multiplier: 1.1 },
  experiment3: { effect: 'experimental', multiplier: 1.01 },
  experiment4: { effect: 'experimental', multiplier: 1.5 },
  experiment5: { effect: 'experimental', multiplier: 2 },

  // === BONUS ROUND ===
  bonusRound1: { effect: 'bonusRound', multiplier: 1.1 },
  bonusRound2: { effect: 'bonusRound', multiplier: 1.15 },
  bonusRound3: { effect: 'bonusRound', multiplier: 1.2 },
  jackpot: { effect: 'bonusRound', multiplier: 1.5 },

  // === CHAIN REACTIONS ===
  chainReaction1: { effect: 'chainBonus', multiplier: 1.1 },
  chainReaction2: { effect: 'chainBonus', multiplier: 1.15 },
  chainReaction3: { effect: 'chainBonus', multiplier: 1.2 },
  chainMaster: { effect: 'chainBonus', multiplier: 1.3 },

  // === TEMPO ===
  candyRhythm1: { effect: 'tempo', multiplier: 1.05 },
  candyRhythm2: { effect: 'tempo', multiplier: 1.08 },
  sweetBeat: { effect: 'tempo', multiplier: 1.12 },
  sugarSymphony: { effect: 'tempo', multiplier: 1.18 },

  // === LEGACY ===
  ancientSecret1: { effect: 'legacy', multiplier: 1.25 },
  ancientSecret2: { effect: 'legacy', multiplier: 1.35 },
  forgottenWisdom: { effect: 'legacy', multiplier: 1.5 },
  eternalKnowledge: { effect: 'legacy', multiplier: 1.75 },

  // === FINAL TIER ===
  sweetDreams: { effect: 'dreamProduction', multiplier: 1.1 },
  candyWisdom: { effect: 'wisdom', multiplier: 1.15 },
  sugarRush: { effect: 'rushBonus', multiplier: 1.25 },
  candyMeditation: { effect: 'meditation', multiplier: 1.2 },
  sweetHarmony: { effect: 'harmony', multiplier: 1.3 },
  candyEnlightenment: { effect: 'enlightenment', multiplier: 2 },
  sweetEternity: { effect: 'eternity', multiplier: 10 },
  candyOmega: { effect: 'omega', multiplier: 1000 },
  candyNirvana: { effect: 'nirvana', multiplier: 15 },
  sweetZen: { effect: 'zen', multiplier: 25 },
  sugarBuddha: { effect: 'buddha', multiplier: 50 },
  candyTao: { effect: 'tao', multiplier: 100 },
  cosmicResonance: { effect: 'cosmic', multiplier: 3 },
  dimensionalRift: { effect: 'dimensional', multiplier: 5 },
  realityBreak: { effect: 'reality', multiplier: 8 },
  existentialPower: { effect: 'existential', multiplier: 12 },
  absoluteCandy: { effect: 'absolute', multiplier: 20 },
};
