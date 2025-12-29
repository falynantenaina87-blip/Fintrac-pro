
import { GoogleGenAI } from "@google/genai";
import { Transaction, Budget, FinancialProject } from "../types";

// Helper to get fresh AI instance
const getAI = () => new GoogleGenAI({ apiKey: process.env.API_KEY || '' });

export const getFinancialAdvice = async (
  transactions: Transaction[],
  budgets: Budget[],
  projects: FinancialProject[]
) => {
  const ai = getAI();
  const context = `
    Données financières actuelles :
    Nombre de transactions : ${transactions.length}
    Budgets définis : ${budgets.filter(b => b.limit > 0).length}
    Projets en cours : ${projects.length}
    Dernières transactions : ${JSON.stringify(transactions.slice(0, 5))}
  `;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: `Tu es un coach financier expert. Analyse ces données et donne 3 conseils concrets en français (court, max 200 mots). Context: ${context}`,
    });
    return response.text;
  } catch (error) {
    console.error("Error fetching Gemini advice:", error);
    return "Je n'ai pas pu analyser vos données. Vérifiez votre connexion ou essayez plus tard.";
  }
};

export const explainFinancialData = async (title: string, data: any) => {
  const ai = getAI();
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: `Explique ce résultat financier "${title}" de manière simple. Données : ${JSON.stringify(data)}. Réponds en 2 phrases max en français.`,
    });
    return response.text;
  } catch (error) {
    console.error("Explanation error:", error);
    return "Analyse indisponible.";
  }
};

export const solveFinancialQuery = async (query: string) => {
  const ai = getAI();
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: query,
      config: {
        systemInstruction: "Tu es un assistant expert en finance personnelle. Réponds de façon précise, pédagogue et encourageante en français.",
      }
    });
    return response.text;
  } catch (error) {
    console.error("Query error:", error);
    return "Désolé, je rencontre une difficulté technique pour répondre.";
  }
};
