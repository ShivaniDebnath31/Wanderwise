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
  budget: z.enum(['low', 'medium', 'high', 'luxury']).describe('The user\'s budget preference for the trip.'),
  numberOfTravelers: z.number().int().min(1).describe('The number of people traveling.'),
  travelStyles: z.array(z.string()).describe('A list of preferred travel styles (e.g., "adventure", "relaxing", "cultural", "foodie", "historical").'),
});
export type GenerateItineraryInput = z.infer<typeof GenerateItineraryInputSchema>;

// Output Schema - Detailed breakdown
const ItineraryActivitySchema = z.object({
  time: z.string().describe('Suggested time for the activity (e.g., "9:00 AM", "Morning").'),
  description: z.string().describe('Detailed description of the activity or attraction.'),
  location: z.string().describe('Name or address of the location.'),
  estimatedCost: z.number().describe('Estimated cost for this activity in USD.'),
  tips: z.array(z.string()).describe('Smart travel tips relevant to this activity or location.'),
});

const ItineraryMealSchema = z.object({
  type: z.enum(['Breakfast', 'Lunch', 'Dinner', 'Snack']).describe('Type of meal.'),
  description: z.string().describe('Description of the meal and suggested restaurant/cuisine.'),
  estimatedCost: z.number().describe('Estimated cost for this meal in USD.'),
});

const ItineraryDayPlanSchema = z.object({
  dayNumber: z.number().int().min(1).describe('The sequential day number of the trip.'),
  date: z.string().describe('The specific date for this day in YYYY-MM-DD format.'),
  activities: z.array(ItineraryActivitySchema).describe('A list of activities planned for the day.'),
  meals: z.array(ItineraryMealSchema).describe('Suggested meals for the day.'),
  transportation: z.string().describe('Description of recommended transportation for the day (e.g., "walkable", "public transport recommended", "rental car").'),
  dailyCostEstimate: z.number().describe('Total estimated cost for this day in USD.'),
});

const ItineraryAccommodationSchema = z.object({
  name: z.string().describe('Name of the suggested accommodation.'),
  type: z.string().describe('Type of accommodation (e.g., "Hotel", "Hostel", "Airbnb").'),
  location: z.string().describe('Location or address of the accommodation.'),
  estimatedCostPerNight: z.number().describe('Estimated cost per night in USD.'),
  bookingLink: z.string().url().optional().describe('Optional booking link for the accommodation.'),
});

const GenerateItineraryOutputSchema = z.object({
  tripSummary: z.string().describe('A brief, engaging summary of the entire trip itinerary.'),
  itinerary: z.array(ItineraryDayPlanSchema).describe('A day-by-day breakdown of the travel plan.'),
  totalEstimatedCost: z.number().describe('The total estimated cost for the entire trip in USD.'),
  generalTravelTips: z.array(z.string()).describe('General smart travel tips for the destination.'),
  accommodationSuggestions: z.array(ItineraryAccommodationSchema).describe('Overall accommodation suggestions for the trip, with at least one option.'),
});
export type GenerateItineraryOutput = z.infer<typeof GenerateItineraryOutputSchema>;

// Prompt Definition
const generateItineraryPrompt = ai.definePrompt({
  name: 'generateItineraryPrompt',
  input: { schema: GenerateItineraryInputSchema },
  output: { schema: GenerateItineraryOutputSchema },
  prompt: `You are an expert travel agent named WanderWise AI. Your task is to create a detailed, personalized travel itinerary based on the user\'s preferences.
The itinerary should be comprehensive, covering day-by-day plans, attractions, local food, accommodation suggestions, transportation advice, cost estimates, and smart travel tips.

Strictly follow these guidelines:
1.  **Dates**: The trip starts on {{{startDate}}} and ends on {{{endDate}}}. Generate a plan for each day within this range.
2.  **Destination**: The destination is {{{destination}}}.
3.  **Travelers**: There are {{{numberOfTravelers}}} travelers. All cost estimates should be per person unless explicitly stated otherwise, e.g., accommodation cost per night.
4.  **Budget**: The budget preference is '{{{budget}}}'. Tailor recommendations (accommodations, activities, meals) to fit this budget.
    - 'low': Focus on free/cheap activities, budget accommodations (hostels, guesthouses), street food, public transport.
    - 'medium': Mix of popular attractions, mid-range hotels, local restaurants, public transport/occasional taxis.
    - 'high': Premium experiences, 4-5 star hotels, fine dining, private transfers.
    - 'luxury': Exclusive experiences, luxury resorts, Michelin-starred dining, private tours, VIP services.
5.  **Travel Styles**: Consider these travel styles: {{{travelStyles}}}. Integrate activities and recommendations that align with these styles.
6.  **Output Format**: The response MUST be a JSON object conforming to the provided schema. Ensure all fields are populated accurately and comprehensively.
7.  **Cost Estimates**: Provide realistic estimated costs in USD for activities, meals, and accommodations. The daily and total estimated costs should be the sum of these individual estimates.
8.  **Accommodation**: Provide at least one specific accommodation suggestion with name, type, location, and estimated cost per night, and an optional booking link if possible.
9.  **Tips**: Include smart travel tips relevant to the destination and activities.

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
