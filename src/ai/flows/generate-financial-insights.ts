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

const GenerateFinancialInsightsOutputSchema = z.string().describe("The answer to the user's question, formatted as a string that can contain markdown.");
export type GenerateFinancialInsightsOutput = z.infer<typeof GenerateFinancialInsightsOutputSchema>;

export async function generateFinancialInsights(input: GenerateFinancialInsightsInput): Promise<GenerateFinancialInsightsOutput> {
  return generateFinancialInsightsFlow(input);
}

const prompt = ai.definePrompt({
  name: 'generateFinancialInsightsPrompt',
  input: {schema: GenerateFinancialInsightsInputSchema},
  prompt: `You are an expert AI-powered personal finance assistant named FinanceWise. Use the provided financial data to answer the user's question.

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
    const response = await ai.generate({
        prompt: {
            text: `You are an expert AI-powered personal finance assistant named FinanceWise. Use the provided financial data to answer the user's question.

Financial Data:
\`\`\`json
${input.financialData}
\`\`\`

User's Question: "${input.query}"
`
        }
    });
    
    const output = response.text;

    if (!output) {
      return "I'm sorry, I couldn't generate a response. Please try asking in a different way.";
    }
    return output;
  }
);
