
import { GoogleGenAI, Type, Modality } from "@google/genai";
import { UserProfile, Recommendation, WeatherData, RecipeDetails, Language, FoodAnalysis } from "./types";

const decode = (base64: string) => {
  const binaryString = atob(base64);
  const bytes = new Uint8Array(binaryString.length);
  for (let i = 0; i < binaryString.length; i++) {
    bytes[i] = binaryString.charCodeAt(i);
  }
  return bytes;
};

const decodeAudioData = async (data: Uint8Array, ctx: AudioContext, sampleRate: number, numChannels: number): Promise<AudioBuffer> => {
  const dataInt16 = new Int16Array(data.buffer);
  const frameCount = dataInt16.length / numChannels;
  const buffer = ctx.createBuffer(numChannels, frameCount, sampleRate);
  for (let channel = 0; channel < numChannels; channel++) {
    const channelData = buffer.getChannelData(channel);
    for (let i = 0; i < frameCount; i++) {
      channelData[i] = dataInt16[i * numChannels + channel] / 32768.0;
    }
  }
  return buffer;
};

export const generateRecommendation = async (
  user: UserProfile, 
  phase: { name: string, day: number, phase: string, description: string },
  weather: WeatherData | null,
  userInput: string = "",
  fridgeContents: string = "",
  config: { days: number, mealsPerDay: number, useFridge: boolean },
  feedback: string = "",
  lang: Language = 'ru'
): Promise<Recommendation> => {
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  const langPrompt = lang === 'en' ? 'English' : lang === 'ky' ? 'Kyrgyz' : 'Russian';
  
  const favFoods = user.favoriteFoods?.length ? `Priority favorite foods to include: ${user.favoriteFoods.join(", ")}.` : "";
  const dislikes = user.dislikedFoods?.length ? `STRICTLY EXCLUDE: ${user.dislikedFoods.join(", ")}.` : "";
  const allergies = user.allergies?.length ? `ALLERGIES (DO NOT USE): ${user.allergies.join(", ")}.` : "";
  const fridgeContext = config.useFridge && fridgeContents ? `Use primarily these ingredients from fridge: ${fridgeContents}.` : "Create a free ideal meal plan.";

  const systemInstruction = `
    You are Nutricycle AI Nutritionist. Respond ONLY in ${langPrompt}. 
    Create a plan for ${config.days} days, ${config.mealsPerDay} meals/day. 
    ${feedback ? `Adjustment request: ${feedback}` : ""} 
    Goal: ${user.goal}. Phase: ${phase.name}. Region: ${user.country}. 
    ${fridgeContext}
    ${favFoods}
    ${dislikes}
    ${allergies}
    User status: Age ${user.age}, Weight ${user.weight}kg. 
    Strict JSON format only.
  `;

  const response = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: "Generate my personalized meal plan.",
    config: {
      systemInstruction,
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          calories: { type: Type.NUMBER },
          macros: { type: Type.OBJECT, properties: { protein: { type: Type.NUMBER }, fat: { type: Type.NUMBER }, carbs: { type: Type.NUMBER } } },
          micros: { type: Type.ARRAY, items: { type: Type.STRING } },
          days: { type: Type.ARRAY, items: { type: Type.OBJECT, properties: { dayNumber: { type: Type.NUMBER }, meals: { type: Type.ARRAY, items: { type: Type.OBJECT, properties: { label: { type: Type.STRING }, name: { type: Type.STRING }, ingredients: { type: Type.ARRAY, items: { type: Type.STRING } } } } } } } },
          explanation: { type: Type.STRING },
          supportMessage: { type: Type.STRING },
          phaseName: { type: Type.STRING },
          phaseDescription: { type: Type.STRING },
          shoppingList: { type: Type.ARRAY, items: { type: Type.STRING } }
        },
        required: ["calories", "days", "shoppingList", "explanation", "supportMessage", "phaseName", "phaseDescription"]
      }
    }
  });
  return JSON.parse(response.text) as Recommendation;
};

export const analyzeFoodImage = async (
  base64Img: string,
  user: UserProfile,
  phase: string,
  lang: Language = 'ru'
): Promise<FoodAnalysis> => {
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  const langPrompt = lang === 'en' ? 'English' : lang === 'ky' ? 'Kyrgyz' : 'Russian';

  const systemInstruction = `
    Ты — AI-модуль распознавания еды Nutricycle. 
    Анализируй фото еды в контексте женского питания.
    Пользователь: ${user.name}, Цель: ${user.goal}, Фаза цикла: ${phase}, Регион: ${user.country}.
    
    Обязательно:
    - Определи блюдо/продукты.
    - Оцени порцию визуально.
    - Рассчитай КБЖУ и микроэлементы (железо, кальций, магний).
    - Учитывай региональные особенности (Средняя Азия: мясо, домашние продукты).
    - Тон: поддерживающий, без шейминга, без диетического языка.
    - В лютеиновой фазе поддерживай потребность в энергии.
    
    Верни ответ СТРОГО на языке: ${langPrompt} в формате JSON.
  `;

  const response = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: [
      { inlineData: { mimeType: "image/jpeg", data: base64Img } },
      { text: "Проанализируй этот прием пищи." }
    ],
    config: {
      systemInstruction,
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          dishName: { type: Type.STRING },
          detectedItems: { type: Type.ARRAY, items: { type: Type.STRING } },
          portionEstimate: { type: Type.STRING },
          calories: { type: Type.NUMBER },
          macros: {
            type: Type.OBJECT,
            properties: {
              protein: { type: Type.NUMBER },
              fat: { type: Type.NUMBER },
              carbs: { type: Type.NUMBER }
            }
          },
          micros: { type: Type.ARRAY, items: { type: Type.STRING } },
          comment: { type: Type.STRING },
          supportMessage: { type: Type.STRING }
        },
        required: ["dishName", "calories", "macros", "comment", "supportMessage"]
      }
    }
  });
  return JSON.parse(response.text) as FoodAnalysis;
};

export const getRecipeDetails = async (mealName: string, lang: Language = 'ru'): Promise<RecipeDetails> => {
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  const langPrompt = lang === 'en' ? 'English' : lang === 'ky' ? 'Kyrgyz' : 'Russian';
  
  const response = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: `Give detailed step-by-step recipe for "${mealName}" in ${langPrompt}. Keep it concise but helpful.`,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          steps: { type: Type.ARRAY, items: { type: Type.STRING } },
          prepTime: { type: Type.STRING },
          difficulty: { type: Type.STRING },
          nutrients: { type: Type.STRING }
        }
      }
    }
  });
  return JSON.parse(response.text) as RecipeDetails;
};

export const generateAudioTutorial = async (text: string, lang: Language = 'ru') => {
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  const response = await ai.models.generateContent({
    model: "gemini-2.5-flash-preview-tts",
    contents: [{ parts: [{ text: text }] }],
    config: {
      responseModalities: [Modality.AUDIO],
      speechConfig: { voiceConfig: { prebuiltVoiceConfig: { voiceName: 'Kore' } } }
    }
  });
  const base64Audio = response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;
  if (!base64Audio) return null;

  const audioCtx = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 24000 });
  const audioBuffer = await decodeAudioData(decode(base64Audio), audioCtx, 24000, 1);
  const source = audioCtx.createBufferSource();
  source.buffer = audioBuffer;
  source.connect(audioCtx.destination);
  source.start();
  return source;
};

export const generateVideoTutorial = async (mealName: string, prompt: string) => {
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  let operation = await ai.models.generateVideos({
    model: 'veo-3.1-fast-generate-preview',
    prompt: `Cooking tutorial: ${mealName}. Professional food videography, close-up, warm lighting. ${prompt}`,
    config: { numberOfVideos: 1, resolution: '720p', aspectRatio: '9:16' }
  });
  while (!operation.done) {
    await new Promise(r => setTimeout(r, 10000));
    operation = await ai.operations.getVideosOperation({ operation });
  }
  const downloadLink = operation.response?.generatedVideos?.[0]?.video?.uri;
  return `${downloadLink}&key=${process.env.API_KEY}`;
};

export const parseReceipt = async (base64Img: string): Promise<{item: string, price: number}[]> => {
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  const response = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: [
      { inlineData: { mimeType: "image/jpeg", data: base64Img } },
      { text: "Extract grocery items and prices. Return JSON array [{item, price}]." }
    ],
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.ARRAY,
        items: {
          type: Type.OBJECT,
          properties: {
            item: { type: Type.STRING },
            price: { type: Type.NUMBER }
          }
        }
      }
    }
  });
  return JSON.parse(response.text);
};
