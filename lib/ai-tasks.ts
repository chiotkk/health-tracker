import { Type } from '@google/genai';
import { ai } from './ai';

export async function parseMeal(text: string, base64Image: string | null = null, mimeType: string = "image/jpeg", timestamp: number, previousMealsContext: string = '') {
  const prompt = `
Parse meal information and extract properties.
${text ? `Input Notes: ${text}` : ''}
Timestamp: ${timestamp}
Previous Context: ${previousMealsContext}

Output JSON only satisfying the schema.
  `;

  const contents: any[] = [];
  if (base64Image) {
     contents.push({ inlineData: { data: base64Image, mimeType } });
  }
  contents.push(prompt);

  const response = await ai.models.generateContent({
    model: 'gemini-3-flash-preview',
    contents,
    config: {
      responseMimeType: 'application/json',
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          meal_description: { type: Type.STRING },
          items: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                name: { type: Type.STRING },
                estimated_quantity: { type: Type.STRING },
                calories: { type: Type.NUMBER },
                protein_g: { type: Type.NUMBER },
                carbs_g: { type: Type.NUMBER },
                fat_g: { type: Type.NUMBER },
                fibre_g: { type: Type.NUMBER, nullable: true },
                fodmap_tags: {
                  type: Type.ARRAY,
                  items: { type: Type.STRING }
                },
                confidence: { type: Type.STRING, description: '"low" | "medium" | "high"' }
              },
              required: ["name", "estimated_quantity", "calories", "protein_g", "carbs_g", "fat_g", "fodmap_tags", "confidence"]
            }
          },
          total_calories: { type: Type.NUMBER },
          total_protein_g: { type: Type.NUMBER },
          total_carbs_g: { type: Type.NUMBER },
          total_fat_g: { type: Type.NUMBER },
          possible_questions: { type: Type.ARRAY, items: { type: Type.STRING } },
          overall_confidence: { type: Type.STRING, description: '"low" | "medium" | "high"' },
          uncertainty_notes: { type: Type.ARRAY, items: { type: Type.STRING } }
        },
        required: ["meal_description", "items", "total_calories", "total_protein_g", "total_carbs_g", "total_fat_g", "possible_questions", "overall_confidence", "uncertainty_notes"]
      }
    }
  });

  return JSON.parse(response.text?.trim() || "{}");
}

export async function generateWeeklySummary(mealsInfo: string, symptomsInfo: string, bowelsInfo: string, targetPhase: string) {
  const prompt = `
Analyze the pattern for the last 7 days of logs.
Meals: ${mealsInfo}
Symptoms: ${symptomsInfo}
Bowels: ${bowelsInfo}
Experiment Phase: ${targetPhase}

Output JSON only.
  `;

  const response = await ai.models.generateContent({
    model: 'gemini-3.1-pro-preview',
    contents: prompt,
    config: {
      responseMimeType: 'application/json',
      responseSchema: {
        type: Type.OBJECT,
        properties: {
           summary: { type: Type.STRING },
           possible_patterns: {
             type: Type.ARRAY,
             items: {
               type: Type.OBJECT,
               properties: {
                 pattern: { type: Type.STRING },
                 evidence: { type: Type.ARRAY, items: { type: Type.STRING }},
                 confidence: { type: Type.STRING, description: '"low" | "medium" | "high"' },
                 confounders: { type: Type.ARRAY, items: { type: Type.STRING }},
                 suggested_next_test: { type: Type.STRING }
               },
               required: ["pattern", "evidence", "confidence", "confounders", "suggested_next_test"]
             }
           },
           safety_flags: { type: Type.ARRAY, items: { type: Type.STRING }},
           do_not_overclaim_notes: { type: Type.ARRAY, items: { type: Type.STRING }}
        },
        required: ["summary", "possible_patterns", "safety_flags", "do_not_overclaim_notes"]
      }
    }
  });

  return JSON.parse(response.text?.trim() || "{}");
}

