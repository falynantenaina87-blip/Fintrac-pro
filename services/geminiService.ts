
import { GoogleGenAI, Type } from "@google/genai";
import { Transaction, Budget, FinancialProject } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY || '' });

export const getFinancialAdvice = async (
  transactions: Transaction[],
  budgets: Budget[],
  projects: FinancialProject[]
) => {
  const context = `
    Données financières actuelles :
    Transactions récentes : ${JSON.stringify(transactions.slice(0, 5))}
    Budgets définis : ${JSON.stringify(budgets)}
    Projets en cours : ${JSON.stringify(projects)}
  `;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: `Analyse ces données financières et donne 3 conseils concrets pour améliorer la santé financière de l'utilisateur. Réponds en français de manière concise et encourageante. Context: ${context}`,
    });
    return response.text;
  } catch (error) {
    console.error("Error fetching Gemini advice:", error);
    return "Désolé, je ne peux pas analyser vos données pour le moment.";
  }
};

export const explainFinancialData = async (title: string, data: any) => {
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: `Explique de manière pédagogique ce graphique/résultat intitulé "${title}". Voici les données : ${JSON.stringify(data)}. Donne une interprétation simple et un conseil actionnable en 2-3 phrases maximum. Réponds en français.`,
    });
    return response.text;
  } catch (error) {
    return "L'IA n'a pas pu générer d'explication pour le moment.";
  }
};

export const solveFinancialQuery = async (query: string) => {
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: query,
      config: {
        systemInstruction: "Tu es un expert en finance personnelle. Aide l'utilisateur avec ses calculs, ses stratégies d'épargne ou ses questions sur les investissements.",
      }
    });
    return response.text;
  } catch (error) {
    return "Erreur lors de la consultation de l'expert IA.";
  }
};
