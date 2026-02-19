'use server';
/**
 * @fileOverview A Genkit flow for AI-powered patent similarity search.
 *
 * - patentSimilaritySearch - A function that handles the patent similarity search process.
 * - PatentSimilaritySearchInput - The input type for the patentSimilaritySearch function.
 * - PatentSimilaritySearchOutput - The return type for the patentSimilaritySearch function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const PatentSimilaritySearchInputSchema = z.object({
  patentDocument: z
    .string()
    .describe(
      "The patent document content as a data URI, which must include a MIME type and use Base64 encoding. Expected format: 'data:<mimetype>;base64,<encoded_data>'. The content can be a text-based document or an image representation of the patent."
    )
});
export type PatentSimilaritySearchInput = z.infer<typeof PatentSimilaritySearchInputSchema>;

const SimilarPatentSchema = z.object({
  title: z.string().describe('The title of the similar patent or prior art.'),
  description:
    z.string().describe('A brief summary or description of the similar patent or prior art.'),
  similarityScore:
    z.number()
      .describe('A score between 0 and 1 indicating how similar this patent is to the input patent, where 1 is identical.')
      .min(0)
      .max(1),
});

const PatentSimilaritySearchOutputSchema = z.object({
  similarPatents: z
    .array(SimilarPatentSchema)
    .describe('A list of highly similar existing patents or prior art, each with a title, description, and similarity score.'),
});
export type PatentSimilaritySearchOutput = z.infer<typeof PatentSimilaritySearchOutputSchema>;

export async function patentSimilaritySearch(
  input: PatentSimilaritySearchInput
): Promise<PatentSimilaritySearchOutput> {
  return patentSimilaritySearchFlow(input);
}

const prompt = ai.definePrompt({
  name: 'patentSimilaritySearchPrompt',
  input: { schema: PatentSimilaritySearchInputSchema },
  output: { schema: PatentSimilaritySearchOutputSchema },
  prompt: `You are an expert patent attorney assistant. Your task is to analyze the provided patent document and identify highly similar existing patents or prior art from your knowledge base. For each similar patent found, provide its title, a brief description, and a similarity score between 0 and 1, where 1 means it is identical to the input patent.

Here is the patent document for analysis:
{{media url=patentDocument}}

If no highly similar patents are found, return an empty array for 'similarPatents'.
`,
});

const patentSimilaritySearchFlow = ai.defineFlow(
  {
    name: 'patentSimilaritySearchFlow',
    inputSchema: PatentSimilaritySearchInputSchema,
    outputSchema: PatentSimilaritySearchOutputSchema,
  },
  async (input) => {
    const {output} = await prompt(input);
    if (!output) {
      throw new Error('No output received from the AI model for patent similarity search.');
    }
    return output;
  }
);
