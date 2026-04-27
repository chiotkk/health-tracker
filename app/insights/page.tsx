"use client";

import { useState } from "react";
import { v4 as uuidv4 } from "uuid";
import { db } from "@/lib/db";
import { generateWeeklySummary } from "@/lib/ai-tasks";
import { Button } from "@/components/ui/button";
import { useLiveQuery } from "dexie-react-hooks";
import { Badge } from "@/components/ui/badge";

export default function InsightsPage() {
  const [isGenerating, setIsGenerating] = useState(false);
  
  const insightsLog = useLiveQuery(() => db.insights.orderBy("generatedAt").reverse().limit(5).toArray());
  const activeExperiment = useLiveQuery(() => db.experiments.filter(e => e.status === "active").first());

  const handleGenerate = async () => {
    setIsGenerating(true);
    try {
      const now = Date.now();
      const lastWeek = now - 7 * 24 * 60 * 60 * 1000;
      
      const meals = await db.mealLogs.where("timestamp").above(lastWeek).toArray();
      const symptoms = await db.symptomLogs.where("timestamp").above(lastWeek).toArray();
      const bowels = await db.bowelLogs.where("timestamp").above(lastWeek).toArray();

      const mealsInfo = JSON.stringify(meals.map(m => ({ t: m.localDate, v: m.description, conf: m.aiConfidence })));
      const symInfo = JSON.stringify(symptoms.map(s => ({ 
        t: s.localDate, 
        b: s.bloating0to10, 
        p: s.pain0to10, 
        g: s.gas0to10 
      })));
      const bowInfo = JSON.stringify(bowels.map(b => ({ t: b.localDate, br: b.bristolType1to7 })));
      const phaseStr = activeExperiment?.phase || "None recorded";

      const summary = await generateWeeklySummary(mealsInfo, symInfo, bowInfo, phaseStr);

      await db.insights.add({
        id: uuidv4(),
        generatedAt: now,
        type: "summary",
        summary: summary.summary,
        evidence: summary.possible_patterns?.[0]?.evidence || [],
        confidence: summary.possible_patterns?.[0]?.confidence || "low",
        suggestedActionOptional: summary.possible_patterns?.[0]?.suggested_next_test || ""
      });
      
    } catch (e) {
      console.error(e);
      alert("Failed to generate insight.");
    } finally {
      setIsGenerating(false);
    }
  };

  const handleExport = async () => {
    const meals = await db.mealLogs.toArray();
    const symptoms = await db.symptomLogs.toArray();
    const bowels = await db.bowelLogs.toArray();
    
    const csvContent = "type,timestamp,notes\n" + 
      meals.map(m => `meal,${new Date(m.timestamp).toISOString()},"${m.description}"`).join("\n") + "\n" +
      symptoms.map(s => `symptom,${new Date(s.timestamp).toISOString()},"${s.bloating0to10} bloat"`).join("\n") + "\n" +
      bowels.map(b => `bowel,${new Date(b.timestamp).toISOString()},"type ${b.bristolType1to7}"`).join("\n");
      
    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "gut-tracker-export.csv";
    a.click();
  };

  return (
    <div className="pt-8 pb-20 px-2 max-w-xl mx-auto space-y-6 md:px-0">
      <header className="flex justify-between items-end mb-2">
        <h1 className="text-3xl font-semibold tracking-tight text-[#1A3026]">AI Insights & Trends</h1>
        <Button variant="outline" size="sm" onClick={handleExport} className="rounded-2xl border-[#E2E8E5] text-[#6A7B73] hover:text-[#2D5A43] hover:bg-[#F9FAF9]">Export CSV</Button>
      </header>

      <div className="bg-white rounded-3xl border border-[#E2E8E5] shadow-sm p-6 flex flex-col gap-6">
        <div>
          <p className="text-sm text-[#6A7B73] mb-4">
            AI pattern detection requires data. Ensure you have logged meals, symptoms, and bowel movements consistently for at least 3-7 days for meaningful correlations.
          </p>
          <Button onClick={handleGenerate} disabled={isGenerating} className="w-full rounded-2xl bg-[#2D5A43] hover:bg-[#1A3026] text-white py-6">
            {isGenerating ? "Analyzing logs..." : "Generate Weekly Summary"}
          </Button>
        </div>
      </div>

      <div className="space-y-4">
        {insightsLog?.map(log => (
          <div key={log.id} className="bg-[#FFF7F0] rounded-3xl p-6 border border-[#FFE7D1] flex flex-col gap-4 shadow-sm">
             <div className="flex justify-between items-start">
                <div className="flex items-center gap-2">
                  <span className="w-2 h-2 bg-[#F27D26] rounded-full"></span>
                  <span className="text-xs font-bold uppercase text-[#945B2B]">Weekly Summary</span>
                </div>
                <span className="text-[10px] bg-white/50 text-[#945B2B] font-bold uppercase tracking-wider px-2 py-1 rounded-md">{log.confidence} confidence</span>
             </div>
             <p className="text-sm text-[#5C4533] leading-relaxed">{log.summary}</p>
             
             {log.evidence?.length > 0 && (
               <div>
                 <p className="text-[11px] font-bold uppercase tracking-wider text-[#945B2B]/70 mb-2">Key Evidence</p>
                 <ul className="list-disc list-outside ml-4 space-y-1 text-[#5C4533] text-sm">
                   {log.evidence.map((ev, i) => <li key={i}>{ev}</li>)}
                 </ul>
               </div>
             )}

             {log.suggestedActionOptional && (
               <div className="bg-white/60 p-4 rounded-xl border border-[#FFE7D1]/50 mt-2">
                 <p className="text-[11px] font-bold uppercase tracking-wider text-[#945B2B] mb-1">Suggested Next Step</p>
                 <p className="text-[#5C4533] text-sm font-medium">{log.suggestedActionOptional}</p>
               </div>
             )}
          </div>
        ))}
      </div>
    </div>
  );
}
