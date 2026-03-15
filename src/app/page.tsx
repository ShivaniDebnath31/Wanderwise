"use client";

import React, { useState } from "react";
import { Button } from "@/components/ui/button";
import { ArrowRight, Plane } from "lucide-react";
import ItineraryPlanner from "@/components/itinerary/itinerary-planner";

export default function Home() {
  const [isPlanning, setIsPlanning] = useState(false);

  if (isPlanning) {
    return <ItineraryPlanner onBack={() => setIsPlanning(false)} />;
  }

  return (
    <div className="min-h-screen bg-[#F8F9FC] font-body selection:bg-primary selection:text-primary-foreground flex flex-col">
      {/* Simple Header */}
      <header className="w-full px-8 py-6">
        <div className="max-w-7xl mx-auto flex items-center">
          <span className="text-xl font-bold tracking-tight text-[#1A1F36]">
            WanderWise AI
          </span>
        </div>
      </header>

      {/* Hero Section */}
      <main className="flex-1 flex flex-col items-center justify-center px-4 -mt-20">
        <div className="max-w-4xl w-full text-center space-y-12">
          
          {/* Journey Path Visual */}
          <div className="relative w-full max-w-md mx-auto h-48 flex items-center justify-center">
            <svg 
              viewBox="0 0 400 200" 
              className="w-full h-full overflow-visible"
              fill="none" 
              xmlns="http://www.w3.org/2000/svg"
            >
              <defs>
                <linearGradient id="gradient-path" x1="50" y1="150" x2="340" y2="120" gradientUnits="userSpaceOnUse">
                  <stop stopColor="#E91E63" />
                  <stop offset="1" stopColor="#FF4081" />
                </linearGradient>
                <filter id="shadow" x="-20%" y="-20%" width="140%" height="140%">
                  <feGaussianBlur in="SourceAlpha" stdDeviation="3" />
                  <feOffset dx="0" dy="2" result="offsetblur" />
                  <feComponentTransfer>
                    <feFuncA type="linear" slope="0.2" />
                  </feComponentTransfer>
                  <feMerge>
                    <feMergeNode />
                    <feMergeNode in="SourceGraphic" />
                  </feMerge>
                </filter>
              </defs>

              {/* Background Dotted Path */}
              <path 
                d="M50 150C80 150 120 50 180 80C240 110 280 20 340 120" 
                stroke="#E2E8F0" 
                strokeWidth="2" 
                strokeLinecap="round"
                strokeDasharray="4 6"
              />

              {/* The Animated Route Path */}
              <path 
                id="route-path"
                d="M50 150C80 150 120 50 180 80C240 110 280 20 340 120" 
                stroke="url(#gradient-path)" 
                strokeWidth="3" 
                strokeLinecap="round"
                className="animate-draw"
                filter="url(#shadow)"
              />
              
              {/* Traveling Marker (Plane/Dot) */}
              <g className="animate-travel">
                <circle r="4" fill="#E91E63" />
                <circle r="8" fill="#E91E63" className="animate-ping opacity-20" />
              </g>

              {/* Interactive Waypoints */}
              <g className="cursor-pointer group/wp" transform="translate(50, 150)">
                <circle r="6" fill="white" stroke="#E91E63" strokeWidth="2" className="transition-transform group-hover/wp:scale-125" />
                <title>Departure</title>
              </g>
              
              <g className="cursor-pointer group/wp" transform="translate(180, 80)">
                <circle r="4" fill="#E91E63" className="transition-transform group-hover/wp:scale-150" />
                <title>Stop 1</title>
              </g>

              <g className="cursor-pointer group/wp" transform="translate(260, 95)">
                <circle r="4" fill="#E91E63" className="transition-transform group-hover/wp:scale-150" />
                <title>Stop 2</title>
              </g>

              <g className="cursor-pointer group/wp" transform="translate(300, 40)">
                <circle r="5" fill="#E91E63" className="transition-transform group-hover/wp:scale-150" />
                <circle r="12" fill="#E91E63" fillOpacity="0.1" className="animate-pulse" />
                <title>Highlights</title>
              </g>

              <g className="cursor-pointer group/wp" transform="translate(340, 120)">
                <circle r="6" fill="#E91E63" className="transition-all group-hover/wp:scale-125 group-hover/wp:fill-[#D81B60]" />
                <title>Destination</title>
              </g>
            </svg>
          </div>

          <div className="space-y-6">
            <h1 className="text-5xl md:text-7xl font-bold tracking-tight text-[#1A1F36] leading-[1.1]">
              Your next journey, mapped <br /> by intelligence.
            </h1>
            <p className="text-xl text-[#697386] max-w-2xl mx-auto leading-relaxed">
              Enter your destination, preferences, and budget. Get a <br className="hidden md:block" />
              complete itinerary with costs, tips, and local insights in <br className="hidden md:block" />
              seconds.
            </p>
          </div>

          <div className="pt-4">
            <Button 
              size="lg" 
              onClick={() => setIsPlanning(true)}
              className="bg-[#E91E63] hover:bg-[#D81B60] text-white px-10 py-7 text-lg rounded-xl shadow-lg shadow-pink-500/20 transition-all hover:scale-105"
            >
              Plan My Trip
              <ArrowRight className="ml-3 h-5 w-5" />
            </Button>
          </div>
        </div>
      </main>

      <footer className="py-8">
        <div className="max-w-7xl mx-auto px-8 border-t border-black/[0.03]">
        </div>
      </footer>

      <style jsx global>{`
        @keyframes draw {
          from { stroke-dashoffset: 1000; }
          to { stroke-dashoffset: 0; }
        }
        .animate-draw {
          stroke-dasharray: 1000;
          stroke-dashoffset: 1000;
          animation: draw 3s ease-in-out forwards;
        }

        @keyframes travel {
          from { offset-distance: 0%; }
          to { offset-distance: 100%; }
        }
        .animate-travel {
          offset-path: path("M50 150C80 150 120 50 180 80C240 110 280 20 340 120");
          animation: travel 4s cubic-bezier(0.45, 0, 0.55, 1) infinite;
        }

        .group/wp:hover circle {
          filter: drop-shadow(0 0 4px rgba(233, 30, 99, 0.4));
        }
      `}</style>
    </div>
  );
}
