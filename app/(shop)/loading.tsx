import { Gift } from "lucide-react";

export default function Loading() {
    return (
        <div className="flex h-[70vh] w-full flex-col items-center justify-center gap-6 bg-background">
            <div className="flex items-center gap-3 animate-pulse opacity-95">
                <Gift 
                  strokeWidth={1.5} 
                  className="w-12 h-12 text-[#5F6F52]"
                />
                <div className="flex flex-col leading-[1.1] items-start text-left">
                  <span className="font-serif font-bold tracking-widest text-xl sm:text-2xl text-stone-900 uppercase">
                    The Uphaar
                  </span>
                  <span className="font-serif font-light tracking-[0.25em] text-sm sm:text-base text-stone-500 uppercase mt-0.5">
                    Box
                  </span>
                </div>
            </div>
            <div className="flex items-center gap-1">
                <div className="h-2 w-2 rounded-full bg-primary animate-bounce [animation-delay:-0.3s]"></div>
                <div className="h-2 w-2 rounded-full bg-primary animate-bounce [animation-delay:-0.15s]"></div>
                <div className="h-2 w-2 rounded-full bg-primary animate-bounce"></div>
            </div>
        </div>
    );
}
