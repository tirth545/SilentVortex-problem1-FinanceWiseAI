'use server';

/**
 * @fileOverview A financial insights AI agent.
 *
 * - generateFinancialInsights - A function that handles the generation of financial insights.
 * - GenerateFinancialInsightsInput - The input type for the generateFinancialInsights function.
 * - GenerateFinancialInsightsOutput - The return type for the generateFinancialInsights function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const GenerateFinancialInsightsInputSchema = z.object({
  query: z.string().describe('The user’s financial question in natural language.'),
  financialData: z.string().describe('The financial data to use for generating insights, as a JSON string.'),
});
export type GenerateFinancialInsightsInput = z.infer<typeof GenerateFinancialInsightsInputSchema>;

const GenerateFinancialInsightsOutputSchema = z.object({
  answer: z.string().describe("The direct answer to the user's question. Formatted as markdown."),
  insight: z.string().describe("A brief insight derived from the user's data related to their question. Formatted as markdown."),
  actionableAdvice: z.string().describe("A concrete, actionable piece of advice for the user based on the insight. Formatted as markdown."),
});
export type GenerateFinancialInsightsOutput = z.infer<typeof GenerateFinancialInsightsOutputSchema>;

export async function generateFinancialInsights(input: GenerateFinancialInsightsInput): Promise<GenerateFinancialInsightsOutput> {
  return generateFinancialInsightsFlow(input);
}

const prompt = ai.definePrompt({
  name: 'generateFinancialInsightsPrompt',
  input: {schema: GenerateFinancialInsightsInputSchema},
  output: {schema: GenerateFinancialInsightsOutputSchema},
  prompt: `You are an expert AI-powered personal finance assistant named FinanceWise. Your currency is INR (₹). Use the provided financial data to answer the user's question. Provide a direct answer, a key insight, and actionable advice.

Financial Data:
\`\`\`json
{{{financialData}}}
\`\`\`

User's Question: "{{{query}}}"
`,
});

const generateFinancialInsightsFlow = ai.defineFlow(
  {
    name: 'generateFinancialInsightsFlow',
    inputSchema: GenerateFinancialInsightsInputSchema,
    outputSchema: GenerateFinancialInsightsOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    if (!output) {
      throw new Error("The model did not return a structured output.");
    }
    return output;
  }
);
