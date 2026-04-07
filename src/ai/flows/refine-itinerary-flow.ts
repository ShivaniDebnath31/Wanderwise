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

// Re-using the structure from generate-itinerary-flow to ensure UI consistency
const ItineraryActivitySchema = z.object({
  time: z.string().describe('Suggested time for the activity (e.g., "9:00 AM", "Morning").'),
  description: z.string().describe('A concise heading or title for the activity. No long paragraphs.'),
  location: z.string().describe('Name or address of the location.'),
  coordinates: z.object({
    lat: z.number().describe('Latitude of the location.'),
    lng: z.number().describe('Longitude of the location.'),
  }).optional(),
  estimatedCost: z.number().describe('Estimated cost for this activity in local currency.'),
  tips: z.array(z.string()).describe('Smart travel tips relevant to this activity or location.'),
});

const ItineraryMealSchema = z.object({
  type: z.enum(['Breakfast', 'Lunch', 'Dinner', 'Snack']).describe('Type of meal.'),
  restaurantName: z.string().describe('Name of a specific suggested restaurant or food place.'),
  description: z.string().describe('General description of the dining experience.'),
  mustTryFood: z.string().describe('A specific dish or item that is a "must-try" at this location.'),
  culturalContext: z.string().describe('Brief info about the cultural significance or typical cuisine of this food/place.'),
  estimatedCost: z.number().describe('Estimated cost for this meal in local currency.'),
});

const ItineraryDayPlanSchema = z.object({
  dayNumber: z.number().int().min(1).describe('The sequential day number of the trip.'),
  date: z.string().describe('The specific date for this day in YYYY-MM-DD format.'),
  activities: z.array(ItineraryActivitySchema).describe('A list of activities planned for the day.'),
  meals: z.array(ItineraryMealSchema).describe('Suggested meals for the day.'),
  transportation: z.string().describe('Description of recommended transportation for the day.'),
  dailyCostEstimate: z.number().describe('Total estimated cost for this day in local currency.'),
});

const ItineraryAccommodationSchema = z.object({
  name: z.string().describe('Name of the suggested accommodation.'),
  type: z.string().describe('Type of accommodation.'),
  location: z.string().describe('Location or address.'),
  coordinates: z.object({
    lat: z.number().describe('Latitude.'),
    lng: z.number().describe('Longitude.'),
  }).optional(),
  estimatedCostPerNight: z.number().describe('Estimated cost per night.'),
  bookingLink: z.string().url().optional().describe('Optional booking link.'),
});

const SmartTravelInfoSchema = z.object({
  weather: z.string().describe('Weather conditions.'),
  packingSuggestions: z.array(z.string()).describe('Packing list.'),
  localEtiquette: z.array(z.string()).describe('Cultural tips.'),
  emergencyContacts: z.array(z.string()).describe('Emergency numbers.'),
});

const RefineItineraryOutputSchema = z.object({
  tripSummary: z.string().describe('A brief, engaging summary of the updated trip.'),
  currency: z.object({
    code: z.string(),
    symbol: z.string(),
  }),
  itinerary: z.array(ItineraryDayPlanSchema).describe('The updated day-by-day breakdown.'),
  totalEstimatedCost: z.number().describe('The updated total cost.'),
  smartTravelInfo: SmartTravelInfoSchema,
  accommodationSuggestions: z.array(ItineraryAccommodationSchema),
});

const RefineItineraryInputSchema = z.object({
  currentItinerary: z
    .string()
    .describe(
      'The current travel itinerary in JSON format.'
    ),
  refinementPrompt: z
    .string()
    .describe(
      'The user\'s request to modify the itinerary.'
    ),
});

export type RefineItineraryInput = z.infer<typeof RefineItineraryInputSchema>;
export type RefineItineraryOutput = z.infer<typeof RefineItineraryOutputSchema>;

export async function refineItinerary(
  input: RefineItineraryInput
): Promise<RefineItineraryOutput> {
  return refineItineraryFlow(input);
}

const prompt = ai.definePrompt({
  name: 'refineItineraryPrompt',
  input: {schema: RefineItineraryInputSchema},
  output: {schema: RefineItineraryOutputSchema},
  prompt: `You are an expert travel agent. Your goal is to update an existing travel itinerary based on the user's specific request.

Strictly follow these formatting rules:
1. **Activity Titles**: Ensure all activity descriptions are concise headings or titles (e.g., "Visit the Eiffel Tower"). Avoid long descriptive paragraphs. Put additional details in the tips array if needed.
2. **Preserve Structure**: Maintain the JSON structure while applying the requested changes.

Current Itinerary (JSON):
{{currentItinerary}}

User's Request:
{{refinementPrompt}}

Provide the fully updated itinerary as a JSON object conforming to the schema.`,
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
