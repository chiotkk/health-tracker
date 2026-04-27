"use client";

import { useLiveQuery } from "dexie-react-hooks";
import { db } from "@/lib/db";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { format } from "date-fns";

export default function Home() {
  const todayStr = format(new Date(), "yyyy-MM-dd");
  
  const todayMeals = useLiveQuery(() => db.mealLogs.where("localDate").equals(todayStr).toArray());
  const todaySymptoms = useLiveQuery(() => db.symptomLogs.where("localDate").equals(todayStr).toArray());
  const todayBowels = useLiveQuery(() => db.bowelLogs.where("localDate").equals(todayStr).toArray());

  const totalCalories = todayMeals?.reduce((sum, meal) => sum + meal.totalCalories, 0) || 0;
  const totalProtein = todayMeals?.reduce((sum, meal) => sum + meal.totalProtein, 0) || 0;
  const totalCarbs = todayMeals?.reduce((sum, meal) => sum + meal.totalCarbs, 0) || 0;
  const totalFat = todayMeals?.reduce((sum, meal) => sum + meal.totalFat, 0) || 0;

  return (
    <div className="pt-8 pb-20 px-4 max-w-xl mx-auto space-y-6 md:px-0">
      <header className="flex justify-between items-end mb-2">
        <div>
          <h1 className="text-3xl font-semibold tracking-tight text-[#1A3026]">Observation Deck</h1>
          <p className="text-sm text-[#6A7B73] font-medium uppercase tracking-wider">{format(new Date(), "EEEE, MMM d")}</p>
        </div>
      </header>

      <div className="grid grid-cols-2 gap-4">
        <Link href="/meals" className="group">
          <Button variant="outline" className="w-full h-32 bg-white border border-[#E2E8E5] rounded-3xl flex flex-col items-center justify-center gap-3 shadow-sm hover:border-[#2D5A43] hover:bg-[#F9FAF9] transition-all">
            <div className="w-12 h-12 bg-[#F0F4F2] rounded-full flex items-center justify-center group-hover:scale-110 transition-transform">
              <span className="text-xl">📸</span>
            </div>
            <span className="text-xs font-bold uppercase tracking-wider text-[#2D5A43]">Log Meal</span>
          </Button>
        </Link>
        <Link href="/symptoms">
          <Button variant="outline" className="w-full h-32 bg-[#F27D26] text-white border-none rounded-3xl flex flex-col items-center justify-center gap-3 shadow-lg shadow-orange-200 hover:bg-[#F27D26]/90 transition-all">
            <div className="w-12 h-12 bg-white/20 rounded-full flex items-center justify-center">
              <span className="text-xl">😣</span>
            </div>
            <span className="text-xs font-bold uppercase tracking-wider text-white">Log Symptom</span>
          </Button>
        </Link>
        <Link href="/bowel">
          <Button variant="outline" className="w-full h-32 bg-[#4A4A4A] text-white border-none rounded-3xl flex flex-col items-center justify-center gap-3 shadow-lg hover:bg-[#4A4A4A]/90 transition-all">
            <div className="w-12 h-12 bg-white/10 rounded-full flex items-center justify-center">
               <span className="text-xl font-mono">B</span>
            </div>
            <span className="text-xs font-bold uppercase tracking-wider text-white">Log Bowel</span>
          </Button>
        </Link>
        <Link href="/experiments" className="group">
          <Button variant="outline" className="w-full h-32 bg-white border border-[#E2E8E5] rounded-3xl flex flex-col items-center justify-center gap-3 shadow-sm hover:bg-[#F9FAF9] transition-all">
            <div className="w-12 h-12 bg-[#E9F2EE] rounded-full flex items-center justify-center group-hover:scale-110 transition-transform">
              <span className="text-xl">🧪</span>
            </div>
            <span className="text-xs font-bold uppercase tracking-wider text-[#2D5A43]">Experiment</span>
          </Button>
        </Link>
      </div>

      <div className="bg-white rounded-3xl p-6 border border-[#E2E8E5] flex flex-col justify-between">
        <div className="flex justify-between items-start mb-4">
          <span className="text-xs font-bold uppercase text-[#6A7B73]">Nutrition Tracker</span>
        </div>
        <div className="flex justify-between items-end mb-6">
          <div className="flex items-baseline gap-2">
            <span className="text-5xl font-light tracking-tighter text-[#1A3026]">{totalCalories}</span>
            <span className="text-lg text-[#6A7B73] font-light">kcal</span>
          </div>
        </div>
        
        <span className="text-[10px] font-bold uppercase text-[#6A7B73] mb-3 block">Macronutrients</span>
        <div className="grid grid-cols-3 gap-2 mb-4">
          <div className="flex flex-col">
            <span className="text-lg font-bold text-[#1A3026]">{totalProtein}g</span>
            <span className="text-[10px] uppercase text-[#6A7B73]">Protein</span>
          </div>
          <div className="flex flex-col">
            <span className="text-lg font-bold text-[#1A3026]">{totalCarbs}g</span>
            <span className="text-[10px] uppercase text-[#6A7B73]">Carbs</span>
          </div>
          <div className="flex flex-col">
            <span className="text-lg font-bold text-[#1A3026]">{totalFat}g</span>
            <span className="text-[10px] uppercase text-[#6A7B73]">Fat</span>
          </div>
        </div>
        
        {totalCalories > 0 && (
          <div className="flex gap-1 h-2 mt-2">
            <div className="h-full bg-[#4A7C63] rounded-l-full" style={{ width: `${Math.max(10, (totalProtein*4/totalCalories)*100)}%` }}></div>
            <div className="h-full bg-[#7BA691]" style={{ width: `${Math.max(10, (totalCarbs*4/totalCalories)*100)}%` }}></div>
            <div className="h-full bg-[#AEC7BB] rounded-r-full" style={{ width: `${Math.max(10, (totalFat*9/totalCalories)*100)}%` }}></div>
          </div>
        )}
      </div>

      <div className="space-y-4 pt-4">
        <div className="flex justify-between items-center">
          <h2 className="text-xs font-bold uppercase text-[#6A7B73] tracking-wider">Recent Logs</h2>
        </div>
        {todayMeals?.length === 0 && todaySymptoms?.length === 0 && todayBowels?.length === 0 && (
          <p className="text-[#A6B2AC] text-sm">Nothing logged yet today.</p>
        )}
        
        {/* Render simple list of logs */}
        <div className="space-y-3">
          {todayMeals?.map((m) => (
            <div key={m.id} className="bg-white rounded-2xl p-4 border border-[#E2E8E5] shadow-sm flex items-center justify-between">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 bg-[#F4F7F5] rounded-xl flex items-center justify-center border border-[#E2E8E5] text-[#2D5A43] text-lg">🍽️</div>
                <div>
                  <div className="font-bold text-sm text-[#1A3026]">{m.description || "Meal"}</div>
                  <div className="text-[11px] font-bold text-[#6A7B73] uppercase tracking-wider">{m.totalCalories} kcal</div>
                </div>
              </div>
              <span className="text-[10px] text-[#A6B2AC] font-bold uppercase">{format(new Date(m.timestamp), "HH:mm")}</span>
            </div>
          ))}
          {todaySymptoms?.map((s) => {
            const activeCount = [s.bloating0to10, s.gas0to10, s.pain0to10, s.reflux0to10, s.nausea0to10].filter(v => v > 0).length;
            const hasWellness = s.energy0to10 > 0 || s.mood0to10 > 0 || s.stress0to10 > 0;
            let summaryText = "";
            if (activeCount > 0) summaryText = `${activeCount} Symptom${activeCount > 1 ? 's' : ''}`;
            if (activeCount > 0 && hasWellness) summaryText += " + ";
            if (hasWellness) summaryText += "Wellness Log";
            if (!summaryText) summaryText = "Empty Log";

            return (
              <div key={s.id} className="bg-white rounded-2xl p-4 border border-[#E2E8E5] shadow-sm flex items-center justify-between">
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 bg-[#FFF7F0] rounded-xl flex items-center justify-center border border-[#FFE7D1] text-[#F27D26] text-xl">😣</div>
                  <div>
                    <div className="font-bold text-sm text-[#1A3026]">Observation Log</div>
                    <div className="text-[11px] font-bold text-[#6A7B73] uppercase tracking-wider">{summaryText}</div>
                  </div>
                </div>
                <span className="text-[10px] text-[#A6B2AC] font-bold uppercase">{format(new Date(s.timestamp), "HH:mm")}</span>
              </div>
            );
          })}
          {todayBowels?.map((b) => (
            <div key={b.id} className="bg-white rounded-2xl p-4 border border-[#E2E8E5] shadow-sm flex items-center justify-between">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 bg-[#E9F2EE] rounded-xl flex items-center justify-center border border-[#AEC7BB] text-[#2D5A43] font-mono text-xl">B</div>
                <div>
                  <div className="font-bold text-sm text-[#1A3026]">Bowel Movement</div>
                  <div className="text-[11px] font-bold text-[#6A7B73] uppercase tracking-wider">Type {b.bristolType1to7}</div>
                </div>
              </div>
              <span className="text-[10px] text-[#A6B2AC] font-bold uppercase">{format(new Date(b.timestamp), "HH:mm")}</span>
            </div>
          ))}
        </div>
      </div>

    </div>
  );
}
