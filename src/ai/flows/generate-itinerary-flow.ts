'use server';
/**
 * @fileOverview A Genkit flow for generating comprehensive, personalized travel itineraries.
 *
 * - generateItinerary - A function that handles the itinerary generation process.
 * - GenerateItineraryInput - The input type for the generateItinerary function.
 * - GenerateItineraryOutput - The return type for the generateItinerary function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

// Input Schema
const GenerateItineraryInputSchema = z.object({
  destination: z.string().describe('The desired travel destination (e.g., "Paris, France").'),
  startDate: z.string().describe('The start date of the trip in YYYY-MM-DD format.'),
  endDate: z.string().describe('The end date of the trip in YYYY-MM-DD format.'),
  budget: z.string().describe('The user\'s budget preference for the trip (e.g., "low", "medium", "high", "luxury" or a specific amount like "2000 USD").'),
  numberOfTravelers: z.number().int().min(1).describe('The number of people traveling.'),
  travelStyles: z.array(z.string()).describe('A list of preferred travel styles (e.g., "adventure", "relaxing", "cultural", "foodie", "historical").'),
  durationDays: z.number().optional().describe('Total number of days for the trip.'),
});
export type GenerateItineraryInput = z.infer<typeof GenerateItineraryInputSchema>;

// Output Schema - Detailed breakdown
const ItineraryActivitySchema = z.object({
  time: z.string().describe('Suggested time for the activity (e.g., "9:00 AM", "Morning").'),
  description: z.string().describe('A concise, impactful heading or title for the activity. Avoid long paragraphs.'),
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
  transportation: z.string().describe('Description of recommended transportation for the day (e.g., "walkable", "public transport recommended", "rental car").'),
  dailyCostEstimate: z.number().describe('Total estimated cost for this day in local currency.'),
});

const ItineraryAccommodationSchema = z.object({
  name: z.string().describe('Name of the suggested accommodation.'),
  type: z.string().describe('Type of accommodation (e.g., "Hotel", "Hostel", "Airbnb").'),
  location: z.string().describe('Location or address of the accommodation.'),
  coordinates: z.object({
    lat: z.number().describe('Latitude of the accommodation.'),
    lng: z.number().describe('Longitude of the accommodation.'),
  }).optional(),
  estimatedCostPerNight: z.number().describe('Estimated cost per night in local currency.'),
  bookingLink: z.string().url().optional().describe('Optional booking link for the accommodation.'),
});

const SmartTravelInfoSchema = z.object({
  weather: z.string().describe('Expected weather conditions and advice (e.g., "Expect mild temperatures (18-25°C). Light rain possible...").'),
  packingSuggestions: z.array(z.string()).describe('List of recommended items to pack.'),
  localEtiquette: z.array(z.string()).describe('Important cultural or behavioral tips.'),
  emergencyContacts: z.array(z.string()).describe('Local emergency numbers and helpful contacts (e.g., "Police: 110").'),
});

const GenerateItineraryOutputSchema = z.object({
  tripSummary: z.string().describe('A brief, engaging summary of the entire trip itinerary.'),
  currency: z.object({
    code: z.string().describe('The ISO currency code for the destination (e.g., "EUR", "JPY", "USD").'),
    symbol: z.string().describe('The currency symbol (e.g., "€", "¥", "$").'),
  }),
  itinerary: z.array(ItineraryDayPlanSchema).describe('A day-by-day breakdown of the travel plan.'),
  totalEstimatedCost: z.number().describe('The total estimated cost for the entire trip in local currency.'),
  smartTravelInfo: SmartTravelInfoSchema.describe('Comprehensive local travel intelligence.'),
  accommodationSuggestions: z.array(ItineraryAccommodationSchema).describe('Overall accommodation suggestions for the trip, with at least one option.'),
});
export type GenerateItineraryOutput = z.infer<typeof GenerateItineraryOutputSchema>;

// Prompt Definition
const generateItineraryPrompt = ai.definePrompt({
  name: 'generateItineraryPrompt',
  input: { schema: GenerateItineraryInputSchema },
  output: { schema: GenerateItineraryOutputSchema },
  prompt: `You are an expert travel agent named WanderWise AI. Your task is to create a detailed, personalized travel itinerary based on the user\'s preferences.

Strictly follow these guidelines:
1.  **CURRENCY**: Use the local currency of the destination ({{{destination}}}) for ALL cost estimates. Provide the correct currency symbol and ISO code.
2.  **GEOGRAPHY**: Provide approximate latitude and longitude coordinates for every activity and accommodation so they can be plotted on a map.
3.  **Dates**: The trip starts on {{{startDate}}} and ends on {{{endDate}}}. Generate a plan for each day within this range.
4.  **Destination**: The destination is {{{destination}}}.
5.  **Travelers**: There are {{{numberOfTravelers}}} travelers. All cost estimates should be per person unless explicitly stated otherwise.
6.  **Budget**: The budget preference is '{{{budget}}}'. Tailor recommendations to fit this budget.
7.  **Travel Styles**: Consider these travel styles: {{{travelStyles}}}.
8.  **Activity Headings**: For each activity, provide a short, catchy title or heading (e.g., "The Louvre Museum Tour") in the 'description' field. Do NOT provide long paragraphs of text. Use the 'tips' array for any specific advice.
9.  **Output Format**: The response MUST be a JSON object conforming to the provided schema.
10. **Cost Estimates**: Provide realistic estimated costs in LOCAL CURRENCY for activities, meals, and accommodations.
11. **Accommodation**: Provide at least one specific accommodation suggestion with coordinates.
12. **Culinary Stops**: For every meal (Breakfast, Lunch, Dinner), you MUST suggest a specific restaurant or local food spot (restaurantName), describe why it's great (description), identify a specific "must-try" dish (mustTryFood), and explain the cultural context or typical cuisine of that place (culturalContext).
13. **Smart Travel Info**: Research and provide accurate local weather, packing lists, cultural etiquette, and emergency contact numbers for the destination.

Generate the personalized itinerary now.`,
});

// Flow Definition
const generateItineraryFlow = ai.defineFlow(
  {
    name: 'generateItineraryFlow',
    inputSchema: GenerateItineraryInputSchema,
    outputSchema: GenerateItineraryOutputSchema,
  },
  async (input) => {
    const {output} = await generateItineraryPrompt(input);
    if (!output) {
      throw new Error('Failed to generate itinerary: output was null or undefined.');
    }
    return output;
  }
);

// Wrapper function for external calls
export async function generateItinerary(
  input: GenerateItineraryInput
): Promise<GenerateItineraryOutput> {
  return generateItineraryFlow(input);
}
