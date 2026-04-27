"use client";

import React, { useState, useRef } from "react";
import { v4 as uuidv4 } from "uuid";
import { format } from "date-fns";
import { db } from "@/lib/db";
import { parseMeal } from "@/lib/ai-tasks";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { useLiveQuery } from "dexie-react-hooks";
import { Badge } from "@/components/ui/badge";

export default function MealsPage() {
  const [text, setText] = useState("");
  const [isParsing, setIsParsing] = useState(false);
  const [parsedData, setParsedData] = useState<any>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const localDate = format(new Date(), "yyyy-MM-dd");
  const meals = useLiveQuery(() => db.mealLogs.orderBy("timestamp").reverse().toArray());

  const handleParseText = async () => {
    if (!text) return;
    await doParse(text, null, null);
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = async (event) => {
      const base64String = (event.target?.result as string).split(',')[1];
      const mimeType = file.type;
      await doParse(text, base64String, mimeType);
    };
    reader.readAsDataURL(file);
    e.target.value = ''; // reset
  };

  const doParse = async (notes: string, base64Image: string | null, mimeType: string | null) => {
    setIsParsing(true);
    setParsedData(null);
    try {
      const result = await parseMeal(notes, base64Image, mimeType || "image/jpeg", Date.now());
      setParsedData(result);
    } catch (e) {
      console.error(e);
      alert("Failed to parse meal.");
    } finally {
      setIsParsing(false);
    }
  };

  const handleSave = async () => {
    if (!parsedData) return;
    
    const mealId = uuidv4();
    const timestamp = Date.now();
    
    await db.mealLogs.add({
      id: mealId,
      timestamp,
      localDate,
      source: "text",
      description: text,
      totalCalories: parsedData.total_calories || 0,
      totalProtein: parsedData.total_protein_g || 0,
      totalCarbs: parsedData.total_carbs_g || 0,
      totalFat: parsedData.total_fat_g || 0,
      fodmapTags: [], // aggregate if needed
      aiConfidence: parsedData.overall_confidence || "medium",
      userConfirmed: true,
      notes: ""
    });

    for (const item of (parsedData.items || [])) {
      await db.mealItems.add({
        id: uuidv4(),
        mealLogId: mealId,
        name: item.name,
        quantity: item.estimated_quantity,
        unit: "estimate",
        calories: item.calories || 0,
        protein: item.protein_g || 0,
        carbs: item.carbs_g || 0,
        fat: item.fat_g || 0,
        fodmapTags: item.fodmap_tags || [],
        confidence: item.confidence || "medium"
      });
    }
    
    setText("");
    setParsedData(null);
  };

  return (
    <div className="pt-8 pb-20 px-2 max-w-xl mx-auto space-y-6 md:px-0">
      <header className="flex justify-between items-end mb-2">
        <h1 className="text-3xl font-semibold tracking-tight text-[#1A3026]">Log Meal</h1>
      </header>

      <div className="bg-white rounded-3xl border border-[#E2E8E5] shadow-sm p-6 flex flex-col gap-4">
          <Textarea 
            placeholder="What did you eat? e.g. chicken rice with garlic chilli, kopi" 
            value={text} 
            onChange={(e) => setText(e.target.value)}
            disabled={isParsing}
            rows={3}
            className="rounded-xl border-[#E2E8E5] focus-visible:ring-[#2D5A43] shadow-none resize-none"
          />
          <div className="flex gap-2">
            <input 
              type="file" 
              accept="image/*" 
              capture="environment" 
              className="hidden" 
              ref={fileInputRef} 
              onChange={handleFileChange} 
            />
            <Button onClick={() => fileInputRef.current?.click()} disabled={isParsing} variant="outline" className="flex-1 rounded-2xl border-[#E2E8E5] text-[#2D5A43] hover:bg-[#F9FAF9] py-6">
              <span className="mr-2">📸</span> Photo / Gallery
            </Button>
            <Button onClick={handleParseText} disabled={!text || isParsing} className="flex-1 rounded-2xl bg-[#2D5A43] hover:bg-[#1A3026] text-white py-6">
              Text Only
            </Button>
          </div>
          {isParsing && <p className="text-sm text-center text-[#6A7B73] animate-pulse">Parsing meal with AI...</p>}
      </div>

      {parsedData && (
        <div className="bg-[#E9F2EE] border border-[#AEC7BB] rounded-3xl shadow-sm p-6 flex flex-col gap-4">
            <div>
              <p className="font-bold text-xs uppercase text-[#6A7B73] mb-2">Review & Save</p>
              <ul className="space-y-2 text-sm text-[#1A1A1A]">
                {parsedData.items?.map((item: any, i: number) => (
                  <li key={i} className="flex flex-col">
                    <span className="font-semibold">{item.name} <span className="font-normal text-[#6A7B73]">({item.estimated_quantity})</span></span>
                    {item.fodmap_tags?.length > 0 && (
                      <span className="text-[10px] text-[#945B2B] bg-[#FFE7D1] px-2 py-0.5 rounded outline outline-1 outline-[#945B2B]/20 w-fit mt-1 uppercase font-bold tracking-wider">FODMAPs: {item.fodmap_tags.join(", ")}</span>
                    )}
                  </li>
                ))}
              </ul>
            </div>
            
            <div className="flex justify-between items-end border-t border-[#AEC7BB]/50 pt-4 mt-4">
              <div className="flex gap-4 text-xs text-[#6A7B73] uppercase tracking-wider">
                <span><strong className="text-lg text-[#1A3026] mr-1">{parsedData.total_calories}</strong>kcal</span>
                <span><strong className="text-lg text-[#1A3026] mr-1">{parsedData.total_protein_g}</strong>g P</span>
                <span><strong className="text-lg text-[#1A3026] mr-1">{parsedData.total_carbs_g}</strong>g C</span>
                <span><strong className="text-lg text-[#1A3026] mr-1">{parsedData.total_fat_g}</strong>g F</span>
              </div>
            </div>
            
            {parsedData.possible_questions?.length > 0 && (
              <div className="text-xs text-[#6A7B73] italic border-l-2 border-[#AEC7BB] pl-3 py-2 bg-white/50 rounded-r-lg">
                <span className="font-bold not-italic text-[#2D5A43] block mb-1">AI QUESTION:</span>
                {parsedData.possible_questions.join(" ")}
              </div>
            )}

            <div className="flex gap-2 pt-2">
              <Button onClick={() => setParsedData(null)} variant="outline" className="flex-1 rounded-2xl border-[#AEC7BB] text-[#2D5A43] hover:bg-white/50 py-6">Discard</Button>
              <Button onClick={handleSave} className="flex-1 rounded-2xl bg-[#2D5A43] text-white hover:bg-[#1A3026] py-6">Looks Good, Save</Button>
            </div>
        </div>
      )}

      <div className="space-y-4">
        <h2 className="text-xs font-bold uppercase tracking-wider text-[#6A7B73]">Meal History</h2>
        {meals?.map((meal) => (
          <div key={meal.id} className="bg-white rounded-2xl p-5 border border-[#E2E8E5] shadow-sm flex flex-col gap-3">
            <div className="flex justify-between items-start">
              <span className="font-bold text-sm text-[#1A3026] flex-1 pr-4">{meal.description}</span>
              <span className="text-[10px] uppercase font-bold text-[#A6B2AC] whitespace-nowrap">{format(new Date(meal.timestamp), "MMM d, HH:mm")}</span>
            </div>
            <div className="flex gap-4 text-[11px] font-bold uppercase tracking-wider text-[#6A7B73]">
              <span className="text-[#2D5A43]">{meal.totalCalories} kcal</span>
              <span>{meal.totalProtein}g P</span>
              <span>{meal.totalCarbs}g C</span>
              <span>{meal.totalFat}g F</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
