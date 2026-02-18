import React, { useState, useRef, useEffect } from 'react';
import { generateSeismicAnalysis } from '../services/geminiService';
import { ChatMessage } from '../types';
import { Loader2, Send, Bot, User, X } from 'lucide-react';

interface Props {
  isOpen: boolean;
  onClose: () => void;
  quakeCount: number;
}

const GeminiPanel: React.FC<Props> = ({ isOpen, onClose, quakeCount }) => {
  const [input, setInput] = useState('');
  const [messages, setMessages] = useState<ChatMessage[]>([
    { role: 'model', text: `Hello. I am your AI Seismologist. I am analyzing the ${quakeCount} earthquakes currently visualized. Ask me about tectonic plates, depth patterns, or specific regions.` }
  ]);
  const [loading, setLoading] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  const handleSend = async () => {
    if (!input.trim() || loading) return;

    const userMsg = input;
    setInput('');
    setMessages(prev => [...prev, { role: 'user', text: userMsg }]);
    setLoading(true);

    const contextPrompt = `Context: The user is looking at a 3D globe with ${quakeCount} earthquakes from the last year. Depth is scaled 10x. 
    User Question: ${userMsg}`;

    const response = await generateSeismicAnalysis(contextPrompt);

    setMessages(prev => [...prev, { role: 'model', text: response }]);
    setLoading(false);
  };

  if (!isOpen) return null;

  return (
    <div className="absolute top-0 right-0 h-full w-full md:w-96 bg-black/80 backdrop-blur-xl border-l border-white/10 flex flex-col z-20 text-white shadow-2xl transition-all duration-300">
      {/* Header */}
      <div className="p-4 border-b border-white/10 flex justify-between items-center bg-white/5">
        <div className="flex items-center gap-2">
          <Bot className="w-5 h-5 text-seismic-orange" />
          <h2 className="font-mono text-sm font-bold tracking-wider">AI SEISMOLOGIST</h2>
        </div>
        <button onClick={onClose} className="hover:text-seismic-red transition-colors">
          <X className="w-5 h-5" />
        </button>
      </div>

      {/* Chat Area */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4 font-sans text-sm" ref={scrollRef}>
        {messages.map((msg, i) => (
          <div key={i} className={`flex gap-3 ${msg.role === 'user' ? 'flex-row-reverse' : ''}`}>
            <div className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 ${msg.role === 'model' ? 'bg-white/10 text-seismic-orange' : 'bg-seismic-red/20 text-seismic-red'}`}>
              {msg.role === 'model' ? <Bot size={16} /> : <User size={16} />}
            </div>
            <div className={`p-3 rounded-lg max-w-[80%] ${msg.role === 'model' ? 'bg-white/5 border border-white/5' : 'bg-seismic-red/10 border border-seismic-red/20'}`}>
              <p className="leading-relaxed">{msg.text}</p>
            </div>
          </div>
        ))}
        {loading && (
          <div className="flex gap-3">
             <div className="w-8 h-8 rounded-full bg-white/10 flex items-center justify-center shrink-0">
              <Bot size={16} className="animate-pulse text-seismic-orange" />
            </div>
            <div className="flex items-center gap-2 text-white/50 text-xs">
              <Loader2 className="w-3 h-3 animate-spin" />
              <span>Analyzing seismic data...</span>
            </div>
          </div>
        )}
      </div>

      {/* Input Area */}
      <div className="p-4 border-t border-white/10 bg-black/40">
        <div className="flex gap-2">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleSend()}
            placeholder="Ask about the Ring of Fire..."
            className="flex-1 bg-white/5 border border-white/10 rounded px-3 py-2 text-sm focus:outline-none focus:border-seismic-orange transition-colors placeholder-white/30 font-mono"
          />
          <button 
            onClick={handleSend}
            disabled={loading || !input.trim()}
            className="bg-seismic-orange text-black p-2 rounded hover:bg-white transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <Send className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
};

export default GeminiPanel;