"use client";

import { useState } from "react";
import { v4 as uuidv4 } from "uuid";
import { format } from "date-fns";
import { db } from "@/lib/db";
import { Button } from "@/components/ui/button";
import { useLiveQuery } from "dexie-react-hooks";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";

export default function ExperimentsPage() {
  const [phase, setPhase] = useState<string>("baseline");
  const [targetFodmap, setTargetFodmap] = useState<string>("none");

  const activeExperiment = useLiveQuery(() => db.experiments.filter(e => e.status === "active").first());
  const pastExperiments = useLiveQuery(() => db.experiments.filter(e => e.status !== "active").reverse().toArray());

  const handleStart = async () => {
    if (activeExperiment && activeExperiment.id) {
      await db.experiments.update(activeExperiment.id, { status: "completed", endDateOptional: format(new Date(), "yyyy-MM-dd") });
    }
    await db.experiments.add({
      id: uuidv4(),
      phase: phase as any,
      startDate: format(new Date(), "yyyy-MM-dd"),
      targetFodmapGroupOptional: targetFodmap === "none" ? undefined : targetFodmap,
      status: "active",
      notes: ""
    });
  };

  const handleStop = async () => {
    if (activeExperiment && activeExperiment.id) {
       await db.experiments.update(activeExperiment.id, { status: "completed", endDateOptional: format(new Date(), "yyyy-MM-dd") });
    }
  };

  return (
    <div className="pt-8 pb-20 px-2 max-w-xl mx-auto space-y-6 md:px-0">
      <header className="flex justify-between items-end mb-2">
        <h1 className="text-3xl font-semibold tracking-tight text-[#1A3026]">FODMAP Protocol</h1>
      </header>

      {activeExperiment ? (
        <div className="bg-[#2D5A43] rounded-3xl text-white shadow-md p-6 flex flex-col gap-4">
            <div>
              <p className="text-white/60 font-bold uppercase tracking-wider text-[10px] mb-1">Current Protocol</p>
              <h2 className="text-2xl font-medium tracking-tight"><span className="capitalize">{activeExperiment.phase}</span></h2>
              <p className="text-white/80 text-xs mt-1 italic">Started {activeExperiment.startDate}</p>
            </div>
            
            {activeExperiment.phase === 'reintroduction' && activeExperiment.targetFodmapGroupOptional && (
              <Badge variant="secondary" className="bg-white/20 text-white hover:bg-white/30 border-none font-bold uppercase tracking-wider text-[10px] w-fit">Targeting: {activeExperiment.targetFodmapGroupOptional}</Badge>
            )}
            
            <p className="text-sm text-white/90 leading-relaxed font-medium">
              {activeExperiment.phase === 'baseline' && "You are establishing your baseline. Log meals and symptoms honestly for a week."}
              {activeExperiment.phase === 'restriction' && "You are in the restriction phase. Stick to low-FODMAP foods to calm symptoms."}
              {activeExperiment.phase === 'reintroduction' && `Test ${activeExperiment.targetFodmapGroupOptional} incrementally. Keep all other foods strictly low-FODMAP.`}
              {activeExperiment.phase === 'personalization' && "You are finding your balance. Keep your trigger foods below tolerance thresholds."}
            </p>
            
            <Button variant="outline" onClick={handleStop} className="w-full rounded-2xl border-white/20 bg-transparent text-white hover:bg-white/10 mt-2 py-6">End Current Phase</Button>
        </div>
      ) : (
        <div className="bg-white rounded-3xl border border-[#E2E8E5] shadow-sm p-6 flex flex-col gap-4">
            <h2 className="text-xl font-semibold tracking-tight text-[#1A3026]">Start New Phase</h2>
            
            <div className="space-y-2">
              <label className="text-[11px] font-bold uppercase tracking-wider text-[#6A7B73]">Select Phase</label>
              <Select value={phase} onValueChange={(val) => setPhase(val || "baseline")}>
                <SelectTrigger className="rounded-xl border-[#E2E8E5] shadow-none h-12"><SelectValue placeholder="Phase" /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="baseline">Baseline (Normal Diet)</SelectItem>
                  <SelectItem value="restriction">Restriction (Low-FODMAP)</SelectItem>
                  <SelectItem value="reintroduction">Reintroduction (Challenge)</SelectItem>
                  <SelectItem value="personalization">Personalization (Modified Diet)</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {phase === "reintroduction" && (
              <div className="space-y-2">
                <label className="text-[11px] font-bold uppercase tracking-wider text-[#6A7B73]">Target FODMAP Group</label>
                <Select value={targetFodmap} onValueChange={(val) => setTargetFodmap(val || "none")}>
                  <SelectTrigger className="rounded-xl border-[#E2E8E5] shadow-none h-12"><SelectValue placeholder="FODMAP Group" /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="lactose">Lactose</SelectItem>
                    <SelectItem value="fructose">Fructose</SelectItem>
                    <SelectItem value="fructans_onion">Fructans (Onion/Garlic)</SelectItem>
                    <SelectItem value="fructans_wheat">Fructans (Wheat)</SelectItem>
                    <SelectItem value="GOS">GOS</SelectItem>
                    <SelectItem value="sorbitol">Sorbitol</SelectItem>
                    <SelectItem value="mannitol">Mannitol</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            )}

            <Button onClick={handleStart} className="w-full rounded-2xl bg-[#2D5A43] hover:bg-[#1A3026] text-white py-6">Start Phase</Button>
        </div>
      )}

      <div className="space-y-4">
        <h2 className="text-xs font-bold uppercase tracking-wider text-[#6A7B73]">History</h2>
        <div className="space-y-3">
          {pastExperiments?.map(exp => (
            <div key={exp.id} className="bg-white rounded-2xl p-5 border border-[#E2E8E5] shadow-sm flex flex-col gap-2">
               <div className="flex justify-between items-center">
                 <span className="font-bold text-sm text-[#1A3026] capitalize">{exp.phase}</span>
                 <span className="text-[10px] text-[#A6B2AC] font-bold uppercase tracking-wider">{exp.startDate} - {exp.endDateOptional || "Now"}</span>
               </div>
               {exp.targetFodmapGroupOptional && <div className="text-[11px] font-bold uppercase tracking-wider text-[#2D5A43] bg-[#E9F2EE] px-2 py-1 rounded-md w-fit">Target: {exp.targetFodmapGroupOptional}</div>}
            </div>
          ))}
          {pastExperiments?.length === 0 && <p className="text-sm text-[#A6B2AC]">No past experiments recorded.</p>}
        </div>
      </div>
    </div>
  );
}
