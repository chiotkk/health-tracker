"use client";

import { useState } from "react";
import { v4 as uuidv4 } from "uuid";
import { format } from "date-fns";
import { db } from "@/lib/db";
import { Button } from "@/components/ui/button";
import { Slider } from "@/components/ui/slider";
import { Textarea } from "@/components/ui/textarea";
import { useLiveQuery } from "dexie-react-hooks";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";

export default function BowelPage() {
  const [bristol, setBristol] = useState("4");
  const [urgency, setUrgency] = useState(0);
  const [completeness, setCompleteness] = useState(10);
  const [straining, setStraining] = useState("no");
  const [notes, setNotes] = useState("");

  const bowelLogs = useLiveQuery(() => db.bowelLogs.orderBy("timestamp").reverse().limit(10).toArray());

  const handleSave = async () => {
    await db.bowelLogs.add({
      id: uuidv4(),
      timestamp: Date.now(),
      localDate: format(new Date(), "yyyy-MM-dd"),
      bristolType1to7: parseInt(bristol, 10),
      urgency0to10: urgency,
      completeness0to10: completeness,
      straining: straining === "yes",
      notes
    });

    setBristol("4"); setUrgency(0); setCompleteness(10); setStraining("no"); setNotes("");
  };

  const createSlider = (label: string, value: number, setter: (v: number) => void) => (
    <div className="space-y-3">
      <div className="flex justify-between items-center">
        <label className="text-[11px] font-bold uppercase tracking-wider text-[#6A7B73]">{label}</label>
        <span className="text-sm text-[#1A3026] font-mono w-4 text-right font-bold">{value}</span>
      </div>
      <Slider 
        min={0} max={10} step={1} 
        value={[value]} 
        onValueChange={(vals: any) => setter(Array.isArray(vals) ? vals[0] : vals)} 
        className="py-1"
      />
    </div>
  );

  return (
    <div className="pt-8 pb-20 px-2 max-w-xl mx-auto space-y-6 md:px-0">
      <header className="flex justify-between items-end mb-2">
        <h1 className="text-3xl font-semibold tracking-tight text-[#1A3026]">Log Bowel Movement</h1>
      </header>

      <div className="bg-white rounded-3xl border border-[#E2E8E5] shadow-sm p-6 flex flex-col gap-6">
          <div className="space-y-4">
            <label className="text-[11px] font-bold uppercase tracking-wider text-[#6A7B73]">Bristol Stool Scale (1-7)</label>
            <RadioGroup value={bristol} onValueChange={setBristol} className="grid grid-cols-1 gap-2">
              <div className="flex items-center space-x-2 border border-[#E2E8E5] p-3 rounded-xl hover:bg-[#F9FAF9] transition-colors">
                <RadioGroupItem value="1" id="type-1" />
                <Label htmlFor="type-1" className="cursor-pointer text-sm text-[#1A1A1A]">Type 1: Separate hard lumps, like nuts (hard to pass)</Label>
              </div>
              <div className="flex items-center space-x-2 border border-[#E2E8E5] p-3 rounded-xl hover:bg-[#F9FAF9] transition-colors">
                <RadioGroupItem value="2" id="type-2" />
                <Label htmlFor="type-2" className="cursor-pointer text-sm text-[#1A1A1A]">Type 2: Sausage-shaped, but lumpy</Label>
              </div>
              <div className="flex items-center space-x-2 border border-[#E2E8E5] p-3 rounded-xl hover:bg-[#F9FAF9] transition-colors">
                <RadioGroupItem value="3" id="type-3" />
                <Label htmlFor="type-3" className="cursor-pointer text-sm text-[#1A1A1A]">Type 3: Like a sausage but with cracks on its surface</Label>
              </div>
              <div className="flex items-center space-x-2 border border-[#4A7C63] bg-[#E9F2EE] p-3 rounded-xl hover:bg-[#E9F2EE] transition-colors">
                <RadioGroupItem value="4" id="type-4" />
                <Label htmlFor="type-4" className="cursor-pointer font-bold text-[#1A3026]">Type 4: Like a sausage or snake, smooth and soft</Label>
              </div>
              <div className="flex items-center space-x-2 border border-[#E2E8E5] p-3 rounded-xl hover:bg-[#F9FAF9] transition-colors">
                <RadioGroupItem value="5" id="type-5" />
                <Label htmlFor="type-5" className="cursor-pointer text-sm text-[#1A1A1A]">Type 5: Soft blobs with clear cut edges (passed easily)</Label>
              </div>
              <div className="flex items-center space-x-2 border border-[#E2E8E5] p-3 rounded-xl hover:bg-[#F9FAF9] transition-colors">
                <RadioGroupItem value="6" id="type-6" />
                <Label htmlFor="type-6" className="cursor-pointer text-sm text-[#1A1A1A]">Type 6: Fluffy pieces with ragged edges, a mushy stool</Label>
              </div>
              <div className="flex items-center space-x-2 border border-[#E2E8E5] p-3 rounded-xl hover:bg-[#F9FAF9] transition-colors">
                <RadioGroupItem value="7" id="type-7" />
                <Label htmlFor="type-7" className="cursor-pointer text-sm text-[#1A1A1A]">Type 7: Watery, no solid pieces, entirely liquid</Label>
              </div>
            </RadioGroup>
          </div>

          <hr className="my-2 border-[#E2E8E5]" />
          
          {createSlider("Urgency", urgency, setUrgency)}
          {createSlider("Completeness Feeling", completeness, setCompleteness)}

          <div className="space-y-4">
             <label className="text-[11px] font-bold uppercase tracking-wider text-[#6A7B73]">Straining During Passing?</label>
             <RadioGroup value={straining} onValueChange={setStraining} className="flex space-x-4">
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="no" id="strain-no" />
                  <Label htmlFor="strain-no" className="cursor-pointer text-sm font-medium">No</Label>
                </div>
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="yes" id="strain-yes" />
                  <Label htmlFor="strain-yes" className="cursor-pointer text-sm font-medium text-[#945B2B]">Yes</Label>
                </div>
             </RadioGroup>
          </div>

          <div className="space-y-2">
             <label className="text-[11px] font-bold uppercase tracking-wider text-[#6A7B73]">Notes</label>
             <Textarea value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="(optional)" rows={2} className="rounded-xl border-[#E2E8E5] focus-visible:ring-[#2D5A43] shadow-none resize-none" />
          </div>

          <Button onClick={handleSave} className="w-full rounded-2xl bg-[#4A4A4A] hover:bg-[#333333] text-white py-6">Save Bowel Log</Button>
      </div>

      <div className="space-y-4">
        <h2 className="text-xs font-bold uppercase tracking-wider text-[#6A7B73]">Recent Logs</h2>
        <div className="space-y-3">
          {bowelLogs?.map(b => (
            <div key={b.id} className="bg-white rounded-2xl p-5 border border-[#E2E8E5] shadow-sm flex flex-col gap-3">
               <div className="flex justify-between items-center text-[10px] text-[#A6B2AC] font-bold uppercase tracking-wider">
                 <span>{format(new Date(b.timestamp), "MMM d, HH:mm")}</span>
                 <span className={`px-2 py-1 rounded-md text-[10px] font-bold ${b.bristolType1to7 === 4 ? 'bg-[#E9F2EE] text-[#2D5A43]' : 'bg-[#F4F7F5] text-[#1A1A1A]'}`}>Type {b.bristolType1to7}</span>
               </div>
               <div className="flex flex-wrap gap-2 text-[10px] font-bold uppercase tracking-wider text-[#6A7B73]">
                 <span className="border border-[#E2E8E5] px-2 py-1 rounded-md">Urgency: {b.urgency0to10}/10</span>
                 <span className="border border-[#E2E8E5] px-2 py-1 rounded-md">Completeness: {b.completeness0to10}/10</span>
                 {b.straining && <span className="bg-[#FFE7D1] text-[#945B2B] px-2 py-1 rounded-md">Strained</span>}
               </div>
               {b.notes && <p className="text-sm text-[#1A3026] italic mt-1">&quot;{b.notes}&quot;</p>}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
