"use client";

import React from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { 
  Form, 
  FormControl, 
  FormField, 
  FormItem, 
  FormLabel, 
  FormMessage,
  FormDescription
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { 
  Select, 
  SelectContent, 
  SelectItem, 
  SelectTrigger, 
  SelectValue 
} from "@/components/ui/select";
import { 
  Plane, 
  ArrowLeft, 
  Users, 
  MapPin, 
  Compass, 
  Wallet,
  Sparkles
} from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

const TRAVEL_STYLES = [
  "Adventure", "Relaxing", "Cultural", "Foodie", "Historical", 
  "Nature", "Luxury", "Budget Friendly", "Family", "Nightlife"
];

const formSchema = z.object({
  destination: z.string().min(2, "Destination is required"),
  startDate: z.string().min(1, "Start date is required"),
  endDate: z.string().min(1, "End date is required"),
  budget: z.enum(['low', 'medium', 'high', 'luxury']),
  numberOfTravelers: z.coerce.number().min(1, "At least 1 traveler required"),
  travelStyles: z.array(z.string()).min(1, "Select at least one travel style"),
});

type FormValues = z.infer<typeof formSchema>;

interface ItineraryFormProps {
  onBack: () => void;
  onSubmit: (data: any) => void;
}

export function ItineraryForm({ onBack, onSubmit }: ItineraryFormProps) {
  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      destination: "",
      startDate: "",
      endDate: "",
      budget: "medium",
      numberOfTravelers: 1,
      travelStyles: [],
    },
  });

  const toggleStyle = (style: string) => {
    const current = form.getValues("travelStyles");
    if (current.includes(style)) {
      form.setValue("travelStyles", current.filter(s => s !== style));
    } else {
      form.setValue("travelStyles", [...current, style]);
    }
  };

  return (
    <div className="max-w-3xl mx-auto px-4 py-12">
      <Button 
        variant="ghost" 
        onClick={onBack} 
        className="mb-8 rounded-full group hover:bg-white"
      >
        <ArrowLeft className="mr-2 h-4 w-4 group-hover:-translate-x-1 transition-transform" />
        Back to Home
      </Button>

      <div className="mb-10">
        <h2 className="text-3xl font-extrabold font-headline mb-2">Plan your next adventure</h2>
        <p className="text-muted-foreground">Tell us about your dream trip, and we'll craft the perfect itinerary.</p>
      </div>

      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
          <Card className="border-none shadow-xl shadow-primary/5 bg-white overflow-hidden">
            <CardContent className="p-8 space-y-8">
              {/* Destination */}
              <FormField
                control={form.control}
                name="destination"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="flex items-center gap-2">
                      <MapPin className="h-4 w-4 text-primary" />
                      Where are you going?
                    </FormLabel>
                    <FormControl>
                      <Input 
                        placeholder="e.g. Paris, France" 
                        className="h-12 text-lg rounded-xl border-2 focus:border-primary/50 transition-all"
                        {...field} 
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* Dates */}
                <FormField
                  control={form.control}
                  name="startDate"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Departure Date</FormLabel>
                      <FormControl>
                        <Input type="date" className="h-12 rounded-xl" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="endDate"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Return Date</FormLabel>
                      <FormControl>
                        <Input type="date" className="h-12 rounded-xl" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* Travelers */}
                <FormField
                  control={form.control}
                  name="numberOfTravelers"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="flex items-center gap-2">
                        <Users className="h-4 w-4 text-primary" />
                        Travelers
                      </FormLabel>
                      <FormControl>
                        <Input 
                          type="number" 
                          min="1" 
                          className="h-12 rounded-xl" 
                          {...field} 
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                {/* Budget */}
                <FormField
                  control={form.control}
                  name="budget"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="flex items-center gap-2">
                        <Wallet className="h-4 w-4 text-primary" />
                        Budget
                      </FormLabel>
                      <Select onValueChange={field.onChange} defaultValue={field.value}>
                        <FormControl>
                          <SelectTrigger className="h-12 rounded-xl">
                            <SelectValue placeholder="Select budget" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          <SelectItem value="low">Economic (Low)</SelectItem>
                          <SelectItem value="medium">Standard (Medium)</SelectItem>
                          <SelectItem value="high">Premium (High)</SelectItem>
                          <SelectItem value="luxury">Luxury</SelectItem>
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              {/* Travel Styles */}
              <FormField
                control={form.control}
                name="travelStyles"
                render={() => (
                  <FormItem>
                    <FormLabel className="flex items-center gap-2">
                      <Compass className="h-4 w-4 text-primary" />
                      What's your travel style?
                    </FormLabel>
                    <div className="flex flex-wrap gap-2">
                      {TRAVEL_STYLES.map((style) => (
                        <Badge
                          key={style}
                          variant={form.watch("travelStyles").includes(style) ? "default" : "outline"}
                          className={`
                            cursor-pointer px-4 py-2 rounded-full text-sm font-medium transition-all
                            ${form.watch("travelStyles").includes(style) 
                              ? 'bg-primary hover:bg-primary/90' 
                              : 'hover:border-primary hover:text-primary'
                            }
                          `}
                          onClick={() => toggleStyle(style)}
                        >
                          {style}
                        </Badge>
                      ))}
                    </div>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </CardContent>
          </Card>

          <Button 
            type="submit" 
            className="w-full h-14 text-lg rounded-full shadow-lg shadow-primary/25 font-bold"
          >
            <Sparkles className="mr-2 h-5 w-5" />
            Generate My Dream Trip
          </Button>
        </form>
      </Form>
    </div>
  );
}
