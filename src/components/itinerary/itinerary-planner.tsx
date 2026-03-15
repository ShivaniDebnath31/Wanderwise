"use client";

import React, { useState } from "react";
import { generateItinerary, type GenerateItineraryInput, type GenerateItineraryOutput } from "@/ai/flows/generate-itinerary-flow";
import { ItineraryForm } from "./itinerary-form";
import { ItineraryDisplay } from "./itinerary-display";
import { ItineraryLoading } from "./itinerary-loading";
import { useToast } from "@/hooks/use-toast";

interface ItineraryPlannerProps {
  onBack: () => void;
}

export default function ItineraryPlanner({ onBack }: ItineraryPlannerProps) {
  const [step, setStep] = useState<"form" | "loading" | "result">("form");
  const [itinerary, setItinerary] = useState<GenerateItineraryOutput | null>(null);
  const [inputs, setInputs] = useState<GenerateItineraryInput | null>(null);
  const { toast } = useToast();

  const handleGenerate = async (formData: GenerateItineraryInput) => {
    setInputs(formData);
    setStep("loading");
    try {
      const result = await generateItinerary(formData);
      setItinerary(result);
      setStep("result");
    } catch (error) {
      console.error("Failed to generate itinerary:", error);
      toast({
        variant: "destructive",
        title: "Generation Failed",
        description: "Something went wrong while creating your itinerary. Please try again.",
      });
      setStep("form");
    }
  };

  const handleReset = () => {
    setStep("form");
    setItinerary(null);
  };

  return (
    <div className="min-h-screen bg-background">
      {step === "form" && (
        <ItineraryForm onBack={onBack} onSubmit={handleGenerate} />
      )}
      
      {step === "loading" && inputs && (
        <ItineraryLoading destination={inputs.destination} />
      )}
      
      {step === "result" && itinerary && (
        <ItineraryDisplay 
          itinerary={itinerary} 
          onNewTrip={handleReset}
        />
      )}
    </div>
  );
}
