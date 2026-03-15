"use client";

import React, { useState, useEffect } from "react";
import { Plane, Compass, MapPin, Sparkles, Globe } from "lucide-react";

interface ItineraryLoadingProps {
  destination: string;
}

const loadingMessages = [
  "Scouting the best local cafes...",
  "Consulting local travel experts...",
  "Finding the perfect hidden gems...",
  "Calculating the most efficient routes...",
  "Searching for unique experiences...",
  "Tailoring activities to your style...",
];

export function ItineraryLoading({ destination }: ItineraryLoadingProps) {
  const [messageIndex, setMessageIndex] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => {
      setMessageIndex((prev) => (prev + 1) % loadingMessages.length);
    }, 2500);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="min-h-screen flex flex-col items-center justify-center p-4 bg-background overflow-hidden relative">
      {/* Background decoration */}
      <div className="absolute top-1/4 left-1/4 opacity-10 blur-xl animate-pulse">
        <Globe className="h-64 w-64 text-primary" />
      </div>
      <div className="absolute bottom-1/4 right-1/4 opacity-10 blur-xl animate-pulse [animation-delay:1s]">
        <Compass className="h-64 w-64 text-primary" />
      </div>

      <div className="text-center relative z-10">
        <div className="mb-10 relative inline-block">
          <div className="absolute -inset-8 bg-primary/10 rounded-full animate-ping duration-1000" />
          <div className="h-24 w-24 bg-white shadow-2xl rounded-3xl flex items-center justify-center border-2 border-primary/20 animate-float">
            <Plane className="h-12 w-12 text-primary" />
          </div>
        </div>

        <h2 className="text-4xl font-extrabold font-headline mb-4 tracking-tight">
          Crafting your <span className="text-primary">{destination}</span> adventure
        </h2>
        
        <div className="flex flex-col items-center">
          <p className="text-xl text-muted-foreground h-8 transition-all duration-500 animate-in fade-in slide-in-from-bottom-2">
            {loadingMessages[messageIndex]}
          </p>
          
          <div className="mt-8 flex gap-2">
            <div className="h-2 w-2 bg-primary rounded-full animate-bounce [animation-delay:0s]" />
            <div className="h-2 w-2 bg-primary rounded-full animate-bounce [animation-delay:0.2s]" />
            <div className="h-2 w-2 bg-primary rounded-full animate-bounce [animation-delay:0.4s]" />
          </div>
        </div>
      </div>
      
      <div className="fixed bottom-12 left-0 w-full px-8 flex justify-center">
        <div className="max-w-xs w-full bg-white/50 backdrop-blur border rounded-2xl p-4 flex items-center gap-3">
          <div className="bg-primary/10 p-2 rounded-lg">
            <Sparkles className="h-5 w-5 text-primary" />
          </div>
          <span className="text-sm font-medium">WanderWise AI is analyzing over 10,000 data points for your trip.</span>
        </div>
      </div>
    </div>
  );
}
