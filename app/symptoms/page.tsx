"use client";

import { useState } from "react";
import { v4 as uuidv4 } from "uuid";
import { format } from "date-fns";
import { db } from "@/lib/db";
import { Button } from "@/components/ui/button";
import { Slider } from "@/components/ui/slider";
import { Textarea } from "@/components/ui/textarea";
import { useLiveQuery } from "dexie-react-hooks";

export default function SymptomsPage() {
  const [bloating, setBloating] = useState(5);
  const [gas, setGas] = useState(5);
  const [pain, setPain] = useState(5);
  const [reflux, setReflux] = useState(5);
  const [nausea, setNausea] = useState(5);
  const [energy, setEnergy] = useState(5);
  const [mood, setMood] = useState(5);
  const [stress, setStress] = useState(5);
  const [notes, setNotes] = useState("");

  const [activeSliders, setActiveSliders] = useState<Record<string, boolean>>({});

  const toggleSlider = (id: string) => {
    setActiveSliders(prev => ({ ...prev, [id]: !prev[id] }));
  };

  const symptoms = useLiveQuery(() => db.symptomLogs.orderBy("timestamp").reverse().limit(10).toArray());

  const handleSave = async () => {
    // Only save values if they were activated
    await db.symptomLogs.add({
      id: uuidv4(),
      timestamp: Date.now(),
      localDate: format(new Date(), "yyyy-MM-dd"),
      bloating0to10: activeSliders.bloating ? bloating : 0,
      gas0to10: activeSliders.gas ? gas : 0,
      pain0to10: activeSliders.pain ? pain : 0,
      reflux0to10: activeSliders.reflux ? reflux : 0,
      nausea0to10: activeSliders.nausea ? nausea : 0,
      energy0to10: activeSliders.energy ? energy : 0,
      mood0to10: activeSliders.mood ? mood : 0,
      stress0to10: activeSliders.stress ? stress : 0,
      notes
    });

    setBloating(5); setGas(5); setPain(5); setReflux(5); setNausea(5);
    setEnergy(5); setMood(5); setStress(5); setNotes("");
    setActiveSliders({});
  };

  const createSlider = (label: string, value: number, setter: (v: number) => void, hintStart = 'None', hintEnd = 'Severe') => (
    <div className="space-y-3 bg-[#F9FAF9] p-4 rounded-2xl border border-[#E2E8E5] animate-in fade-in slide-in-from-top-2 duration-300">
      <div className="flex justify-between items-center">
        <label className="text-[11px] font-bold uppercase tracking-wider text-[#6A7B73]">{label}</label>
        <span className="text-sm text-[#1A3026] font-mono w-4 text-right font-bold">{value}</span>
      </div>
      <Slider 
        min={1} max={10} step={1} 
        value={[value]} 
        onValueChange={(vals: any) => setter(Array.isArray(vals) ? vals[0] : vals)} 
        className="py-1"
      />
      <div className="flex justify-between text-[10px] text-[#A6B2AC] font-bold uppercase">
        <span>{hintStart}</span>
        <span>{hintEnd}</span>
      </div>
    </div>
  );

  const hasAnyActive = Object.values(activeSliders).some(v => v);

  return (
    <div className="pt-8 pb-20 px-2 max-w-xl mx-auto space-y-6 md:px-0">
      <header className="flex justify-between items-end mb-2">
        <div>
          <h1 className="text-3xl font-semibold tracking-tight text-[#1A3026]">Log Symptoms</h1>
          <p className="text-sm text-[#6A7B73] font-medium uppercase tracking-wider mt-1">What are you feeling?</p>
        </div>
      </header>

      <div className="flex flex-col gap-8">
          <div className="space-y-4">
             <label className="text-[11px] font-bold uppercase tracking-wider text-[#6A7B73] block mb-2">Digestive</label>
             <div className="flex flex-wrap gap-2">
               <button onClick={() => toggleSlider('bloating')} className={`px-4 py-2 rounded-full text-xs font-bold uppercase tracking-wider transition-colors border ${activeSliders.bloating ? 'bg-[#2D5A43] text-white border-[#2D5A43]' : 'bg-white text-[#6A7B73] border-[#E2E8E5] hover:border-[#2D5A43]'}`}>Bloating</button>
               <button onClick={() => toggleSlider('gas')} className={`px-4 py-2 rounded-full text-xs font-bold uppercase tracking-wider transition-colors border ${activeSliders.gas ? 'bg-[#2D5A43] text-white border-[#2D5A43]' : 'bg-white text-[#6A7B73] border-[#E2E8E5] hover:border-[#2D5A43]'}`}>Gas</button>
               <button onClick={() => toggleSlider('pain')} className={`px-4 py-2 rounded-full text-xs font-bold uppercase tracking-wider transition-colors border ${activeSliders.pain ? 'bg-[#2D5A43] text-white border-[#2D5A43]' : 'bg-white text-[#6A7B73] border-[#E2E8E5] hover:border-[#2D5A43]'}`}>Pain</button>
               <button onClick={() => toggleSlider('reflux')} className={`px-4 py-2 rounded-full text-xs font-bold uppercase tracking-wider transition-colors border ${activeSliders.reflux ? 'bg-[#2D5A43] text-white border-[#2D5A43]' : 'bg-white text-[#6A7B73] border-[#E2E8E5] hover:border-[#2D5A43]'}`}>Reflux</button>
               <button onClick={() => toggleSlider('nausea')} className={`px-4 py-2 rounded-full text-xs font-bold uppercase tracking-wider transition-colors border ${activeSliders.nausea ? 'bg-[#2D5A43] text-white border-[#2D5A43]' : 'bg-white text-[#6A7B73] border-[#E2E8E5] hover:border-[#2D5A43]'}`}>Nausea</button>
             </div>
          </div>

          <div className="space-y-4">
             <label className="text-[11px] font-bold uppercase tracking-wider text-[#6A7B73] block mb-2">Wellness</label>
             <div className="flex flex-wrap gap-2">
               <button onClick={() => toggleSlider('energy')} className={`px-4 py-2 rounded-full text-xs font-bold uppercase tracking-wider transition-colors border ${activeSliders.energy ? 'bg-[#F27D26] text-white border-[#F27D26]' : 'bg-white text-[#6A7B73] border-[#E2E8E5] hover:border-[#F27D26]'}`}>Energy</button>
               <button onClick={() => toggleSlider('mood')} className={`px-4 py-2 rounded-full text-xs font-bold uppercase tracking-wider transition-colors border ${activeSliders.mood ? 'bg-[#F27D26] text-white border-[#F27D26]' : 'bg-white text-[#6A7B73] border-[#E2E8E5] hover:border-[#F27D26]'}`}>Mood</button>
               <button onClick={() => toggleSlider('stress')} className={`px-4 py-2 rounded-full text-xs font-bold uppercase tracking-wider transition-colors border ${activeSliders.stress ? 'bg-[#F27D26] text-white border-[#F27D26]' : 'bg-white text-[#6A7B73] border-[#E2E8E5] hover:border-[#F27D26]'}`}>Stress</button>
             </div>
          </div>

          {hasAnyActive && (
            <div className="flex flex-col gap-6 pt-6 border-t border-[#E2E8E5]">
              <label className="text-[11px] font-bold uppercase tracking-wider text-[#6A7B73]">Intensity Level</label>
              <div className="space-y-4">
                {activeSliders.bloating && createSlider("Bloating", bloating, setBloating)}
                {activeSliders.gas && createSlider("Gas", gas, setGas)}
                {activeSliders.pain && createSlider("Abdominal Pain", pain, setPain)}
                {activeSliders.reflux && createSlider("Reflux / Heartburn", reflux, setReflux)}
                {activeSliders.nausea && createSlider("Nausea", nausea, setNausea)}
                
                {activeSliders.energy && createSlider("Energy", energy, setEnergy, "Exhausted", "Energetic")}
                {activeSliders.mood && createSlider("Mood", mood, setMood, "Poor", "Great")}
                {activeSliders.stress && createSlider("Stress / Anxiety", stress, setStress, "Calm", "High Stress")}
              </div>

              <div className="space-y-2 pt-2">
                 <label className="text-[11px] font-bold uppercase tracking-wider text-[#6A7B73] block mb-2">Notes</label>
                 <Textarea value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="Any specific details? (optional)" rows={2} className="rounded-xl border-[#E2E8E5] focus-visible:ring-[#2D5A43] shadow-none resize-none bg-white p-4" />
              </div>

              <Button onClick={handleSave} className="w-full rounded-2xl bg-[#F27D26] hover:bg-[#D96C1F] text-white py-6">Save Selected Logs</Button>
            </div>
          )}
      </div>

      <div className="space-y-4">
        <h2 className="text-xs font-bold uppercase tracking-wider text-[#6A7B73]">Recent Logs</h2>
        <div className="space-y-3">
          {symptoms?.map(s => (
            <div key={s.id} className="bg-white rounded-2xl p-5 border border-[#E2E8E5] shadow-sm flex flex-col gap-3">
               <div className="flex justify-between text-[10px] text-[#A6B2AC] font-bold uppercase tracking-wider">
                 <span>{format(new Date(s.timestamp), "MMM d, HH:mm")}</span>
               </div>
               <div className="flex flex-wrap gap-2">
                 {s.bloating0to10 > 0 && <span className="text-[10px] bg-[#F4F7F5] text-[#2D5A43] font-bold px-2 py-1 rounded-md">Bloat: {s.bloating0to10}</span>}
                 {s.gas0to10 > 0 && <span className="text-[10px] bg-[#F4F7F5] text-[#2D5A43] font-bold px-2 py-1 rounded-md">Gas: {s.gas0to10}</span>}
                 {s.pain0to10 > 0 && <span className="text-[10px] bg-[#FFE7D1] text-[#945B2B] font-bold px-2 py-1 rounded-md">Pain: {s.pain0to10}</span>}
                 {s.reflux0to10 > 0 && <span className="text-[10px] bg-[#FFE7D1] text-[#945B2B] font-bold px-2 py-1 rounded-md">Reflux: {s.reflux0to10}</span>}
                 {s.nausea0to10 > 0 && <span className="text-[10px] bg-[#FFE7D1] text-[#945B2B] font-bold px-2 py-1 rounded-md">Nausea: {s.nausea0to10}</span>}
                 {s.energy0to10 > 0 && <span className="text-[10px] border border-[#E2E8E5] text-[#6A7B73] font-bold px-2 py-1 rounded-md">Energy: {s.energy0to10}</span>}
                 {s.mood0to10 > 0 && <span className="text-[10px] border border-[#E2E8E5] text-[#6A7B73] font-bold px-2 py-1 rounded-md">Mood: {s.mood0to10}</span>}
                 {s.stress0to10 > 0 && <span className="text-[10px] bg-[#FFE7D1] text-[#945B2B] font-bold px-2 py-1 rounded-md">Stress: {s.stress0to10}</span>}
               </div>
               {s.notes && <p className="text-sm text-[#1A3026] italic mt-1">&quot;{s.notes}&quot;</p>}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

