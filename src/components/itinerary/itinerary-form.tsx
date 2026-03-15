"use client";

import React, { useState, useEffect, useRef } from "react";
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
  Sparkles,
  Loader2,
  Search,
  Plus,
  Minus,
  CalendarDays,
  Coins
} from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";

const TRAVEL_STYLES = [
  "Adventure", "Relaxing", "Cultural", "Foodie", "Historical", 
  "Nature", "Luxury", "Budget Friendly", "Family", "Nightlife"
];

const formSchema = z.object({
  destination: z.string().min(2, "Destination is required"),
  startDate: z.string().min(1, "Start date is required"),
  endDate: z.string().min(1, "End date is required"),
  budget: z.string(),
  customBudgetValue: z.string().optional(),
  numberOfTravelers: z.coerce.number().min(1, "At least 1 traveler required"),
  travelStyles: z.array(z.string()).min(1, "Select at least one travel style"),
  durationDays: z.number().min(1).default(1),
});

type FormValues = z.infer<typeof formSchema>;

interface ItineraryFormProps {
  onBack: () => void;
  onSubmit: (data: any) => void;
}

interface Suggestion {
  display_name: string;
  place_id: number;
}

export function ItineraryForm({ onBack, onSubmit }: ItineraryFormProps) {
  const [suggestions, setSuggestions] = useState<Suggestion[]>([]);
  const [isSearching, setIsSearching] = useState(false);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [dateInputType, setDateInputType] = useState<"range" | "duration">("range");
  
  const suggestionRef = useRef<HTMLDivElement>(null);
  const debounceTimer = useRef<NodeJS.Timeout | null>(null);

  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      destination: "",
      startDate: "", 
      endDate: "",
      budget: "medium",
      customBudgetValue: "",
      numberOfTravelers: 1,
      travelStyles: [],
      durationDays: 1,
    },
  });

  // Set initial date on mount to avoid hydration mismatch
  useEffect(() => {
    const today = new Date().toISOString().split('T')[0];
    form.setValue("startDate", today);
    // Also set a default end date for initial range mode
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    form.setValue("endDate", tomorrow.toISOString().split('T')[0]);
  }, [form]);

  const watchedStartDate = form.watch("startDate");
  const watchedDurationDays = form.watch("durationDays");

  useEffect(() => {
    if (dateInputType === "duration" && watchedStartDate && typeof watchedDurationDays === 'number') {
      const start = new Date(watchedStartDate);
      
      // Check if the starting date is valid
      if (!isNaN(start.getTime())) {
        const end = new Date(start);
        end.setDate(start.getDate() + watchedDurationDays);
        
        // Final check before formatting to avoid RangeError
        if (!isNaN(end.getTime())) {
          form.setValue("endDate", end.toISOString().split('T')[0]);
        }
      }
    }
  }, [dateInputType, watchedStartDate, watchedDurationDays, form]);

  const toggleStyle = (style: string) => {
    const current = form.getValues("travelStyles");
    if (current.includes(style)) {
      form.setValue("travelStyles", current.filter(s => s !== style));
    } else {
      form.setValue("travelStyles", [...current, style]);
    }
  };

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (suggestionRef.current && !suggestionRef.current.contains(event.target as Node)) {
        setShowSuggestions(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleDestinationChange = (value: string) => {
    form.setValue("destination", value);
    if (debounceTimer.current) clearTimeout(debounceTimer.current);
    if (value.length < 3) {
      setSuggestions([]);
      setShowSuggestions(false);
      return;
    }

    setIsSearching(true);
    debounceTimer.current = setTimeout(async () => {
      try {
        const response = await fetch(
          `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(value)}&limit=5&addressdetails=1`
        );
        const data = await response.json();
        setSuggestions(data);
        setShowSuggestions(data.length > 0);
      } catch (error) {
        console.error("Failed to fetch suggestions:", error);
      } finally {
        setIsSearching(false);
      }
    }, 500);
  };

  const selectSuggestion = (suggestion: Suggestion) => {
    form.setValue("destination", suggestion.display_name);
    setShowSuggestions(false);
    setSuggestions([]);
  };

  const handleFormSubmit = (data: FormValues) => {
    const finalBudget = data.budget === "custom" ? data.customBudgetValue : data.budget;
    onSubmit({
      ...data,
      budget: finalBudget,
    });
  };

  const QuantityInput = ({ value, onChange, min = 1, label }: { value: number, onChange: (v: number) => void, min?: number, label?: string }) => (
    <div className="flex flex-col gap-2">
      {label && <span className="text-sm font-medium text-muted-foreground">{label}</span>}
      <div className="flex items-center bg-muted/30 rounded-xl p-1 w-fit border border-border">
        <Button 
          type="button" 
          variant="ghost" 
          size="icon" 
          className="h-10 w-10 rounded-lg hover:bg-white"
          onClick={() => onChange(Math.max(min, value - 1))}
        >
          <Minus className="h-4 w-4" />
        </Button>
        <div className="w-14 text-center font-bold text-lg">{value}</div>
        <Button 
          type="button" 
          variant="ghost" 
          size="icon" 
          className="h-10 w-10 rounded-lg hover:bg-white"
          onClick={() => onChange(value + 1)}
        >
          <Plus className="h-4 w-4" />
        </Button>
      </div>
    </div>
  );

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
        <form onSubmit={form.handleSubmit(handleFormSubmit)} className="space-y-8">
          <Card className="border-none shadow-xl shadow-primary/5 bg-white overflow-hidden">
            <CardContent className="p-8 space-y-8">
              <FormField
                control={form.control}
                name="destination"
                render={({ field }) => (
                  <FormItem className="relative">
                    <FormLabel className="flex items-center gap-2">
                      <MapPin className="h-4 w-4 text-primary" />
                      Where are you going?
                    </FormLabel>
                    <FormControl>
                      <div className="relative">
                        <Input 
                          placeholder="e.g. Paris, Tokyo, New York..." 
                          className="h-12 text-lg rounded-xl border-2 focus:border-primary/50 transition-all pr-10"
                          {...field}
                          onChange={(e) => handleDestinationChange(e.target.value)}
                          onFocus={() => suggestions.length > 0 && setShowSuggestions(true)}
                          autoComplete="off"
                        />
                        <div className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground">
                          {isSearching ? (
                            <Loader2 className="h-5 w-5 animate-spin text-primary" />
                          ) : (
                            <Search className="h-5 w-5" />
                          )}
                        </div>
                      </div>
                    </FormControl>
                    {showSuggestions && (
                      <Card 
                        ref={suggestionRef}
                        className="absolute z-50 w-full mt-2 shadow-2xl border border-primary/10 max-h-60 overflow-y-auto rounded-xl animate-in fade-in slide-in-from-top-2 duration-200"
                      >
                        <div className="p-1">
                          {suggestions.map((suggestion) => (
                            <button
                              key={suggestion.place_id}
                              type="button"
                              className="w-full text-left px-4 py-3 text-sm hover:bg-primary/5 rounded-lg transition-colors flex items-start gap-3 border-b border-muted last:border-0"
                              onClick={() => selectSuggestion(suggestion)}
                            >
                              <MapPin className="h-4 w-4 text-primary shrink-0 mt-0.5" />
                              <span className="line-clamp-2">{suggestion.display_name}</span>
                            </button>
                          ))}
                        </div>
                      </Card>
                    )}
                    <FormMessage />
                  </FormItem>
                )}
              />

              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <FormLabel className="flex items-center gap-2">
                    <CalendarDays className="h-4 w-4 text-primary" />
                    Trip Schedule
                  </FormLabel>
                  <Tabs value={dateInputType} onValueChange={(v: any) => setDateInputType(v)} className="w-auto">
                    <TabsList className="grid w-full grid-cols-2 h-9 rounded-lg p-1 bg-muted/50 border border-border">
                      <TabsTrigger value="range" className="rounded-md text-xs">Date Range</TabsTrigger>
                      <TabsTrigger value="duration" className="rounded-md text-xs">Duration</TabsTrigger>
                    </TabsList>
                  </Tabs>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 p-6 rounded-2xl bg-muted/10 border-2 border-dashed border-muted">
                  <FormField
                    control={form.control}
                    name="startDate"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className="text-xs text-muted-foreground uppercase font-bold tracking-wider">Departure Date</FormLabel>
                        <FormControl>
                          <Input type="date" className="h-12 rounded-xl bg-white" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  {dateInputType === "range" ? (
                    <FormField
                      control={form.control}
                      name="endDate"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel className="text-xs text-muted-foreground uppercase font-bold tracking-wider">Return Date</FormLabel>
                          <FormControl>
                            <Input type="date" className="h-12 rounded-xl bg-white" {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  ) : (
                    <FormField
                      control={form.control}
                      name="durationDays"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel className="text-xs text-muted-foreground uppercase font-bold tracking-wider">Number of Days</FormLabel>
                          <FormControl>
                            <QuantityInput 
                              value={field.value} 
                              onChange={field.onChange} 
                              min={1} 
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  )}
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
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
                        <QuantityInput 
                          value={field.value} 
                          onChange={(val) => field.onChange(val)} 
                          min={1} 
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <div className="space-y-4">
                  <FormField
                    control={form.control}
                    name="budget"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className="flex items-center gap-2">
                          <Wallet className="h-4 w-4 text-primary" />
                          Budget Range
                        </FormLabel>
                        <Select onValueChange={field.onChange} defaultValue={field.value}>
                          <FormControl>
                            <SelectTrigger className="h-12 rounded-xl bg-white border-2">
                              <SelectValue placeholder="Select budget" />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent className="rounded-xl">
                            <SelectItem value="low">Economic (Low)</SelectItem>
                            <SelectItem value="medium">Standard (Medium)</SelectItem>
                            <SelectItem value="high">Premium (High)</SelectItem>
                            <SelectItem value="luxury">Luxury</SelectItem>
                            <SelectItem value="custom">Custom Amount</SelectItem>
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  {form.watch("budget") === "custom" && (
                    <FormField
                      control={form.control}
                      name="customBudgetValue"
                      render={({ field }) => (
                        <FormItem className="animate-in fade-in slide-in-from-top-2 duration-300">
                          <FormLabel className="text-xs text-muted-foreground uppercase font-bold tracking-wider flex items-center gap-1">
                            <Coins className="h-3 w-3" />
                            Enter Custom Budget
                          </FormLabel>
                          <FormControl>
                            <Input 
                              placeholder="e.g. 5000 USD, 3000 EUR..." 
                              className="h-12 rounded-xl border-2"
                              {...field}
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  )}
                </div>
              </div>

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
                          className={cn(
                            "cursor-pointer px-4 py-2 rounded-full text-sm font-medium transition-all",
                            form.watch("travelStyles").includes(style) 
                              ? 'bg-primary hover:bg-primary/90 scale-105 shadow-md' 
                              : 'hover:border-primary hover:text-primary'
                          )}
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
            className="w-full h-14 text-lg rounded-full shadow-xl shadow-primary/25 font-bold transition-transform hover:scale-[1.02] active:scale-95"
          >
            <Sparkles className="mr-2 h-5 w-5" />
            Generate My Dream Trip
          </Button>
        </form>
      </Form>
    </div>
  );
}
