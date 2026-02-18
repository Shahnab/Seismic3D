import React from 'react';

const Legend = () => {
  return (
    <div className="absolute bottom-8 left-8 z-10 p-4 bg-black/60 backdrop-blur-md border border-white/10 rounded-lg text-xs font-mono select-none pointer-events-none">
      <h3 className="mb-2 text-gray-400 font-bold uppercase tracking-widest">Magnitude</h3>
      <div className="space-y-2">
        <div className="flex items-center gap-2">
          <div className="w-3 h-3 rounded-full bg-[#ef4444] shadow-[0_0_8px_rgba(239,68,68,0.8)]"></div>
          <span>8.0+ (Extreme)</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-3 h-3 rounded-full bg-[#fb923c] opacity-90"></div>
          <span>7.0 - 7.9 (Major)</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-3 h-3 rounded-full bg-[#facc15] opacity-80"></div>
          <span>6.0 - 6.9 (Strong)</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-3 h-3 rounded-full bg-[#4ade80] opacity-60"></div>
          <span>&lt; 6.0 (Moderate)</span>
        </div>
      </div>
      
      <div className="mt-4 pt-4 border-t border-white/10">
        <h3 className="mb-1 text-gray-400 font-bold uppercase tracking-widest">Depth Scaling</h3>
        <p className="text-gray-500">Visual Depth = Actual × 10.0</p>
      </div>
    </div>
  );
};

export default Legend;