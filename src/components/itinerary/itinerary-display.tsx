"use client";

import React, { useState } from "react";
import { 
  type GenerateItineraryOutput, 
} from "@/ai/flows/generate-itinerary-flow";
import { 
  Calendar, 
  MapPin, 
  Plane, 
  Utensils, 
  Hotel, 
  Clock, 
  CheckCircle2, 
  MoreHorizontal, 
  Download, 
  Share2, 
  Plus, 
  DollarSign, 
  ChevronRight,
  Sparkles,
  ArrowRight,
  Info
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { ItineraryRefinementChat } from "./itinerary-refinement-chat";
import { 
  PieChart, 
  Pie, 
  Cell, 
  ResponsiveContainer, 
  Legend, 
  Tooltip as ChartTooltip 
} from "recharts";
import { 
  ChartContainer, 
  ChartTooltipContent 
} from "@/components/ui/chart";

interface ItineraryDisplayProps {
  itinerary: GenerateItineraryOutput;
  onNewTrip: () => void;
}

export function ItineraryDisplay({ itinerary, onNewTrip }: ItineraryDisplayProps) {
  const [activeDay, setActiveDay] = useState("1");
  const [refinedItinerary, setRefinedItinerary] = useState<GenerateItineraryOutput | null>(null);

  const currentItinerary = refinedItinerary || itinerary;

  // Prepare chart data
  const chartData = [
    { name: 'Activities', value: currentItinerary.itinerary.reduce((acc, day) => acc + day.activities.reduce((a, act) => a + act.estimatedCost, 0), 0) },
    { name: 'Meals', value: currentItinerary.itinerary.reduce((acc, day) => acc + day.meals.reduce((a, m) => a + m.estimatedCost, 0), 0) },
    { name: 'Accommodations', value: currentItinerary.accommodationSuggestions.reduce((acc, accm) => acc + (accm.estimatedCostPerNight * currentItinerary.itinerary.length), 0) },
  ];

  const COLORS = ['#E92063', '#F472B6', '#FBCFE8'];

  const handleRefine = (newItineraryText: string) => {
    // Note: The Genkit flow returns a string for refinement. 
    // For a real app, we'd need to re-parse or handle this properly.
    // In this UI demo, we'll simulate the update if needed or just show the string.
    // Since our prompt returns a string "refinedItinerary", let's just toast for now 
    // or try to show it differently.
    console.log("Refined Itinerary Received", newItineraryText);
  };

  const handleExportPDF = () => {
    window.print();
  };

  return (
    <div className="min-h-screen bg-background pb-20">
      {/* Header */}
      <div className="bg-white border-b sticky top-0 z-40 backdrop-blur-md bg-white/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex justify-between items-center">
          <div className="flex items-center gap-3">
            <Button variant="ghost" size="sm" onClick={onNewTrip} className="rounded-full">
              <ArrowRight className="rotate-180 h-4 w-4 mr-1" />
              New Plan
            </Button>
            <Separator orientation="vertical" className="h-6" />
            <div className="flex items-center gap-2">
              <Plane className="h-5 w-5 text-primary" />
              <h1 className="font-bold font-headline hidden sm:block">WanderWise AI</h1>
            </div>
          </div>
          <div className="flex gap-2">
            <Button variant="outline" size="sm" onClick={handleExportPDF} className="rounded-full">
              <Download className="h-4 w-4 mr-2" />
              PDF
            </Button>
            <Button variant="outline" size="sm" className="rounded-full hidden sm:flex">
              <Calendar className="h-4 w-4 mr-2" />
              Google Cal
            </Button>
            <Button variant="outline" size="sm" className="rounded-full">
              <Share2 className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          {/* Main Content (Days & Itinerary) */}
          <div className="lg:col-span-8 space-y-8">
            {/* Summary Card */}
            <Card className="border-none shadow-xl shadow-primary/5 bg-white overflow-hidden">
              <div className="h-32 bg-primary/10 relative">
                <div className="absolute inset-0 bg-grid-pattern opacity-20" />
                <div className="absolute bottom-4 left-6 flex items-center gap-4">
                  <div className="bg-white p-3 rounded-2xl shadow-lg border border-primary/20">
                    <Sparkles className="h-6 w-6 text-primary" />
                  </div>
                  <div>
                    <h2 className="text-2xl font-bold font-headline text-primary-foreground drop-shadow-sm brightness-0 contrast-200">Trip Overview</h2>
                  </div>
                </div>
              </div>
              <CardContent className="p-8 pt-6">
                <p className="text-xl leading-relaxed italic text-muted-foreground mb-6">
                  "{currentItinerary.tripSummary}"
                </p>
                <div className="flex flex-wrap gap-4">
                  <Badge variant="secondary" className="px-4 py-2 rounded-xl bg-primary/5 text-primary border-none">
                    <Clock className="h-3 w-3 mr-2" />
                    {currentItinerary.itinerary.length} Days
                  </Badge>
                  <Badge variant="secondary" className="px-4 py-2 rounded-xl bg-primary/5 text-primary border-none">
                    <DollarSign className="h-3 w-3 mr-1" />
                    {currentItinerary.totalEstimatedCost} Total Est.
                  </Badge>
                  <Badge variant="secondary" className="px-4 py-2 rounded-xl bg-primary/5 text-primary border-none">
                    <MapPin className="h-3 w-3 mr-2" />
                    Local Favorites
                  </Badge>
                </div>
              </CardContent>
            </Card>

            {/* Day Selector Tabs */}
            <Tabs defaultValue="1" value={activeDay} onValueChange={setActiveDay} className="w-full">
              <TabsList className="w-full justify-start bg-white border h-14 p-1 rounded-2xl mb-8 overflow-x-auto overflow-y-hidden">
                {currentItinerary.itinerary.map((day) => (
                  <TabsTrigger 
                    key={day.dayNumber} 
                    value={day.dayNumber.toString()}
                    className="flex-1 rounded-xl data-[state=active]:bg-primary data-[state=active]:text-white transition-all h-full"
                  >
                    Day {day.dayNumber}
                  </TabsTrigger>
                ))}
              </TabsList>

              {currentItinerary.itinerary.map((day) => (
                <TabsContent key={day.dayNumber} value={day.dayNumber.toString()} className="space-y-6">
                  {/* Transportation Day Hint */}
                  <div className="flex items-center gap-3 bg-secondary/30 p-4 rounded-2xl text-sm font-medium">
                    <Plane className="h-5 w-5 text-primary" />
                    <span>Getting around: {day.transportation}</span>
                  </div>

                  {/* Activities */}
                  <div className="grid grid-cols-1 gap-6">
                    {day.activities.map((activity, idx) => (
                      <div key={idx} className="group relative pl-8 border-l-2 border-primary/20 pb-8 last:pb-0">
                        <div className="absolute left-[-9px] top-0 h-4 w-4 bg-white border-2 border-primary rounded-full z-10 group-hover:bg-primary transition-colors" />
                        <Card className="border-none shadow-sm group-hover:shadow-md transition-all overflow-hidden rounded-2xl">
                          <div className="flex flex-col md:flex-row">
                            <div className="p-6 md:w-3/4">
                              <div className="flex items-center gap-2 mb-2">
                                <span className="text-xs font-bold text-primary px-2 py-0.5 bg-primary/10 rounded-full">{activity.time}</span>
                                <span className="text-xs text-muted-foreground">•</span>
                                <span className="text-xs font-medium flex items-center gap-1">
                                  <MapPin className="h-3 w-3" />
                                  {activity.location}
                                </span>
                              </div>
                              <h3 className="text-xl font-bold mb-2">{activity.description}</h3>
                              <div className="flex flex-wrap gap-2 mt-4">
                                {activity.tips.map((tip, tIdx) => (
                                  <Badge key={tIdx} variant="outline" className="text-[10px] font-medium border-dashed bg-muted/20">
                                    <Info className="h-2.5 w-2.5 mr-1" />
                                    {tip}
                                  </Badge>
                                ))}
                              </div>
                            </div>
                            <div className="p-6 md:w-1/4 bg-muted/30 flex flex-col items-center justify-center text-center">
                              <span className="text-xs text-muted-foreground font-bold uppercase tracking-wider mb-1">Cost Est.</span>
                              <span className="text-2xl font-black text-foreground">${activity.estimatedCost}</span>
                            </div>
                          </div>
                        </Card>
                      </div>
                    ))}
                  </div>

                  {/* Meals Section */}
                  <div className="mt-12">
                    <h4 className="text-lg font-bold mb-4 flex items-center gap-2">
                      <Utensils className="h-5 w-5 text-primary" />
                      Culinary Stops
                    </h4>
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                      {day.meals.map((meal, mIdx) => (
                        <Card key={mIdx} className="border-none shadow-sm rounded-2xl bg-white p-4">
                          <div className="flex items-center justify-between mb-2">
                            <Badge className="bg-primary/10 text-primary border-none text-[10px] uppercase font-bold tracking-tighter">
                              {meal.type}
                            </Badge>
                            <span className="text-sm font-bold text-foreground">${meal.estimatedCost}</span>
                          </div>
                          <p className="text-sm font-medium leading-tight">{meal.description}</p>
                        </Card>
                      ))}
                    </div>
                  </div>
                </TabsContent>
              ))}
            </Tabs>
          </div>

          {/* Sidebar (Budget & Tips) */}
          <div className="lg:col-span-4 space-y-8">
            {/* Budget Breakdown */}
            <Card className="border-none shadow-xl shadow-primary/5 bg-white rounded-3xl overflow-hidden">
              <CardHeader className="pb-2">
                <CardTitle className="text-lg font-bold flex items-center gap-2">
                  <DollarSign className="h-5 w-5 text-primary" />
                  Budget Breakdown
                </CardTitle>
                <CardDescription>Estimated for {itinerary.itinerary.length} days</CardDescription>
              </CardHeader>
              <CardContent className="p-0 flex flex-col items-center">
                <div className="h-64 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={chartData}
                        cx="50%"
                        cy="50%"
                        innerRadius={60}
                        outerRadius={80}
                        paddingAngle={5}
                        dataKey="value"
                      >
                        {chartData.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                        ))}
                      </Pie>
                      <ChartTooltip content={<ChartTooltipContent />} />
                      <Legend verticalAlign="bottom" height={36}/>
                    </PieChart>
                  </ResponsiveContainer>
                </div>
                <div className="p-6 w-full space-y-3">
                  <div className="flex justify-between items-center text-sm">
                    <span className="text-muted-foreground font-medium">Daily Average</span>
                    <span className="font-bold">${Math.round(currentItinerary.totalEstimatedCost / currentItinerary.itinerary.length)}</span>
                  </div>
                  <Separator />
                  <div className="flex justify-between items-center">
                    <span className="font-bold">Total Estimated</span>
                    <span className="text-xl font-black text-primary">${currentItinerary.totalEstimatedCost}</span>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Accommodation Suggestion */}
            <Card className="border-none shadow-xl shadow-primary/5 bg-white rounded-3xl overflow-hidden">
              <CardHeader className="pb-2">
                <CardTitle className="text-lg font-bold flex items-center gap-2">
                  <Hotel className="h-5 w-5 text-primary" />
                  Recommended Stay
                </CardTitle>
              </CardHeader>
              <CardContent className="p-6">
                {currentItinerary.accommodationSuggestions.map((acc, idx) => (
                  <div key={idx} className="space-y-3">
                    <div className="bg-primary/5 rounded-2xl p-4 border border-primary/10">
                      <h5 className="font-bold text-primary">{acc.name}</h5>
                      <p className="text-xs text-muted-foreground flex items-center gap-1 mb-2">
                        <MapPin className="h-3 w-3" /> {acc.location}
                      </p>
                      <div className="flex justify-between items-center">
                        <Badge variant="outline" className="text-[10px] uppercase font-bold">{acc.type}</Badge>
                        <span className="text-sm font-bold">${acc.estimatedCostPerNight}<span className="text-[10px] font-medium">/night</span></span>
                      </div>
                    </div>
                    {acc.bookingLink && (
                      <Button variant="link" className="p-0 h-auto text-xs font-bold text-primary" asChild>
                        <a href={acc.bookingLink} target="_blank" rel="noopener noreferrer">
                          View Details <ChevronRight className="h-3 w-3 ml-1" />
                        </a>
                      </Button>
                    )}
                  </div>
                ))}
              </CardContent>
            </Card>

            {/* Travel Tips */}
            <Card className="border-none shadow-xl shadow-primary/5 bg-primary/5 rounded-3xl overflow-hidden">
              <CardHeader>
                <CardTitle className="text-lg font-bold">Pro Travel Tips</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                {currentItinerary.generalTravelTips.map((tip, idx) => (
                  <div key={idx} className="flex gap-3">
                    <div className="h-5 w-5 shrink-0 bg-primary/20 rounded-full flex items-center justify-center">
                      <CheckCircle2 className="h-3 w-3 text-primary" />
                    </div>
                    <p className="text-sm leading-tight text-muted-foreground">{tip}</p>
                  </div>
                ))}
              </CardContent>
            </Card>
          </div>
        </div>
      </div>

      {/* Floating Refinement Chat */}
      <ItineraryRefinementChat 
        currentItinerary={JSON.stringify(currentItinerary)} 
        onRefined={handleRefine} 
      />
    </div>
  );
}
