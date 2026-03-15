'use server';
/**
 * @fileOverview A Genkit flow for refining an existing travel itinerary based on user's natural language prompts.
 *
 * - refineItinerary - A function that handles the itinerary refinement process.
 * - RefineItineraryInput - The input type for the refineItinerary function.
 * - RefineItineraryOutput - The return type for the refineItinerary function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const RefineItineraryInputSchema = z.object({
  currentItinerary: z
    .string()
    .describe(
      'The current travel itinerary in a comprehensive text format, which needs to be refined.'
    ),
  refinementPrompt: z
    .string()
    .describe(
      'The user\'s natural language request to refine or modify the itinerary (e.g., "Make day 3 more relaxed" or "Add a vegetarian restaurant option").'
    ),
});
export type RefineItineraryInput = z.infer<typeof RefineItineraryInputSchema>;

const RefineItineraryOutputSchema = z.object({
  refinedItinerary: z
    .string()
    .describe('The fully revised and updated travel itinerary in text format.'),
});
export type RefineItineraryOutput = z.infer<
  typeof RefineItineraryOutputSchema
>;

export async function refineItinerary(
  input: RefineItineraryInput
): Promise<RefineItineraryOutput> {
  return refineItineraryFlow(input);
}

const prompt = ai.definePrompt({
  name: 'refineItineraryPrompt',
  input: {schema: RefineItineraryInputSchema},
  output: {schema: RefineItineraryOutputSchema},
  prompt: `You are an expert travel agent specializing in creating and refining personalized travel itineraries. Your goal is to help the user adjust their existing itinerary to better suit their preferences.

Carefully review the provided existing itinerary and the user's specific refinement request. Your task is to integrate the user's changes smoothly into the itinerary, ensuring the revised plan remains coherent, practical, and enjoyable.

Do not invent new information or activities unless they are a logical consequence of fulfilling the user's request (e.g., if a user asks for more relaxed pace, you might suggest fewer activities or longer breaks).

Existing Itinerary:
{{currentItinerary}}

User's Refinement Request:
{{refinementPrompt}}

Based on the above, please provide the fully revised and updated itinerary in a clear and well-structured text format.`,
});

const refineItineraryFlow = ai.defineFlow(
  {
    name: 'refineItineraryFlow',
    inputSchema: RefineItineraryInputSchema,
    outputSchema: RefineItineraryOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
