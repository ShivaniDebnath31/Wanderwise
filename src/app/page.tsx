"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { 
  MapPin, 
  Calendar as CalendarIcon, 
  Plane, 
  Sparkles, 
  ArrowRight, 
  Globe, 
  ShieldCheck, 
  Clock 
} from "lucide-react";
import ItineraryPlanner from "@/components/itinerary/itinerary-planner";

export default function Home() {
  const [isPlanning, setIsPlanning] = useState(false);

  if (isPlanning) {
    return <ItineraryPlanner onBack={() => setIsPlanning(false)} />;
  }

  return (
    <div className="min-h-screen bg-background font-body selection:bg-primary selection:text-primary-foreground">
      {/* Navigation */}
      <nav className="fixed top-0 w-full z-50 bg-background/80 backdrop-blur-md border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center gap-2">
              <div className="bg-primary p-1.5 rounded-lg">
                <Plane className="h-6 w-6 text-white" />
              </div>
              <span className="text-xl font-bold font-headline tracking-tight text-foreground">
                WanderWise <span className="text-primary">AI</span>
              </span>
            </div>
            <div className="hidden md:flex space-x-8 text-sm font-medium text-muted-foreground">
              <a href="#" className="hover:text-primary transition-colors">Destinations</a>
              <a href="#" className="hover:text-primary transition-colors">Features</a>
              <a href="#" className="hover:text-primary transition-colors">Pricing</a>
            </div>
            <Button 
              onClick={() => setIsPlanning(true)}
              className="rounded-full shadow-lg shadow-primary/20"
            >
              Get Started
            </Button>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="relative pt-32 pb-20 overflow-hidden bg-grid-pattern">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center relative z-10">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary/10 text-primary text-xs font-bold uppercase tracking-wider mb-8 animate-in fade-in slide-in-from-bottom-4 duration-1000">
            <Sparkles className="h-3 w-3" />
            AI-Powered Travel Planning
          </div>
          <h1 className="text-5xl md:text-7xl font-extrabold font-headline leading-tight tracking-tight mb-6 animate-in fade-in slide-in-from-bottom-6 duration-1000">
            Your Dream Trip, <br />
            <span className="text-primary">Perfectly Planned</span> in Seconds.
          </h1>
          <p className="text-xl text-muted-foreground max-w-2xl mx-auto mb-10 animate-in fade-in slide-in-from-bottom-8 duration-1000">
            Experience travel like never before with personalized itineraries, 
            local secrets, and smart budget management, all crafted by advanced AI.
          </p>
          <div className="flex flex-col sm:flex-row justify-center gap-4 animate-in fade-in slide-in-from-bottom-10 duration-1000">
            <Button 
              size="lg" 
              onClick={() => setIsPlanning(true)}
              className="text-lg h-14 px-10 rounded-full shadow-xl shadow-primary/30 transition-all hover:scale-105"
            >
              Start Planning Now
              <ArrowRight className="ml-2 h-5 w-5" />
            </Button>
            <Button 
              size="lg" 
              variant="outline" 
              className="text-lg h-14 px-10 rounded-full bg-white/50 backdrop-blur hover:bg-white"
            >
              Watch Demo
            </Button>
          </div>

          {/* Floating Map Lines Animation Mockup */}
          <div className="mt-20 relative h-[400px] md:h-[600px] w-full max-w-5xl mx-auto rounded-3xl overflow-hidden shadow-2xl border border-white/20 animate-in zoom-in-95 duration-1000">
            <img 
              src="https://picsum.photos/seed/travel-1/1200/600" 
              alt="Travel Visualization" 
              className="object-cover w-full h-full opacity-90"
              data-ai-hint="travel destination"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-background/80 via-transparent to-transparent" />
            
            {/* Mock map dots */}
            <div className="absolute top-1/4 left-1/3 animate-float">
              <div className="relative">
                <div className="absolute -inset-4 bg-primary/20 rounded-full animate-ping" />
                <div className="h-4 w-4 bg-primary rounded-full border-2 border-white" />
                <div className="absolute left-6 top-0 bg-white px-3 py-1 rounded-full text-[10px] font-bold shadow-lg">Paris</div>
              </div>
            </div>
            <div className="absolute bottom-1/3 right-1/4 animate-float [animation-delay:1s]">
              <div className="relative">
                <div className="absolute -inset-4 bg-primary/20 rounded-full animate-ping" />
                <div className="h-4 w-4 bg-primary rounded-full border-2 border-white" />
                <div className="absolute left-6 top-0 bg-white px-3 py-1 rounded-full text-[10px] font-bold shadow-lg">Tokyo</div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Features Grid */}
      <section className="py-24 bg-white/50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-12">
            <FeatureCard 
              icon={<Globe className="h-8 w-8 text-primary" />}
              title="Global Destination Insight"
              description="Detailed recommendations for thousands of cities worldwide, from hidden gems to major capitals."
            />
            <FeatureCard 
              icon={<ShieldCheck className="h-8 w-8 text-primary" />}
              title="Verified Recommendations"
              description="Our AI synthesizes millions of traveler reviews to ensure your spots are worth the visit."
            />
            <FeatureCard 
              icon={<Clock className="h-8 w-8 text-primary" />}
              title="Real-time Refinement"
              description="Change your mind mid-trip? Our AI assistant adjusts your schedule on the fly."
            />
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-12 border-t bg-background">
        <div className="max-w-7xl mx-auto px-4 text-center">
          <div className="flex items-center justify-center gap-2 mb-4">
            <div className="bg-primary p-1 rounded-lg">
              <Plane className="h-5 w-5 text-white" />
            </div>
            <span className="text-lg font-bold">WanderWise AI</span>
          </div>
          <p className="text-muted-foreground text-sm">© 2024 WanderWise AI. All rights reserved.</p>
        </div>
      </footer>
    </div>
  );
}

function FeatureCard({ icon, title, description }: { icon: React.ReactNode, title: string, description: string }) {
  return (
    <div className="group p-8 rounded-3xl bg-white border border-border shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all duration-300">
      <div className="mb-6 bg-primary/5 w-16 h-16 rounded-2xl flex items-center justify-center group-hover:bg-primary/10 transition-colors">
        {icon}
      </div>
      <h3 className="text-xl font-bold mb-4">{title}</h3>
      <p className="text-muted-foreground leading-relaxed">{description}</p>
    </div>
  );
}
