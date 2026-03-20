export enum Rank {
  BRONZE = "Bronze",
  SILVER = "Silver",
  GOLD = "Gold",
  PLATINUM = "Platinum",
  DIAMOND = "Diamond",
  MYTHIC = "Mythic",
}

export interface UserStats {
  xp: number;
  level: number;
  rank: Rank;
  streak: number;
  totalWorkouts: number;
  highestStreak: number;
  lastWorkoutDate?: string;
}

export interface Workout {
  id: string;
  name: string;
  description: string;
  xp: number;
  duration: number; // in seconds
  category: string;
  illustration: string;
  muscles: string[];
  correctMuscle: string;
}

export interface Mission {
  id: string;
  title: string;
  description: string;
  xpReward: number;
  isCompleted: boolean;
  canClaim?: boolean;
  type: "daily" | "weekly";
}

export const RANK_THRESHOLDS = {
  [Rank.BRONZE]: 0,
  [Rank.SILVER]: 1000,
  [Rank.GOLD]: 3000,
  [Rank.PLATINUM]: 7000,
  [Rank.DIAMOND]: 15000,
  [Rank.MYTHIC]: 30000,
};

export const getRank = (xp: number): Rank => {
  if (xp >= RANK_THRESHOLDS[Rank.MYTHIC]) return Rank.MYTHIC;
  if (xp >= RANK_THRESHOLDS[Rank.DIAMOND]) return Rank.DIAMOND;
  if (xp >= RANK_THRESHOLDS[Rank.PLATINUM]) return Rank.PLATINUM;
  if (xp >= RANK_THRESHOLDS[Rank.GOLD]) return Rank.GOLD;
  if (xp >= RANK_THRESHOLDS[Rank.SILVER]) return Rank.SILVER;
  return Rank.BRONZE;
};

export const getRankInfo = (xp: number) => {
  const currentRank = getRank(xp);
  const ranks = Object.values(Rank);
  const currentIndex = ranks.indexOf(currentRank);
  const nextRank = ranks[currentIndex + 1] || null;
  
  const currentThreshold = RANK_THRESHOLDS[currentRank];
  const nextThreshold = nextRank ? RANK_THRESHOLDS[nextRank] : currentThreshold;
  
  const progress = nextRank 
    ? ((xp - currentThreshold) / (nextThreshold - currentThreshold)) * 100 
    : 100;
    
  return {
    currentRank,
    nextRank,
    nextThreshold,
    progress: Math.min(Math.max(progress, 0), 100)
  };
};
