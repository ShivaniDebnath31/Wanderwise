"use client";

import React, { useState, useEffect } from "react";
import { Plane, Sparkles, Globe, MapPin } from "lucide-react";

interface ItineraryLoadingProps {
  destination: string;
}

const loadingMessages = [
  "Mapping your journey...",
  "Scouting local hidden gems...",
  "Consulting travel experts...",
  "Finding the perfect stays...",
  "Calculating local costs...",
  "Tailoring to your style...",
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
    <div className="min-h-screen flex flex-col items-center justify-center p-4 bg-[#F8F9FC] overflow-hidden relative">
      {/* Background decoration */}
      <div className="absolute top-1/4 left-1/4 opacity-5 blur-2xl">
        <Globe className="h-96 w-96 text-primary" />
      </div>

      <div className="max-w-xl w-full text-center relative z-10 space-y-12">
        {/* Animated Journey Visual */}
        <div className="relative w-full h-48 flex items-center justify-center">
          <svg 
            viewBox="0 0 400 200" 
            className="w-full h-full overflow-visible"
            fill="none" 
            xmlns="http://www.w3.org/2000/svg"
          >
            <defs>
              <linearGradient id="loader-gradient" x1="50" y1="150" x2="340" y2="120" gradientUnits="userSpaceOnUse">
                <stop stopColor="#E91E63" />
                <stop offset="1" stopColor="#FF4081" />
              </linearGradient>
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
              d="M50 150C80 150 120 50 180 80C240 110 280 20 340 120" 
              stroke="url(#loader-gradient)" 
              strokeWidth="3" 
              strokeLinecap="round"
              className="animate-draw-infinite"
            />
            
            {/* Traveling Marker (Plane) */}
            <g className="animate-travel-infinite">
              <circle r="4" fill="#E91E63" />
              <circle r="12" fill="#E91E63" className="animate-ping opacity-20" />
              <g transform="translate(-8, -8) scale(0.8)">
                <Plane className="h-5 w-5 text-primary fill-primary/10" />
              </g>
            </g>

            {/* Waypoints */}
            <circle cx="50" cy="150" r="5" fill="white" stroke="#E91E63" strokeWidth="2" />
            <circle cx="180" cy="80" r="3" fill="#E91E63" />
            <circle cx="340" cy="120" r="6" fill="#E91E63" className="animate-pulse" />
          </svg>
        </div>

        <div className="space-y-4">
          <h2 className="text-3xl md:text-4xl font-black text-[#1A1F36] tracking-tight">
            Planning your <span className="text-[#E91E63]">{destination}</span> trip
          </h2>
          
          <div className="flex flex-col items-center">
            <p className="text-lg text-[#697386] font-medium h-8 transition-all duration-500 animate-in fade-in slide-in-from-bottom-2">
              {loadingMessages[messageIndex]}
            </p>
            
            <div className="mt-6 flex gap-1.5">
              <div className="h-1.5 w-1.5 bg-[#E91E63] rounded-full animate-bounce [animation-delay:0s]" />
              <div className="h-1.5 w-1.5 bg-[#E91E63] rounded-full animate-bounce [animation-delay:0.2s]" />
              <div className="h-1.5 w-1.5 bg-[#E91E63] rounded-full animate-bounce [animation-delay:0.4s]" />
            </div>
          </div>
        </div>
      </div>
      
      <div className="fixed bottom-12 left-0 w-full px-8 flex justify-center">
        <div className="max-w-sm w-full bg-white/80 backdrop-blur-md border border-[#E91E63]/10 rounded-3xl p-5 flex items-center gap-4 shadow-xl shadow-pink-500/5">
          <div className="bg-[#E91E63]/10 p-2.5 rounded-2xl">
            <Sparkles className="h-5 w-5 text-[#E91E63]" />
          </div>
          <p className="text-xs font-bold text-[#1A1F36] leading-tight uppercase tracking-wider">
            WanderWise AI is analyzing local maps, weather, and costs for you.
          </p>
        </div>
      </div>

      <style jsx>{`
        @keyframes draw-infinite {
          0% { stroke-dashoffset: 1000; }
          100% { stroke-dashoffset: -1000; }
        }
        .animate-draw-infinite {
          stroke-dasharray: 1000;
          animation: draw-infinite 8s linear infinite;
        }

        @keyframes travel-infinite {
          from { offset-distance: 0%; }
          to { offset-distance: 100%; }
        }
        .animate-travel-infinite {
          offset-path: path("M50 150C80 150 120 50 180 80C240 110 280 20 340 120");
          animation: travel-infinite 4s cubic-bezier(0.45, 0, 0.55, 1) infinite;
        }
      `}</style>
    </div>
  );
}
