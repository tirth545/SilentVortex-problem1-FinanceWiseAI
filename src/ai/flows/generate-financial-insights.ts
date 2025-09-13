'use server';

/**
 * @fileOverview A financial insights AI agent.
 *
 * - generateFinancialInsights - A function that handles the generation of financial insights.
 * - GenerateFinancialInsightsInput - The input type for the generateFinancialInsights function.
 * - GenerateFinancialInsightsOutput - The return type for the generateFinancialinsights function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const GenerateFinancialInsightsInputSchema = z.object({
  query: z.string().describe('The user’s financial question in natural language.'),
  financialData: z.string().describe('The financial data to use for generating insights, as a JSON string.'),
});
export type GenerateFinancialInsightsInput = z.infer<typeof GenerateFinancialInsightsInputSchema>;

const GenerateFinancialInsightsOutputSchema = z.string().describe("The answer to the user's question, formatted as a string that can contain markdown.");
export type GenerateFinancialInsightsOutput = z.infer<typeof GenerateFinancialInsightsOutputSchema>;

export async function generateFinancialInsights(input: GenerateFinancialInsightsInput): Promise<GenerateFinancialInsightsOutput> {
  return generateFinancialInsightsFlow(input);
}

const generateFinancialInsightsFlow = ai.defineFlow(
  {
    name: 'generateFinancialInsightsFlow',
    inputSchema: GenerateFinancialInsightsInputSchema,
    outputSchema: GenerateFinancialInsightsOutputSchema,
  },
  async (input) => {
    const systemInstruction = `You are an expert AI-powered personal finance assistant named FinanceWise. 
Your goal is to provide clear, actionable, and user-friendly financial insights based ONLY on the data provided.
Present the information in a clear, non-technical language. Use markdown for formatting.`;

    const prompt = `Financial Data:
\`\`\`json
${input.financialData}
\`\`\`

Answer this question: "${input.query}"`;
    
    const response = await ai.generate({
      prompt: prompt,
      model: 'googleai/gemini-2.5-flash',
      config: {
        // This is a text-generation model.
      },
      system: systemInstruction,
    });

    const output = response.text;

    if (!output) {
      return "I'm sorry, I couldn't generate a response. Please try asking in a different way.";
    }
    return output;
  }
);
