import React, { useState, useEffect } from "react";
import { 
  Trophy, 
  Flame, 
  Target, 
  User, 
  Play, 
  CheckCircle2, 
  ChevronRight,
  BarChart3,
  Dumbbell
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { WORKOUTS, MISSIONS } from "./constants";
import { Rank, UserStats, getRank, getRankInfo, Workout } from "./types";
import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export default function App() {
  const [view, setView] = useState<"dashboard" | "workouts" | "missions" | "progress" | "plan" | "login">("login");
  const [activeWorkout, setActiveWorkout] = useState<Workout | null>(null);
  
  // Load initial stats from localStorage or use defaults
  const [stats, setStats] = useState<UserStats>(() => {
    const saved = localStorage.getItem("fitquest_stats");
    return saved ? JSON.parse(saved) : {
      xp: 0,
      level: 1,
      rank: Rank.BRONZE,
      streak: 0,
      totalWorkouts: 0,
      highestStreak: 0,
    };
  });

  // Load plan data from localStorage or use defaults
  const [planData, setPlanData] = useState(() => {
    const saved = localStorage.getItem("fitquest_plan");
    return saved ? JSON.parse(saved) : {
      weight: 70,
      height: 175,
      goal: "lose-weight"
    };
  });

  // Load missions from localStorage or use defaults
  const [missions, setMissions] = useState(() => {
    const saved = localStorage.getItem("fitquest_missions");
    return saved ? JSON.parse(saved) : MISSIONS;
  });

  // Save stats to localStorage whenever they change
  useEffect(() => {
    localStorage.setItem("fitquest_stats", JSON.stringify(stats));
  }, [stats]);

  // Save plan data to localStorage whenever it changes
  useEffect(() => {
    localStorage.setItem("fitquest_plan", JSON.stringify(planData));
  }, [planData]);

  // Save missions to localStorage whenever they change
  useEffect(() => {
    localStorage.setItem("fitquest_missions", JSON.stringify(missions));
  }, [missions]);

  const rankInfo = getRankInfo(stats.xp);

  const completeWorkout = (xp: number) => {
    const now = new Date();
    const today = now.toISOString().split('T')[0];
    const lastDate = stats.lastWorkoutDate;

    let newStreak = stats.streak;
    if (!lastDate) {
      newStreak = 1;
    } else {
      const last = new Date(lastDate);
      const yesterday = new Date(now);
      yesterday.setDate(yesterday.getDate() - 1);
      const yesterdayStr = yesterday.toISOString().split('T')[0];

      if (lastDate === yesterdayStr) {
        newStreak += 1;
      } else if (lastDate !== today) {
        newStreak = 1;
      }
    }

    setStats(prev => ({
      ...prev,
      xp: prev.xp + xp,
      totalWorkouts: prev.totalWorkouts + 1,
      streak: newStreak,
      highestStreak: Math.max(prev.highestStreak, newStreak),
      lastWorkoutDate: today
    }));

    // Check for missions
    setMissions(prev => prev.map(m => {
      if (m.id === "daily-1" && !m.isCompleted) {
        return { ...m, canClaim: true };
      }
      return m;
    }));
  };

  const claimMission = (missionId: string) => {
    const mission = missions.find(m => m.id === missionId);
    if (mission && mission.canClaim && !mission.isCompleted) {
      setStats(prev => ({ ...prev, xp: prev.xp + mission.xpReward }));
      setMissions(prev => prev.map(m => m.id === missionId ? { ...m, isCompleted: true, canClaim: false } : m));
    }
  };

  const getPlanRecommendation = () => {
    const bmi = planData.weight / ((planData.height / 100) ** 2);
    let level = "Beginner";
    let focus = "Kardio";

    if (planData.goal === "build-muscle") {
      level = bmi < 25 ? "Intermediate" : "Beginner";
      focus = "Latihan Beban";
    } else if (planData.goal === "lose-weight") {
      level = bmi > 30 ? "Beginner" : "Intermediate";
      focus = "Kardio Intensitas Tinggi";
    } else {
      level = "Intermediate";
      focus = "Keseimbangan & Fleksibilitas";
    }

    return { level, focus, bmi: bmi.toFixed(1) };
  };

  const recommendation = getPlanRecommendation();

  const requestNotificationPermission = async () => {
    if ("Notification" in window) {
      const permission = await Notification.requestPermission();
      if (permission === "granted") {
        new Notification("FitQuest Active!", {
          body: "Notifikasi motivasi diaktifkan. Ayo bakar kalori!",
          icon: "https://picsum.photos/seed/fitquest/100/100"
        });
      }
    }
  };

  return (
    <div className="min-h-screen bg-dark-bg text-gray-100 pb-24">
      <AnimatePresence mode="wait">
        {view === "login" ? (
          <motion.div
            key="login"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="min-h-screen flex flex-col items-center justify-center p-6 text-center space-y-8"
          >
            <div className="w-20 h-20 bg-neon-emerald rounded-2xl flex items-center justify-center shadow-[0_0_30px_rgba(16,185,129,0.5)] mb-4">
              <Dumbbell className="text-black" size={40} />
            </div>
            <div className="space-y-2">
              <h1 className="text-4xl font-display font-bold tracking-tighter neon-text">FITQUEST</h1>
              <p className="text-gray-500 max-w-xs mx-auto">Ubah olahraga menjadi petualangan epik. Dapatkan XP, naik Rank, dan jadilah Mythic!</p>
            </div>
            
            <div className="w-full max-w-sm space-y-4">
              <button 
                onClick={() => {
                  setView("dashboard");
                  requestNotificationPermission();
                }}
                className="w-full neon-button flex items-center justify-center gap-3"
              >
                <Play fill="currentColor" size={20} />
                Mulai Petualangan
              </button>
              <p className="text-[10px] text-gray-600 uppercase tracking-widest">By zidni.hikam1@gmail.com</p>
            </div>
          </motion.div>
        ) : (
          <>
            {/* Header */}
            <header className="p-6 flex justify-between items-center border-b border-white/5 bg-dark-card/50 backdrop-blur-md sticky top-0 z-50">
              <div className="flex items-center gap-2">
                <div className="w-10 h-10 bg-neon-emerald rounded-lg flex items-center justify-center shadow-[0_0_15px_rgba(16,185,129,0.5)]">
                  <Dumbbell className="text-black" size={24} />
                </div>
                <h1 className="text-xl font-display font-bold tracking-tight neon-text">FITQUEST</h1>
              </div>
              <div className="flex items-center gap-4">
                <div className="flex items-center gap-1 bg-white/5 px-3 py-1.5 rounded-full border border-white/10">
                  <Flame className="text-orange-500" size={18} fill="currentColor" />
                  <span className="font-bold">{stats.streak}</span>
                </div>
                <button 
                  onClick={() => setView("plan")}
                  className="w-10 h-10 rounded-full bg-neon-violet/20 border border-neon-violet/50 flex items-center justify-center hover:bg-neon-violet/30 transition-colors"
                >
                  <User size={20} className="text-neon-violet" />
                </button>
              </div>
            </header>

            <main className="p-6 max-w-2xl mx-auto">
              <AnimatePresence mode="wait">
                {view === "dashboard" && (
                  <motion.div
                    key="dashboard"
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -20 }}
                    className="space-y-6"
                  >
                    {/* Rank Card */}
                    <div className="bg-dark-card p-6 rounded-2xl neon-border relative overflow-hidden">
                      <div className="absolute top-0 right-0 w-32 h-32 bg-neon-emerald/10 blur-3xl -mr-16 -mt-16 rounded-full" />
                      <div className="flex items-center gap-4 mb-6">
                        <div className="w-16 h-16 bg-white/5 rounded-2xl flex items-center justify-center border border-white/10">
                          <Trophy className="text-yellow-500" size={32} />
                        </div>
                        <div>
                          <p className="text-sm text-gray-400 uppercase tracking-widest font-medium">Current Rank</p>
                          <h2 className="text-2xl font-display font-bold text-white">{rankInfo.currentRank}</h2>
                        </div>
                      </div>
                      
                      <div className="space-y-2">
                        <div className="flex justify-between text-sm mb-1">
                          <span className="text-gray-400">XP Progress</span>
                          <span className="text-neon-emerald font-bold">{stats.xp} XP</span>
                        </div>
                        <div className="h-3 bg-white/5 rounded-full overflow-hidden border border-white/5">
                          <motion.div 
                            initial={{ width: 0 }}
                            animate={{ width: `${rankInfo.progress}%` }}
                            className="h-full bg-gradient-to-r from-neon-emerald to-emerald-400 shadow-[0_0_10px_rgba(16,185,129,0.5)]"
                          />
                        </div>
                        {rankInfo.nextRank ? (
                          <p className="text-[10px] text-gray-500 text-right uppercase tracking-tighter">
                            Next Rank: {rankInfo.nextRank} ({rankInfo.nextThreshold} XP)
                          </p>
                        ) : (
                          <p className="text-[10px] text-neon-emerald text-right uppercase tracking-tighter">
                            MAX RANK ACHIEVED!
                          </p>
                        )}
                      </div>
                    </div>

                    {/* Quick Actions */}
                    <div className="grid grid-cols-2 gap-4">
                      <button 
                        onClick={() => setView("workouts")}
                        className="bg-dark-card p-4 rounded-xl border border-white/5 flex flex-col items-center gap-2 hover:bg-white/5 transition-colors"
                      >
                        <div className="w-12 h-12 bg-neon-emerald/10 rounded-full flex items-center justify-center">
                          <Play className="text-neon-emerald" fill="currentColor" size={20} />
                        </div>
                        <span className="font-medium">Mulai Workout</span>
                      </button>
                      <button 
                        onClick={() => setView("missions")}
                        className="bg-dark-card p-4 rounded-xl border border-white/5 flex flex-col items-center gap-2 hover:bg-white/5 transition-colors"
                      >
                        <div className="w-12 h-12 bg-neon-violet/10 rounded-full flex items-center justify-center">
                          <Target className="text-neon-violet" size={20} />
                        </div>
                        <span className="font-medium">Misi Harian</span>
                      </button>
                    </div>

                    {/* Daily Missions Preview */}
                    <div className="space-y-4">
                      <div className="flex justify-between items-center">
                        <h3 className="font-display font-bold text-lg">Misi Hari Ini</h3>
                        <button onClick={() => setView("missions")} className="text-neon-emerald text-sm font-medium flex items-center gap-1">
                          Lihat Semua <ChevronRight size={16} />
                        </button>
                      </div>
                      <div className="space-y-3">
                        {missions.slice(0, 2).map(mission => (
                          <div key={mission.id} className="bg-dark-card p-4 rounded-xl border border-white/5 flex items-center justify-between">
                            <div className="flex items-center gap-3">
                              <div className="w-8 h-8 rounded-full border border-white/10 flex items-center justify-center">
                                {mission.isCompleted ? <CheckCircle2 className="text-neon-emerald" size={18} /> : <div className="w-2 h-2 rounded-full bg-gray-600" />}
                              </div>
                              <div>
                                <p className="font-medium text-sm">{mission.title}</p>
                                <p className="text-xs text-gray-500">+{mission.xpReward} XP</p>
                              </div>
                            </div>
                            {mission.canClaim && !mission.isCompleted && (
                              <button 
                                onClick={() => claimMission(mission.id)}
                                className="text-[10px] font-bold uppercase tracking-widest px-3 py-1 rounded-full bg-neon-emerald text-black shadow-[0_0_10px_rgba(16,185,129,0.3)] hover:scale-105 transition-all"
                              >
                                Claim
                              </button>
                            )}
                          </div>
                        ))}
                      </div>
                    </div>
                  </motion.div>
                )}

                {view === "workouts" && (
                  <motion.div
                    key="workouts"
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -20 }}
                    className="space-y-6"
                  >
                    <div className="flex items-center gap-4 mb-2">
                      <button onClick={() => setView("dashboard")} className="p-2 bg-white/5 rounded-lg border border-white/10">
                        <ChevronRight className="rotate-180" size={20} />
                      </button>
                      <h2 className="text-2xl font-display font-bold">Pilih Latihan</h2>
                    </div>

                    <div className="grid gap-4">
                      {WORKOUTS.map(workout => (
                        <div 
                          key={workout.id} 
                          className="bg-dark-card rounded-2xl border border-white/5 overflow-hidden hover:border-neon-emerald/30 transition-all group cursor-pointer"
                          onClick={() => setActiveWorkout(workout)}
                        >
                          <div className="h-32 bg-gray-800 relative overflow-hidden">
                            <img 
                              src={workout.illustration} 
                              alt={workout.name}
                              className="w-full h-full object-cover opacity-50 group-hover:scale-110 transition-transform duration-500"
                              referrerPolicy="no-referrer"
                            />
                            <div className="absolute inset-0 bg-gradient-to-t from-dark-card to-transparent" />
                            <div className="absolute bottom-4 left-4">
                              <span className="text-[10px] font-bold uppercase tracking-widest bg-neon-emerald text-black px-2 py-0.5 rounded">
                                {workout.category}
                              </span>
                            </div>
                          </div>
                          <div className="p-4 flex justify-between items-center">
                            <div>
                              <h3 className="font-bold text-lg">{workout.name}</h3>
                              <p className="text-xs text-gray-500">{workout.duration} Detik • +{workout.xp} XP</p>
                            </div>
                            <div className="w-10 h-10 rounded-full bg-white/5 flex items-center justify-center group-hover:bg-neon-emerald group-hover:text-black transition-colors">
                              <Play size={20} fill="currentColor" />
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </motion.div>
                )}

                {view === "progress" && (
                  <motion.div
                    key="progress"
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -20 }}
                    className="space-y-6"
                  >
                    <div className="flex items-center gap-4 mb-2">
                      <button onClick={() => setView("dashboard")} className="p-2 bg-white/5 rounded-lg border border-white/10">
                        <ChevronRight className="rotate-180" size={20} />
                      </button>
                      <h2 className="text-2xl font-display font-bold">Statistik Kamu</h2>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      <div className="bg-dark-card p-6 rounded-2xl border border-white/5 flex flex-col items-center gap-2">
                        <Trophy className="text-neon-emerald" size={32} />
                        <p className="text-2xl font-bold">{stats.xp}</p>
                        <p className="text-xs text-gray-500 uppercase tracking-widest">Total XP</p>
                      </div>
                      <div className="bg-dark-card p-6 rounded-2xl border border-white/5 flex flex-col items-center gap-2">
                        <Dumbbell className="text-neon-violet" size={32} />
                        <p className="text-2xl font-bold">{stats.totalWorkouts}</p>
                        <p className="text-xs text-gray-500 uppercase tracking-widest">Workout Selesai</p>
                      </div>
                      <div className="bg-dark-card p-6 rounded-2xl border border-white/5 flex flex-col items-center gap-2">
                        <Flame className="text-orange-500" size={32} />
                        <p className="text-2xl font-bold">{stats.streak}</p>
                        <p className="text-xs text-gray-500 uppercase tracking-widest">Streak Saat Ini</p>
                      </div>
                      <div className="bg-dark-card p-6 rounded-2xl border border-white/5 flex flex-col items-center gap-2">
                        <Target className="text-blue-500" size={32} />
                        <p className="text-2xl font-bold">{stats.highestStreak}</p>
                        <p className="text-xs text-gray-500 uppercase tracking-widest">Streak Tertinggi</p>
                      </div>
                    </div>

                    <div className="bg-dark-card p-6 rounded-2xl border border-white/5">
                      <h3 className="font-bold mb-4">Aktivitas Terakhir</h3>
                      <div className="space-y-4">
                        {[1, 2, 3].map(i => (
                          <div key={i} className="flex items-center justify-between py-2 border-b border-white/5 last:border-0">
                            <div className="flex items-center gap-3">
                              <div className="w-10 h-10 bg-white/5 rounded-lg flex items-center justify-center">
                                <Dumbbell size={18} className="text-gray-400" />
                              </div>
                              <div>
                                <p className="font-medium">Push Up Session</p>
                                <p className="text-[10px] text-gray-500 uppercase">20 Mar 2026</p>
                              </div>
                            </div>
                            <span className="text-neon-emerald font-bold">+50 XP</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  </motion.div>
                )}

                {view === "plan" && (
                  <motion.div
                    key="plan"
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -20 }}
                    className="space-y-6"
                  >
                    <div className="flex items-center gap-4 mb-2">
                      <button onClick={() => setView("dashboard")} className="p-2 bg-white/5 rounded-lg border border-white/10">
                        <ChevronRight className="rotate-180" size={20} />
                      </button>
                      <h2 className="text-2xl font-display font-bold">Personal Plan</h2>
                    </div>

                    <div className="bg-dark-card p-6 rounded-2xl border border-white/5 space-y-6">
                      <div className="space-y-4">
                        <div>
                          <label className="text-xs text-gray-500 uppercase tracking-widest block mb-2">Berat Badan (kg)</label>
                          <input 
                            type="number" 
                            value={planData.weight}
                            onChange={(e) => setPlanData({...planData, weight: parseInt(e.target.value)})}
                            className="w-full bg-white/5 border border-white/10 rounded-xl p-4 focus:border-neon-emerald outline-none transition-colors"
                          />
                        </div>
                        <div>
                          <label className="text-xs text-gray-500 uppercase tracking-widest block mb-2">Tinggi Badan (cm)</label>
                          <input 
                            type="number" 
                            value={planData.height}
                            onChange={(e) => setPlanData({...planData, height: parseInt(e.target.value)})}
                            className="w-full bg-white/5 border border-white/10 rounded-xl p-4 focus:border-neon-emerald outline-none transition-colors"
                          />
                        </div>
                        <div>
                          <label className="text-xs text-gray-500 uppercase tracking-widest block mb-2">Tujuan Utama</label>
                          <select 
                            value={planData.goal}
                            onChange={(e) => setPlanData({...planData, goal: e.target.value})}
                            className="w-full bg-white/5 border border-white/10 rounded-xl p-4 focus:border-neon-emerald outline-none transition-colors appearance-none"
                          >
                            <option value="lose-weight">Menurunkan Berat Badan</option>
                            <option value="build-muscle">Membangun Otot</option>
                            <option value="stay-fit">Menjaga Kebugaran</option>
                          </select>
                        </div>
                      </div>

                      <button 
                        onClick={() => setView("dashboard")}
                        className="w-full neon-button"
                      >
                        Simpan & Generate Plan
                      </button>
                    </div>

                    <div className="p-4 bg-neon-violet/10 border border-neon-violet/30 rounded-xl space-y-2">
                      <p className="text-sm text-neon-violet leading-relaxed">
                        <strong>BMI Kamu:</strong> {recommendation.bmi}
                      </p>
                      <p className="text-sm text-neon-violet leading-relaxed">
                        <strong>Rekomendasi:</strong> Level <strong>{recommendation.level}</strong> dengan fokus pada <strong>{recommendation.focus}</strong>.
                      </p>
                    </div>
                  </motion.div>
                )}

                {view === "missions" && (
                  <motion.div
                    key="missions"
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -20 }}
                    className="space-y-6"
                  >
                    <div className="flex items-center gap-4 mb-2">
                      <button onClick={() => setView("dashboard")} className="p-2 bg-white/5 rounded-lg border border-white/10">
                        <ChevronRight className="rotate-180" size={20} />
                      </button>
                      <h2 className="text-2xl font-display font-bold">Misi & Quest</h2>
                    </div>

                    <div className="space-y-6">
                      <div>
                        <h3 className="text-xs text-gray-500 uppercase tracking-widest mb-4">Misi Harian</h3>
                        <div className="space-y-3">
                          {missions.filter(m => m.type === "daily").map(mission => (
                            <div key={mission.id} className="bg-dark-card p-4 rounded-xl border border-white/5 flex items-center justify-between">
                              <div className="flex items-center gap-3">
                                <div className="w-10 h-10 bg-white/5 rounded-lg flex items-center justify-center">
                                  {mission.isCompleted ? <CheckCircle2 className="text-neon-emerald" size={20} /> : <Target className="text-neon-emerald" size={20} />}
                                </div>
                                <div>
                                  <p className="font-medium">{mission.title}</p>
                                  <p className="text-xs text-gray-500">{mission.description}</p>
                                </div>
                              </div>
                              {mission.canClaim && !mission.isCompleted ? (
                                <button 
                                  onClick={() => claimMission(mission.id)}
                                  className="text-[10px] font-bold uppercase tracking-widest px-3 py-1 rounded-full bg-neon-emerald text-black shadow-[0_0_10px_rgba(16,185,129,0.3)] hover:scale-105 transition-all"
                                >
                                  Claim
                                </button>
                              ) : (
                                <span className={cn("text-sm font-bold", mission.isCompleted ? "text-gray-600" : "text-neon-emerald")}>
                                  +{mission.xpReward} XP
                                </span>
                              )}
                            </div>
                          ))}
                        </div>
                      </div>

                      <div>
                        <h3 className="text-xs text-gray-500 uppercase tracking-widest mb-4">Misi Mingguan</h3>
                        <div className="space-y-3">
                          {missions.filter(m => m.type === "weekly").map(mission => (
                            <div key={mission.id} className="bg-dark-card p-4 rounded-xl border border-white/5 flex items-center justify-between">
                              <div className="flex items-center gap-3">
                                <div className="w-10 h-10 bg-white/5 rounded-lg flex items-center justify-center">
                                  {mission.isCompleted ? <CheckCircle2 className="text-neon-violet" size={20} /> : <Trophy className="text-neon-violet" size={20} />}
                                </div>
                                <div>
                                  <p className="font-medium">{mission.title}</p>
                                  <p className="text-xs text-gray-500">{mission.description}</p>
                                </div>
                              </div>
                              {mission.canClaim && !mission.isCompleted ? (
                                <button 
                                  onClick={() => claimMission(mission.id)}
                                  className="text-[10px] font-bold uppercase tracking-widest px-3 py-1 rounded-full bg-neon-violet text-black shadow-[0_0_10px_rgba(139,92,246,0.3)] hover:scale-105 transition-all"
                                >
                                  Claim
                                </button>
                              ) : (
                                <span className={cn("text-sm font-bold", mission.isCompleted ? "text-gray-600" : "text-neon-violet")}>
                                  +{mission.xpReward} XP
                                </span>
                              )}
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </main>

            {/* Bottom Navigation */}
            <nav className="fixed bottom-0 left-0 right-0 p-4 bg-dark-bg/80 backdrop-blur-xl border-t border-white/5 z-50">
              <div className="max-w-md mx-auto flex justify-around items-center">
                <button 
                  onClick={() => setView("dashboard")}
                  className={cn(
                    "p-3 rounded-2xl transition-all",
                    view === "dashboard" ? "bg-neon-emerald/10 text-neon-emerald" : "text-gray-500"
                  )}
                >
                  <Trophy size={24} />
                </button>
                <button 
                  onClick={() => setView("workouts")}
                  className={cn(
                    "p-3 rounded-2xl transition-all",
                    view === "workouts" ? "bg-neon-emerald/10 text-neon-emerald" : "text-gray-500"
                  )}
                >
                  <Dumbbell size={24} />
                </button>
                <button 
                  onClick={() => setView("missions")}
                  className={cn(
                    "p-3 rounded-2xl transition-all",
                    view === "missions" ? "bg-neon-emerald/10 text-neon-emerald" : "text-gray-500"
                  )}
                >
                  <Target size={24} />
                </button>
                <button 
                  onClick={() => setView("progress")}
                  className={cn(
                    "p-3 rounded-2xl transition-all",
                    view === "progress" ? "bg-neon-emerald/10 text-neon-emerald" : "text-gray-500"
                  )}
                >
                  <BarChart3 size={24} />
                </button>
              </div>
            </nav>
          </>
        )}
      </AnimatePresence>

      {/* Workout Modal (Anti-Cheat) */}
      <AnimatePresence>
        {activeWorkout && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[100] bg-dark-bg flex flex-col"
          >
            <WorkoutSession 
              workout={activeWorkout} 
              onClose={() => setActiveWorkout(null)}
              onComplete={(xp) => {
                completeWorkout(xp);
                setActiveWorkout(null);
              }}
            />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

function WorkoutSession({ workout, onClose, onComplete }: { 
  workout: Workout, 
  onClose: () => void,
  onComplete: (xp: number) => void
}) {
  const [timeLeft, setTimeLeft] = useState(workout.duration);
  const [isFinished, setIsFinished] = useState(false);
  const [showQuiz, setShowQuiz] = useState(false);

  const [quizError, setQuizError] = useState(false);

  useEffect(() => {
    if (timeLeft > 0 && !isFinished) {
      const timer = setTimeout(() => setTimeLeft(timeLeft - 1), 1000);
      return () => clearTimeout(timer);
    } else if (timeLeft === 0) {
      setIsFinished(true);
    }
  }, [timeLeft, isFinished]);

  return (
    <div className="flex-1 flex flex-col p-6">
      <div className="flex justify-between items-center mb-8">
        <button onClick={onClose} className="p-2 bg-white/5 rounded-lg border border-white/10">
          <ChevronRight className="rotate-180" size={20} />
        </button>
        <h2 className="font-display font-bold text-xl uppercase tracking-widest">{workout.name}</h2>
        <div className="w-10" />
      </div>

      <div className="flex-1 flex flex-col items-center justify-center space-y-12">
        {/* Timer Circle */}
        <div className="relative w-64 h-64 flex items-center justify-center">
          <svg className="w-full h-full -rotate-90">
            <circle
              cx="128"
              cy="128"
              r="120"
              stroke="currentColor"
              strokeWidth="8"
              fill="transparent"
              className="text-white/5"
            />
            <motion.circle
              cx="128"
              cy="128"
              r="120"
              stroke="currentColor"
              strokeWidth="8"
              fill="transparent"
              strokeDasharray="754"
              initial={{ strokeDashoffset: 754 }}
              animate={{ strokeDashoffset: 754 - (754 * (workout.duration - timeLeft)) / workout.duration }}
              className="text-neon-emerald"
            />
          </svg>
          <div className="absolute flex flex-col items-center">
            <span className="text-6xl font-display font-bold">{timeLeft}</span>
            <span className="text-sm text-gray-500 uppercase tracking-widest">Detik</span>
          </div>
        </div>

        <div className="text-center space-y-4 max-w-sm">
          <p className="text-gray-400 leading-relaxed">
            {workout.description}
          </p>
          <div className="flex flex-wrap justify-center gap-2">
            {workout.muscles.map(m => (
              <span key={m} className="text-[10px] font-bold uppercase tracking-widest bg-white/5 border border-white/10 px-3 py-1 rounded-full">
                {m}
              </span>
            ))}
          </div>
        </div>
      </div>

      <div className="p-6">
        {!isFinished ? (
          <button disabled className="w-full py-4 rounded-xl bg-gray-800 text-gray-500 font-bold uppercase tracking-widest cursor-not-allowed">
            Selesaikan Gerakan...
          </button>
        ) : !showQuiz ? (
          <motion.button 
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            onClick={() => setShowQuiz(true)}
            className="w-full neon-button"
          >
            Selesai! Ambil Reward
          </motion.button>
        ) : (
          <div className="space-y-4">
            <p className="text-center font-bold text-neon-violet">KUIS ANTI-CHEAT: Otot apa yang dilatih?</p>
            {quizError && (
              <motion.p 
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                className="text-center text-red-500 text-xs uppercase tracking-widest"
              >
                Jawaban salah! Coba lagi.
              </motion.p>
            )}
            <div className="grid grid-cols-2 gap-3">
              {["Chest", "Abs", "Legs", "Full Body"].map(opt => (
                <button 
                  key={opt}
                  onClick={() => {
                    if (opt === workout.correctMuscle) {
                      onComplete(workout.xp);
                    } else {
                      setQuizError(true);
                      setTimeout(() => setQuizError(false), 2000);
                    }
                  }}
                  className="p-4 bg-dark-card border border-white/10 rounded-xl hover:border-neon-emerald transition-colors"
                >
                  {opt}
                </button>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
