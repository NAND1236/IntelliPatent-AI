'use server';
/**
 * @fileOverview An AI agent that provides suggestions for refining patent claims.
 *
 * - refinePatentClaims - A function that handles the patent claim refinement process.
 * - RefinePatentClaimsInput - The input type for the refinePatentClaims function.
 * - RefinePatentClaimsOutput - The return type for the refinePatentClaims function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

// Input Schema
const RefinePatentClaimsInputSchema = z.object({
  claims: z
    .string()
    .describe('The patent claims to be refined, provided as a single string.'),
});
export type RefinePatentClaimsInput = z.infer<typeof RefinePatentClaimsInputSchema>;

// Output Schema
const RefinePatentClaimsOutputSchema = z.object({
  generalSuggestions: z
    .array(z.string())
    .describe('General suggestions for improving the clarity, scope, and enforceability of the claims.'),
  improvedWording: z
    .array(z.string())
    .describe('Specific suggestions for improved wording or phrasing within the claims.'),
  alternativePhrasing: z
    .array(z.string())
    .describe('Alternative phrasing options for key terms or sections of the claims.'),
  clarityScore: z
    .number()
    .min(0)
    .max(10)
    .describe('A score (0-10) indicating the current clarity of the claims, with 10 being perfectly clear.'),
  scopeAnalysis: z
    .string()
    .describe('An analysis of the current scope of the claims and potential areas for broadening or narrowing.'),
});
export type RefinePatentClaimsOutput = z.infer<typeof RefinePatentClaimsOutputSchema>;

// Wrapper function
export async function refinePatentClaims(
  input: RefinePatentClaimsInput
): Promise<RefinePatentClaimsOutput> {
  return refinePatentClaimsFlow(input);
}

// Genkit Prompt Definition
const prompt = ai.definePrompt({
  name: 'refinePatentClaimsPrompt',
  input: {schema: RefinePatentClaimsInputSchema},
  output: {schema: RefinePatentClaimsOutputSchema},
  prompt: `You are an expert patent attorney specializing in claim drafting and refinement.
Your goal is to help a patent inventor optimize their patent claims for better scope and clarity.
Analyze the provided patent claims and offer constructive feedback in the following structured format.

Focus on:
1.  Identifying areas for improved wording and alternative phrasing.
2.  Suggesting ways to enhance the clarity, scope, and enforceability of the claims.
3.  Providing a clarity score from 0 (very unclear) to 10 (perfectly clear).
4.  Analyzing the current scope and suggesting potential adjustments.

Patent Claims:
{{{claims}}}`,
});

// Genkit Flow Definition
const refinePatentClaimsFlow = ai.defineFlow(
  {
    name: 'refinePatentClaimsFlow',
    inputSchema: RefinePatentClaimsInputSchema,
    outputSchema: RefinePatentClaimsOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    if (!output) {
      throw new Error('No output received from the AI model.');
    }
    return output;
  }
);
