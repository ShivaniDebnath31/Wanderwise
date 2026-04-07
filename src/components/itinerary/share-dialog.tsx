"use client";

import React, { useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Copy, Mail, Share2, Check, Download, Info } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { type GenerateItineraryOutput } from "@/ai/flows/generate-itinerary-flow";

interface ShareDialogProps {
  itinerary: GenerateItineraryOutput;
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  onDownloadPDF: () => void;
}

export function ShareDialog({ itinerary, isOpen, onOpenChange, onDownloadPDF }: ShareDialogProps) {
  const [email, setEmail] = useState("");
  const [copied, setCopied] = useState(false);
  const { toast } = useToast();

  // In a real app, this would be a permanent link to a saved itinerary.
  // For this prototype, we use the current page URL.
  const shareUrl = typeof window !== 'undefined' ? window.location.origin : '';

  const handleCopyLink = () => {
    navigator.clipboard.writeText(shareUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
    toast({
      title: "Link copied!",
      description: "Itinerary link has been copied to your clipboard.",
    });
  };

  const handleEmailShare = () => {
    const subject = encodeURIComponent(`My Travel Itinerary: Trip to ${itinerary.tripSummary.split(' ').slice(0, 3).join(' ')}...`);
    const body = encodeURIComponent(
      `Hi!\n\nCheck out this amazing ${itinerary.itinerary.length}-day trip itinerary I generated with WanderWise AI.\n\n` +
      `Trip Summary: ${itinerary.tripSummary}\n\n` +
      `Estimated Cost: ${itinerary.currency.symbol}${itinerary.totalEstimatedCost.toLocaleString()} ${itinerary.currency.code}\n\n` +
      `You can view the full details and maps here: ${shareUrl}\n\n` +
      `Safe travels!`
    );
    window.location.href = `mailto:${email}?subject=${subject}&body=${body}`;
    onOpenChange(false);
  };

  const handleNativeShare = async () => {
    if (navigator.share) {
      try {
        await navigator.share({
          title: `My Trip to ${itinerary.tripSummary.split(' ').slice(0, 2).join(' ')}`,
          text: itinerary.tripSummary,
          url: shareUrl,
        });
      } catch (err) {
        // User cancelled or share failed
      }
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md rounded-3xl border-none shadow-2xl overflow-hidden p-0">
        <div className="bg-primary/5 p-6 pb-4">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 text-xl font-bold text-[#1A1F36]">
              <div className="bg-primary p-2 rounded-xl text-white">
                <Share2 className="h-5 w-5" />
              </div>
              Share Itinerary
            </DialogTitle>
            <DialogDescription className="text-[#697386] font-medium">
              Share your perfectly planned journey with others.
            </DialogDescription>
          </DialogHeader>
        </div>
        
        <div className="p-8 space-y-8">
          {/* Email Share */}
          <div className="space-y-3">
            <Label htmlFor="email" className="text-[10px] font-black uppercase tracking-widest text-[#697386]">Email Trip Summary</Label>
            <div className="flex items-center gap-2">
              <Input
                id="email"
                placeholder="friend@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="flex-1 h-12 rounded-2xl border-2 focus-visible:ring-primary/20"
              />
              <Button onClick={handleEmailShare} className="h-12 px-6 rounded-2xl bg-[#E91E63] hover:bg-[#D81B60] shadow-lg shadow-pink-500/20">
                <Mail className="h-4 w-4 mr-2" />
                Send
              </Button>
            </div>
          </div>

          {/* PDF Info */}
          <div className="p-4 rounded-2xl bg-[#F8F9FC] border border-dashed border-muted flex gap-3">
            <Info className="h-5 w-5 text-primary shrink-0 mt-0.5" />
            <div className="space-y-1">
              <p className="text-xs font-bold text-[#1A1F36]">How to share the PDF version?</p>
              <p className="text-[11px] text-[#697386] leading-relaxed">
                Click the "Download PDF" button below to save the itinerary. You can then easily attach that file to your email.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <Button variant="outline" onClick={onDownloadPDF} className="rounded-2xl h-14 font-bold border-2 hover:bg-primary/5 hover:border-primary/20">
              <Download className="h-4 w-4 mr-2" />
              Download PDF
            </Button>
            <Button variant="outline" onClick={handleCopyLink} className="rounded-2xl h-14 font-bold border-2 hover:bg-primary/5 hover:border-primary/20">
              {copied ? (
                <>
                  <Check className="h-4 w-4 mr-2 text-green-500" />
                  Copied!
                </>
              ) : (
                <>
                  <Copy className="h-4 w-4 mr-2" />
                  Copy Link
                </>
              )}
            </Button>
          </div>

          {typeof navigator !== 'undefined' && navigator.share && (
            <Button variant="ghost" onClick={handleNativeShare} className="w-full text-xs font-bold text-[#697386] hover:text-primary transition-colors">
              More Sharing Options
            </Button>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
