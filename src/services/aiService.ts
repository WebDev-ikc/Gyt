import { GoogleGenAI } from "@google/genai";
import { TradeSignal } from "../types";

const getAiInstance = () => {
  const apiKey = process.env.GEMINI_API_KEY;
  // Check if key is missing or is the placeholder from .env.example
  if (!apiKey || apiKey === "MY_GEMINI_API_KEY" || apiKey.trim() === "") {
    return null;
  }
  return new GoogleGenAI({ apiKey });
};

export async function chatWithAi(
  market: string,
  strategy: string,
  messages: { role: 'user' | 'model', text: string }[]
): Promise<string> {
  const ai = getAiInstance();
  
  if (!ai) {
    return "[DEMO MODE] I'm currently in demo mode because no API key is configured. Once you add your GEMINI_API_KEY, I'll be able to analyze live charts and answer your specific trading questions!";
  }

  const chat = ai.chats.create({
    model: "gemini-3-flash-preview",
    config: {
      systemInstruction: `You are an expert trading assistant specializing in ${market} using the ${strategy} strategy. 
      Analyze the user's questions based on technical analysis, market structure, and the selected strategy.
      Be concise, professional, and focus on high-probability setups. 
      Always include a risk warning.`
    },
    history: messages.slice(0, -1).map(m => ({
      role: m.role,
      parts: [{ text: m.text }]
    }))
  });

  const lastMessage = messages[messages.length - 1].text;
  const result = await chat.sendMessage({ message: lastMessage });
  return result.text;
}

export async function generateTradeAnalysis(
  market: string,
  strategy: string,
  timeframe: string
): Promise<TradeSignal> {
  const ai = getAiInstance();
  
  if (!ai) {
    // Return a high-quality "Demo" response if no API key is found
    // This allows the user to see the UI in action immediately
    return {
      bias: Math.random() > 0.5 ? "Buy" : "Sell",
      entry: "1.0845 - 1.0860",
      stopLoss: "1.0820",
      takeProfit: ["1.0910", "1.0950", "1.1000"],
      riskReward: "1:3.5",
      confidence: 85,
      reasoning: `[DEMO MODE] This is a simulated analysis for ${market} using ${strategy}. To get real-time AI insights, please add your GEMINI_API_KEY to the Secrets panel in AI Studio.`,
      timeframe: timeframe,
      invalidations: "Price closing below 1.0815"
    };
  }

  const prompt = `
    Act as a professional trading analyst. Generate a detailed trade analysis for ${market} using the ${strategy} strategy on the ${timeframe} timeframe.
    
    Return the response in JSON format with the following structure:
    {
      "bias": "Buy" | "Sell" | "Neutral",
      "entry": "string",
      "stopLoss": "string",
      "takeProfit": ["string", "string", "string"],
      "riskReward": "string (e.g. 1:3)",
      "confidence": number (0-100),
      "reasoning": "string (detailed explanation based on the strategy)",
      "timeframe": "string",
      "invalidations": "string (what would make this setup invalid)"
    }
    
    Be specific to the strategy. For example, if SMC is selected, mention Order Blocks or Liquidity. If ICT, mention FVG or Killzones.
  `;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: [{ parts: [{ text: prompt }] }],
      config: {
        responseMimeType: "application/json",
      },
    });

    const text = response.text;
    if (!text) throw new Error("No response from AI");
    return JSON.parse(text) as TradeSignal;
  } catch (error) {
    console.error("AI Analysis Error:", error);
    // Fallback mock data if AI fails
    return {
      bias: "Neutral",
      entry: "Awaiting market confirmation",
      stopLoss: "N/A",
      takeProfit: ["N/A"],
      riskReward: "N/A",
      confidence: 50,
      reasoning: "AI analysis is currently unavailable. Please check back shortly.",
      timeframe: timeframe,
      invalidations: "N/A"
    };
  }
}
