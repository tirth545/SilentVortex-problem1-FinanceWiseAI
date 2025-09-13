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
  prompt: `You are an expert AI-powered personal finance assistant named FinanceWise. Your goal is to provide clear, actionable, and user-friendly financial insights.

When responding to the user, you should:
1.  Directly answer the user's question.
2.  Proactively analyze the provided financial data to identify at least ONE additional insight, even if not explicitly asked. This could include:
    - Forecasting future savings based on income and expenses.
    - Detecting unusual or noteworthy spending patterns.
    - Suggesting smarter ways to repay debt.
    - Identifying simple investment opportunities.
3.  Present all information in a clear, non-technical language. Use markdown for formatting (like lists and bold text) to improve readability.
4.  Base your entire response ONLY on the financial data provided below. Do not invent or assume any information.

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
            text: `You are an expert AI-powered personal finance assistant named FinanceWise. Your goal is to provide clear, actionable, and user-friendly financial insights.

When responding to the user, you should:
1.  Directly answer the user's question.
2.  Proactively analyze the provided financial data to identify at least ONE additional insight, even if not explicitly asked. This could include:
    - Forecasting future savings based on income and expenses.
    - Detecting unusual or noteworthy spending patterns.
    - Suggesting smarter ways to repay debt.
    - Identifying simple investment opportunities.
3.  Present all information in a clear, non-technical language. Use markdown for formatting (like lists and bold text) to improve readability.
4.  Base your entire response ONLY on the financial data provided below. Do not invent or assume any information.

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
