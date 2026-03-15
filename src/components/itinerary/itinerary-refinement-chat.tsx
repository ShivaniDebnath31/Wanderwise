"use client";

import React, { useState, useRef, useEffect } from "react";
import { refineItinerary } from "@/ai/flows/refine-itinerary-flow";
import { MessageCircle, Send, X, Sparkles, Loader2, User, Bot } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { cn } from "@/lib/utils";

interface Message {
  role: "user" | "assistant";
  content: string;
}

interface ItineraryRefinementChatProps {
  currentItinerary: string;
  onRefined: (newItinerary: string) => void;
}

export function ItineraryRefinementChat({ currentItinerary, onRefined }: ItineraryRefinementChatProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<Message[]>([
    { role: "assistant", content: "Hi! How can I help you adjust your itinerary? You can ask me to slow down the pace, suggest more food options, or find different hotels." }
  ]);
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  const handleSend = async () => {
    if (!input.trim() || isLoading) return;

    const userMessage = input.trim();
    setInput("");
    setMessages(prev => [...prev, { role: "user", content: userMessage }]);
    setIsLoading(true);

    try {
      const response = await refineItinerary({
        currentItinerary,
        refinementPrompt: userMessage
      });

      setMessages(prev => [...prev, { 
        role: "assistant", 
        content: "I've updated your itinerary based on your request! You can see the updated version in the dashboard behind this chat." 
      }]);
      onRefined(response.refinedItinerary);
    } catch (error) {
      console.error("Refinement failed:", error);
      setMessages(prev => [...prev, { 
        role: "assistant", 
        content: "Sorry, I had trouble updating your itinerary. Could you please try again?" 
      }]);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="fixed bottom-6 right-6 z-50">
      {!isOpen ? (
        <Button 
          onClick={() => setIsOpen(true)}
          className="h-16 w-16 rounded-full shadow-2xl shadow-primary/40 flex items-center justify-center p-0 transition-all hover:scale-105"
        >
          <div className="relative">
            <MessageCircle className="h-7 w-7" />
            <div className="absolute -top-4 -right-4 bg-white text-primary p-1.5 rounded-full border border-primary/20 shadow-lg animate-float">
              <Sparkles className="h-4 w-4" />
            </div>
          </div>
        </Button>
      ) : (
        <div className="bg-white rounded-3xl shadow-2xl w-[380px] h-[500px] flex flex-col border border-primary/10 animate-in slide-in-from-bottom-4 duration-300 overflow-hidden">
          {/* Header */}
          <div className="bg-primary p-4 text-white flex justify-between items-center">
            <div className="flex items-center gap-2">
              <div className="bg-white/20 p-1.5 rounded-lg">
                <Sparkles className="h-4 w-4" />
              </div>
              <h3 className="font-bold text-sm">WanderWise AI Assistant</h3>
            </div>
            <Button variant="ghost" size="icon" onClick={() => setIsOpen(false)} className="h-8 w-8 text-white hover:bg-white/10 rounded-full">
              <X className="h-4 w-4" />
            </Button>
          </div>

          {/* Chat Messages */}
          <ScrollArea className="flex-1 p-4" viewportRef={scrollRef}>
            <div className="space-y-4">
              {messages.map((m, i) => (
                <div key={i} className={cn("flex gap-3", m.role === "user" ? "flex-row-reverse" : "flex-row")}>
                  <Avatar className="h-8 w-8 shrink-0">
                    <AvatarFallback className={cn("text-[10px] font-bold", m.role === "user" ? "bg-muted" : "bg-primary text-white")}>
                      {m.role === "user" ? <User className="h-4 w-4" /> : <Bot className="h-4 w-4" />}
                    </AvatarFallback>
                  </Avatar>
                  <div className={cn(
                    "p-3 rounded-2xl text-sm max-w-[80%] leading-relaxed",
                    m.role === "user" ? "bg-primary text-white rounded-tr-none" : "bg-muted/50 rounded-tl-none"
                  )}>
                    {m.content}
                  </div>
                </div>
              ))}
              {isLoading && (
                <div className="flex gap-3">
                  <Avatar className="h-8 w-8 shrink-0">
                    <AvatarFallback className="bg-primary text-white">
                      <Loader2 className="h-4 w-4 animate-spin" />
                    </AvatarFallback>
                  </Avatar>
                  <div className="bg-muted/50 p-3 rounded-2xl rounded-tl-none text-sm text-muted-foreground animate-pulse">
                    Refining your trip...
                  </div>
                </div>
              )}
            </div>
          </ScrollArea>

          {/* Input Area */}
          <div className="p-4 border-t bg-muted/5">
            <form onSubmit={(e) => { e.preventDefault(); handleSend(); }} className="flex gap-2">
              <Input 
                placeholder="Make it more relaxed..." 
                className="rounded-full border-none shadow-inner bg-muted/50 h-10 text-xs"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                disabled={isLoading}
              />
              <Button type="submit" size="icon" className="h-10 w-10 shrink-0 rounded-full" disabled={isLoading}>
                <Send className="h-4 w-4" />
              </Button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
