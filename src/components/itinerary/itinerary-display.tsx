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
  Download, 
  Share2, 
  ChevronRight,
  Sparkles,
  ArrowRight,
  Info,
  Map as MapIcon,
  Navigation,
  CloudSun,
  ShieldCheck,
  Briefcase,
  Star
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { ItineraryRefinementChat } from "./itinerary-refinement-chat";
import { ShareDialog } from "./share-dialog";
import { 
  PieChart, 
  Pie, 
  Cell, 
  Legend, 
} from "recharts";
import { 
  ChartContainer, 
  ChartTooltip,
  ChartTooltipContent,
  type ChartConfig
} from "@/components/ui/chart";
import { cn } from "@/lib/utils";

interface ItineraryDisplayProps {
  itinerary: GenerateItineraryOutput;
  onNewTrip: () => void;
}

const chartConfig = {
  activities: {
    label: "Activities",
    color: "hsl(var(--chart-1))",
  },
  meals: {
    label: "Meals",
    color: "hsl(var(--chart-2))",
  },
  accommodations: {
    label: "Accommodations",
    color: "hsl(var(--chart-3))",
  },
} satisfies ChartConfig;

export function ItineraryDisplay({ itinerary, onNewTrip }: ItineraryDisplayProps) {
  const [activeDay, setActiveDay] = useState("1");
  const [refinedItinerary, setRefinedItinerary] = useState<GenerateItineraryOutput | null>(null);
  const [isChatOpen, setIsChatOpen] = useState(false);
  const [isShareOpen, setIsShareOpen] = useState(false);

  const currentItinerary = refinedItinerary || itinerary;
  const { symbol, code } = currentItinerary.currency;

  // Prepare chart data
  const chartData = [
    { 
      name: 'activities', 
      value: currentItinerary.itinerary.reduce((acc, day) => acc + day.activities.reduce((a, act) => a + act.estimatedCost, 0), 0),
      fill: "var(--color-activities)"
    },
    { 
      name: 'meals', 
      value: currentItinerary.itinerary.reduce((acc, day) => acc + day.meals.reduce((a, m) => a + m.estimatedCost, 0), 0),
      fill: "var(--color-meals)"
    },
    { 
      name: 'accommodations', 
      value: currentItinerary.accommodationSuggestions.reduce((acc, accm) => acc + (accm.estimatedCostPerNight * currentItinerary.itinerary.length), 0),
      fill: "var(--color-accommodations)"
    },
  ];

  const handleRefine = (newItinerary: GenerateItineraryOutput) => {
    setRefinedItinerary(newItinerary);
  };

  const handleExportPDF = () => {
    window.print();
  };

  // Flatten all locations for the map view
  const allLocations = [
    ...currentItinerary.accommodationSuggestions.map(a => ({ name: a.name, type: 'accommodation', coords: a.coordinates })),
    ...currentItinerary.itinerary.flatMap(d => d.activities.map(a => ({ name: a.location, type: 'activity', coords: a.coordinates })))
  ].filter(l => l.coords);

  return (
    <div className="min-h-screen bg-[#F8F9FC] pb-20 font-body">
      {/* Header */}
      <div className="bg-white border-b sticky top-0 z-40 backdrop-blur-md bg-white/80 no-print">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex justify-between items-center">
          <div className="flex items-center gap-3">
            <Button variant="ghost" size="sm" onClick={onNewTrip} className="rounded-full">
              <ArrowRight className="rotate-180 h-4 w-4 mr-1" />
              New Plan
            </Button>
            <Separator orientation="vertical" className="h-6" />
            <div className="flex items-center gap-2">
              <Plane className="h-5 w-5 text-[#E91E63]" />
              <h1 className="font-bold hidden sm:block text-[#1A1F36]">WanderWise AI</h1>
            </div>
          </div>
          <div className="flex gap-2 items-center">
            <Button 
              variant="default" 
              size="sm" 
              onClick={() => setIsChatOpen(true)} 
              className="rounded-full bg-[#E91E63] hover:bg-[#D81B60] text-white shadow-lg shadow-pink-500/10"
            >
              <Sparkles className="h-4 w-4 mr-2" />
              Customize with AI
            </Button>
            <Button variant="outline" size="sm" onClick={handleExportPDF} className="rounded-full">
              <Download className="h-4 w-4 mr-2" />
              PDF
            </Button>
            <Button variant="outline" size="sm" onClick={() => setIsShareOpen(true)} className="rounded-full">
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
            <Card className="border-none shadow-xl shadow-pink-500/5 bg-white overflow-hidden rounded-3xl">
              <div className="h-32 bg-[#E91E63]/5 relative">
                <div className="absolute inset-0 bg-grid-pattern opacity-10" />
                <div className="absolute bottom-4 left-6 flex items-center gap-4">
                  <div className="bg-white p-3 rounded-2xl shadow-lg border border-[#E91E63]/10">
                    <Sparkles className="h-6 w-6 text-[#E91E63]" />
                  </div>
                  <div>
                    <h2 className="text-2xl font-bold text-[#1A1F36]">Trip Overview</h2>
                  </div>
                </div>
              </div>
              <CardContent className="p-8 pt-6">
                <p className="text-xl leading-relaxed italic text-[#697386] mb-6">
                  "{currentItinerary.tripSummary}"
                </p>
                <div className="flex flex-wrap gap-4">
                  <Badge variant="secondary" className="px-4 py-2 rounded-xl bg-[#E91E63]/5 text-[#E91E63] border-none font-bold">
                    <Clock className="h-3 w-3 mr-2" />
                    {currentItinerary.itinerary.length} Days
                  </Badge>
                  <Badge variant="secondary" className="px-4 py-2 rounded-xl bg-[#E91E63]/5 text-[#E91E63] border-none font-bold">
                    <span className="font-bold mr-1">{symbol}</span>
                    {currentItinerary.totalEstimatedCost.toLocaleString()} {code}
                  </Badge>
                  <Badge variant="secondary" className="px-4 py-2 rounded-xl bg-[#E91E63]/5 text-[#E91E63] border-none font-bold">
                    <MapPin className="h-3 w-3 mr-2" />
                    Local Favorites
                  </Badge>
                </div>
              </CardContent>
            </Card>

            {/* Day Selector Tabs */}
            <Tabs defaultValue="1" value={activeDay} onValueChange={setActiveDay} className="w-full">
              <TabsList className="w-full justify-start bg-white border h-14 p-1 rounded-2xl mb-8 overflow-x-auto overflow-y-hidden no-print">
                {currentItinerary.itinerary.map((day) => (
                  <TabsTrigger 
                    key={day.dayNumber} 
                    value={day.dayNumber.toString()}
                    className="flex-1 rounded-xl data-[state=active]:bg-[#E91E63] data-[state=active]:text-white transition-all h-full font-bold"
                  >
                    Day {day.dayNumber}
                  </TabsTrigger>
                ))}
              </TabsList>

              {currentItinerary.itinerary.map((day) => (
                <TabsContent key={day.dayNumber} value={day.dayNumber.toString()} className="space-y-6">
                  {/* Transportation Day Hint */}
                  <div className="flex items-center gap-3 bg-white p-4 rounded-2xl text-sm font-medium border border-[#E91E63]/10 shadow-sm">
                    <Plane className="h-5 w-5 text-[#E91E63]" />
                    <span className="text-[#1A1F36]">Getting around: {day.transportation}</span>
                  </div>

                  {/* Activities */}
                  <div className="grid grid-cols-1 gap-6">
                    {day.activities.map((activity, idx) => (
                      <div key={idx} className="group relative pl-8 border-l-2 border-[#E91E63]/10 pb-8 last:pb-0">
                        <div className="absolute left-[-9px] top-0 h-4 w-4 bg-white border-2 border-[#E91E63] rounded-full z-10 group-hover:bg-[#E91E63] transition-colors" />
                        <Card className="border-none shadow-sm group-hover:shadow-md transition-all overflow-hidden rounded-3xl bg-white">
                          <div className="flex flex-col md:flex-row">
                            <div className="p-6 md:w-3/4">
                              <div className="flex items-center gap-2 mb-2">
                                <span className="text-[10px] font-bold text-[#E91E63] px-2 py-0.5 bg-[#E91E63]/10 rounded-full uppercase tracking-widest">{activity.time}</span>
                                <span className="text-xs text-muted-foreground">•</span>
                                <span className="text-xs font-bold flex items-center gap-1 text-[#697386]">
                                  <MapPin className="h-3 w-3" />
                                  {activity.location}
                                </span>
                              </div>
                              <h3 className="text-xl font-bold mb-3 text-[#1A1F36]">{activity.description}</h3>
                              <div className="flex flex-wrap gap-2 mt-4">
                                {activity.tips.map((tip, tIdx) => (
                                  <Badge key={tIdx} variant="outline" className="text-[10px] font-medium border-dashed bg-[#F8F9FC] text-[#697386] rounded-lg">
                                    <Info className="h-2.5 w-2.5 mr-1" />
                                    {tip}
                                  </Badge>
                                ))}
                              </div>
                            </div>
                            <div className="p-6 md:w-1/4 bg-[#F8F9FC] flex flex-col items-center justify-center text-center border-t md:border-t-0 md:border-l border-muted">
                              <span className="text-[10px] text-[#697386] font-bold uppercase tracking-widest mb-1">Est. Cost</span>
                              <span className="text-2xl font-black text-[#1A1F36]">{symbol}{activity.estimatedCost.toLocaleString()}</span>
                            </div>
                          </div>
                        </Card>
                      </div>
                    ))}
                  </div>

                  {/* Meals Section */}
                  <div className="mt-12">
                    <h4 className="text-lg font-bold mb-6 flex items-center gap-2 text-[#1A1F36]">
                      <Utensils className="h-5 w-5 text-[#E91E63]" />
                      Culinary Stops
                    </h4>
                    <div className="grid grid-cols-1 gap-6">
                      {day.meals.map((meal, mIdx) => (
                        <Card key={mIdx} className="border-none shadow-sm rounded-3xl bg-white p-6 hover:shadow-md transition-shadow relative overflow-hidden">
                           <div className="absolute top-0 right-0 w-32 h-32 bg-[#E91E63]/5 rounded-bl-full -mr-10 -mt-10" />
                          <div className="flex flex-col md:flex-row gap-6 relative z-10">
                            <div className="flex-1 space-y-4">
                              <div className="flex items-center justify-between">
                                <Badge className="bg-[#E91E63]/10 text-[#E91E63] border-none text-[10px] uppercase font-bold tracking-widest px-2">
                                  {meal.type}
                                </Badge>
                                <div className="flex items-center gap-1 text-[#E91E63]">
                                  <Star className="h-3 w-3 fill-[#E91E63]" />
                                  <span className="text-[10px] font-bold uppercase tracking-tighter">AI Recommended</span>
                                </div>
                              </div>
                              
                              <div>
                                <h5 className="text-xl font-bold text-[#1A1F36] flex items-center gap-2">
                                  {meal.restaurantName}
                                </h5>
                                <p className="text-sm text-[#697386] leading-relaxed mt-1">
                                  {meal.description}
                                </p>
                              </div>

                              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div className="p-3 bg-muted/30 rounded-2xl">
                                  <span className="text-[10px] font-bold text-[#E91E63] uppercase tracking-widest block mb-1">Must Try</span>
                                  <p className="text-sm font-bold text-[#1A1F36]">{meal.mustTryFood}</p>
                                </div>
                                <div className="p-3 bg-[#E91E63]/5 rounded-2xl">
                                  <span className="text-[10px] font-bold text-[#E91E63] uppercase tracking-widest block mb-1">Cultural Note</span>
                                  <p className="text-xs text-[#697386]">{meal.culturalContext}</p>
                                </div>
                              </div>
                            </div>
                            
                            <div className="md:w-32 flex flex-col items-center justify-center text-center bg-muted/30 rounded-2xl p-4">
                               <span className="text-[10px] text-[#697386] font-bold uppercase tracking-widest mb-1">Approx.</span>
                               <span className="text-xl font-black text-[#1A1F36]">{symbol}{meal.estimatedCost.toLocaleString()}</span>
                            </div>
                          </div>
                        </Card>
                      ))}
                    </div>
                  </div>
                </TabsContent>
              ))}
            </Tabs>

            {/* Trip Map Section */}
            <Card className="border-none shadow-xl shadow-pink-500/5 bg-white rounded-3xl overflow-hidden mt-16">
              <CardHeader className="p-8">
                <CardTitle className="flex items-center gap-2 text-[#1A1F36]">
                  <MapIcon className="h-6 w-6 text-[#E91E63]" />
                  Route Map
                </CardTitle>
                <CardDescription className="text-[#697386]">Visualize your journey across the destination</CardDescription>
              </CardHeader>
              <CardContent className="p-0">
                <div className="h-[450px] w-full bg-[#F8F9FC] relative flex items-center justify-center overflow-hidden">
                  <div className="absolute inset-0 bg-grid-pattern opacity-10" />
                  <div className="z-10 bg-white/95 backdrop-blur-md p-8 rounded-3xl border border-[#E91E63]/10 shadow-2xl max-w-md w-full mx-4">
                    <h5 className="font-bold mb-6 flex items-center gap-2 text-[#1A1F36]">
                      <Navigation className="h-4 w-4 text-[#E91E63]" />
                      Key Locations ({allLocations.length})
                    </h5>
                    <div className="space-y-4 max-h-64 overflow-y-auto pr-2 custom-scrollbar">
                      {allLocations.map((loc, i) => (
                        <div key={i} className="flex items-center justify-between text-sm py-2 border-b border-muted last:border-0">
                          <div className="flex items-center gap-3">
                            <div className={cn(
                              "h-8 w-8 rounded-full flex items-center justify-center shrink-0 shadow-sm transition-transform hover:scale-110",
                              loc.type === 'accommodation' ? "bg-[#E91E63] text-white" : "bg-[#F8F9FC] text-[#697386] border border-muted"
                            )}>
                              {loc.type === 'accommodation' ? <Hotel className="h-4 w-4" /> : <MapPin className="h-4 w-4" />}
                            </div>
                            <span className="font-bold text-[#1A1F36] line-clamp-1">{loc.name}</span>
                          </div>
                          <span className="text-[10px] font-mono text-[#697386] whitespace-nowrap bg-[#F8F9FC] px-2 py-1 rounded-md border border-muted">
                            {loc.coords?.lat.toFixed(3)}, {loc.coords?.lng.toFixed(3)}
                          </span>
                        </div>
                      ))}
                    </div>
                    <div className="mt-8 p-4 rounded-2xl bg-[#E91E63]/5 border border-[#E91E63]/10 text-[10px] text-center font-bold text-[#E91E63] uppercase tracking-widest">
                      Interactive Maps Integration Coming Soon
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Smart Travel Info Section - Final Section */}
            <div className="mt-16 space-y-8">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-[#E91E63]/10 rounded-xl">
                  <ShieldCheck className="h-6 w-6 text-[#E91E63]" />
                </div>
                <h2 className="text-2xl font-bold text-[#1A1F36]">Smart Travel Info</h2>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* Weather */}
                <Card className="border-none shadow-sm rounded-3xl bg-white p-8">
                  <div className="flex items-start gap-4 mb-4">
                    <div className="p-2 bg-yellow-50 rounded-xl">
                      <CloudSun className="h-5 w-5 text-yellow-600" />
                    </div>
                    <div>
                      <h4 className="font-bold text-[#1A1F36] mb-1">Weather</h4>
                      <p className="text-[#697386] text-sm leading-relaxed">
                        {currentItinerary.smartTravelInfo.weather}
                      </p>
                    </div>
                  </div>
                </Card>

                {/* Packing Suggestions */}
                <Card className="border-none shadow-sm rounded-3xl bg-white p-8">
                  <div className="flex items-start gap-4 mb-4">
                    <div className="p-2 bg-blue-50 rounded-xl">
                      <Briefcase className="h-5 w-5 text-blue-600" />
                    </div>
                    <div className="w-full">
                      <h4 className="font-bold text-[#1A1F36] mb-3">Packing Suggestions</h4>
                      <ul className="space-y-2">
                        {currentItinerary.smartTravelInfo.packingSuggestions.map((item, i) => (
                          <li key={i} className="text-[#697386] text-sm flex items-center gap-2">
                            <div className="h-1 w-1 bg-[#697386] rounded-full shrink-0" />
                            {item}
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>
                </Card>

                {/* Local Etiquette */}
                <Card className="border-none shadow-sm rounded-3xl bg-white p-8">
                  <div className="w-full">
                    <h4 className="font-bold text-[#1A1F36] mb-4">Local Etiquette</h4>
                    <ul className="space-y-3">
                      {currentItinerary.smartTravelInfo.localEtiquette.map((tip, i) => (
                        <li key={i} className="text-[#697386] text-sm flex items-start gap-3">
                          <div className="h-1 w-1 bg-[#697386] rounded-full shrink-0 mt-2" />
                          <span className="leading-relaxed">{tip}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </Card>

                {/* Emergency Contacts */}
                <Card className="border-none shadow-sm rounded-3xl bg-white p-8">
                  <div className="w-full">
                    <h4 className="font-bold text-[#1A1F36] mb-4">Emergency Contacts</h4>
                    <ul className="space-y-3">
                      {currentItinerary.smartTravelInfo.emergencyContacts.map((contact, i) => (
                        <li key={i} className="text-[#697386] text-sm flex items-start gap-3">
                          <div className="h-1 w-1 bg-[#697386] rounded-full shrink-0 mt-2" />
                          <span className="leading-relaxed">{contact}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </Card>
              </div>
            </div>
          </div>

          {/* Sidebar (Budget & Accommodations) */}
          <div className="lg:col-span-4 space-y-8">
            {/* Budget Breakdown */}
            <Card className="border-none shadow-xl shadow-pink-500/5 bg-white rounded-3xl overflow-hidden">
              <CardHeader className="p-8 pb-2">
                <CardTitle className="text-lg font-bold flex items-center gap-2 text-[#1A1F36]">
                  <span className="font-black text-[#E91E63]">{symbol}</span>
                  Budget Breakdown
                </CardTitle>
                <CardDescription className="text-[#697386]">Estimated for {currentItinerary.itinerary.length} days ({code})</CardDescription>
              </CardHeader>
              <CardContent className="p-0 flex flex-col items-center">
                <ChartContainer config={chartConfig} className="h-64 w-full">
                  <PieChart>
                    <Pie
                      data={chartData}
                      dataKey="value"
                      nameKey="name"
                      cx="50%"
                      cy="50%"
                      innerRadius={60}
                      outerRadius={80}
                      paddingAngle={5}
                    >
                      {chartData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.fill} strokeWidth={0} />
                      ))}
                    </Pie>
                    <ChartTooltip content={<ChartTooltipContent />} />
                    <Legend verticalAlign="bottom" height={36} iconType="circle" />
                  </PieChart>
                </ChartContainer>
                <div className="p-8 w-full space-y-4">
                  <div className="flex justify-between items-center text-sm">
                    <span className="text-[#697386] font-bold uppercase tracking-widest text-[10px]">Daily Avg</span>
                    <span className="font-bold text-[#1A1F36]">{symbol}{Math.round(currentItinerary.totalEstimatedCost / currentItinerary.itinerary.length).toLocaleString()}</span>
                  </div>
                  <Separator className="bg-[#F8F9FC]" />
                  <div className="flex justify-between items-center">
                    <span className="font-bold text-[#1A1F36]">Total Trip</span>
                    <span className="text-2xl font-black text-[#E91E63]">{symbol}{currentItinerary.totalEstimatedCost.toLocaleString()}</span>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Accommodation Suggestion */}
            <Card className="border-none shadow-xl shadow-pink-500/5 bg-white rounded-3xl overflow-hidden">
              <CardHeader className="p-8 pb-2">
                <CardTitle className="text-lg font-bold flex items-center gap-2 text-[#1A1F36]">
                  <Hotel className="h-5 w-5 text-[#E91E63]" />
                  Recommended Stay
                </CardTitle>
              </CardHeader>
              <CardContent className="p-8">
                {currentItinerary.accommodationSuggestions.map((acc, idx) => (
                  <div key={idx} className="space-y-4">
                    <div className="bg-[#F8F9FC] rounded-2xl p-5 border border-[#E91E63]/10">
                      <h5 className="font-bold text-[#1A1F36] mb-1">{acc.name}</h5>
                      <p className="text-xs text-[#697386] flex items-center gap-1 mb-3">
                        <MapPin className="h-3 w-3" /> {acc.location}
                      </p>
                      <div className="flex justify-between items-center">
                        <Badge variant="outline" className="text-[10px] uppercase font-bold tracking-widest border-[#E91E63]/20 text-[#E91E63]">{acc.type}</Badge>
                        <span className="text-sm font-black text-[#1A1F36]">{symbol}{acc.estimatedCostPerNight.toLocaleString()}<span className="text-[10px] font-medium text-[#697386]">/night</span></span>
                      </div>
                    </div>
                    {acc.bookingLink && (
                      <Button variant="link" className="p-0 h-auto text-xs font-bold text-[#E91E63] hover:text-[#D81B60]" asChild>
                        <a href={acc.bookingLink} target="_blank" rel="noopener noreferrer">
                          View Details <ChevronRight className="h-3 w-3 ml-1" />
                        </a>
                      </Button>
                    )}
                  </div>
                ))}
              </CardContent>
            </Card>
          </div>
        </div>
      </div>

      {/* Controlled Refinement Chat */}
      <ItineraryRefinementChat 
        currentItinerary={JSON.stringify(currentItinerary)} 
        onRefined={handleRefine} 
        isOpen={isChatOpen}
        onClose={() => setIsChatOpen(false)}
      />

      {/* Share Dialog */}
      <ShareDialog
        itinerary={currentItinerary}
        isOpen={isShareOpen}
        onOpenChange={setIsShareOpen}
        onDownloadPDF={handleExportPDF}
      />

      <style jsx global>{`
        .custom-scrollbar::-webkit-scrollbar {
          width: 4px;
        }
        .custom-scrollbar::-webkit-scrollbar-track {
          background: #F8F9FC;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb {
          background: #E91E63;
          border-radius: 10px;
        }
      `}</style>
    </div>
  );
}
