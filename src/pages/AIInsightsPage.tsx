import React, { useState, useRef, useEffect } from 'react';
import { 
  Sparkles, 
  Send, 
  Bot, 
  User, 
  Zap, 
  BarChart4 
} from 'lucide-react';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  Tooltip, 
  ResponsiveContainer 
} from 'recharts';
import { ApiService } from '../services/api';
import { GlassCard } from '../components/GlassCard';

interface Message {
  sender: 'user' | 'bot';
  text: string;
  timestamp: Date;
}

export const AIInsightsPage: React.FC = () => {
  const [inputMsg, setInputMsg] = useState('');
  const [messages, setMessages] = useState<Message[]>([
    {
      sender: 'bot',
      text: 'Greetings, Commander. I am the GamePrice AI analysis advisor. Ask me for price trends, deal scores, or forecasting on specific games like Elden Ring, GTA V, or Starfield.',
      timestamp: new Date()
    }
  ]);
  const [sending, setSending] = useState(false);

  const messagesEndRef = useRef<HTMLDivElement>(null);

  const suggestionPrompts = [
    'Should I buy Elden Ring now?',
    'Is there any deal on GTA V?',
    'What is the highest discount on GOG?',
    'Does Game Pass include Starfield?'
  ];

  // Auto scroll to chat bottom
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSendMessage = async (textToSend: string) => {
    if (!textToSend.trim() || sending) return;
    
    const userMsg: Message = {
      sender: 'user',
      text: textToSend,
      timestamp: new Date()
    };

    setMessages(prev => [...prev, userMsg]);
    setInputMsg('');
    setSending(true);

    try {
      const response = await ApiService.askChatbot(textToSend);
      setMessages(prev => [...prev, {
        sender: 'bot',
        text: response.reply,
        timestamp: new Date()
      }]);
    } catch (err) {
      console.error(err);
      setMessages(prev => [...prev, {
        sender: 'bot',
        text: 'Error synchronizing with AI services. Check backend connection.',
        timestamp: new Date()
      }]);
    } finally {
      setSending(false);
    }
  };

  // Mock data for average store discount levels (the discount heatmap)
  const storeDiscountHeatmapData = [
    { name: 'Steam', discount: 35, color: '#a855f7' },
    { name: 'Epic Store', discount: 30, color: '#3b82f6' },
    { name: 'GOG', discount: 25, color: '#10b981' },
    { name: 'Xbox Store', discount: 18, color: '#f59e0b' },
    { name: 'PS Store', discount: 15, color: '#ef4444' },
    { name: 'Nintendo eShop', discount: 8, color: '#ec4899' }
  ];

  return (
    <div className="flex flex-col gap-6 w-full select-none pb-12">
      {/* Header */}
      <div>
        <h2 className="font-display font-extrabold text-2xl md:text-3xl text-slate-100 flex items-center gap-2">
          <Sparkles className="w-6 h-6 text-brand-purple" />
          AI Insights Console
        </h2>
        <p className="text-slate-400 text-xs mt-1">Consult with price forecasting models and review storefront discount statistics.</p>
      </div>

      {/* Grid: Left Chatbot terminal, Right Stats/Chart */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Chatbot Console */}
        <div className="lg:col-span-2 flex flex-col h-[520px] glass border border-white/5 rounded-2xl overflow-hidden bg-bg-card">
          {/* Header */}
          <div className="bg-white/5 border-b border-white/10 px-5 py-4 flex items-center gap-3 shrink-0">
            <div className="w-8 h-8 rounded-lg bg-brand-purple/10 border border-brand-purple/20 flex items-center justify-center">
              <Bot className="w-4.5 h-4.5 text-brand-purple" />
            </div>
            <div>
              <span className="text-xs font-bold text-slate-100 block">AI Price Advisor</span>
              <span className="text-[9px] text-green-400 font-bold tracking-wider uppercase block mt-0.5 animate-pulse">Online & Synchronized</span>
            </div>
          </div>

          {/* Messages Scroll area */}
          <div className="flex-1 overflow-y-auto p-5 flex flex-col gap-4">
            {messages.map((msg, idx) => (
              <div 
                key={idx}
                className={`flex gap-3 max-w-[85%] ${
                  msg.sender === 'user' ? 'self-end flex-row-reverse' : 'self-start'
                }`}
              >
                {/* Avatar */}
                <div className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 border mt-1 select-none ${
                  msg.sender === 'user' 
                    ? 'bg-brand-blue/15 border-brand-blue/30 text-brand-blue' 
                    : 'bg-brand-purple/15 border-brand-purple/30 text-brand-purple'
                }`}>
                  {msg.sender === 'user' ? <User className="w-4.5 h-4.5" /> : <Bot className="w-4.5 h-4.5" />}
                </div>

                {/* Message Bubble */}
                <div className={`p-4 rounded-2xl text-xs leading-relaxed border ${
                  msg.sender === 'user'
                    ? 'bg-brand-blue/5 border-brand-blue/20 rounded-tr-none text-slate-100'
                    : 'bg-white/5 border-white/5 rounded-tl-none text-slate-300'
                }`}>
                  {msg.text}
                </div>
              </div>
            ))}
            
            {/* Typing indicator */}
            {sending && (
              <div className="flex gap-3 max-w-[85%] self-start">
                <div className="w-8 h-8 rounded-lg flex items-center justify-center border bg-brand-purple/15 border-brand-purple/30 text-brand-purple">
                  <Bot className="w-4.5 h-4.5" />
                </div>
                <div className="p-4 rounded-2xl rounded-tl-none border border-white/5 bg-white/5 flex gap-1 items-center py-3">
                  <div className="w-2 h-2 rounded-full bg-brand-purple animate-bounce" style={{ animationDelay: '0ms' }} />
                  <div className="w-2 h-2 rounded-full bg-brand-purple animate-bounce" style={{ animationDelay: '150ms' }} />
                  <div className="w-2 h-2 rounded-full bg-brand-purple animate-bounce" style={{ animationDelay: '300ms' }} />
                </div>
              </div>
            )}
            
            <div ref={messagesEndRef} />
          </div>

          {/* Suggestion Prompt Chips */}
          <div className="px-5 py-2 flex flex-wrap gap-1.5 border-t border-white/5 bg-white/5 overflow-x-auto shrink-0 select-none">
            {suggestionPrompts.map((prompt, idx) => (
              <button
                key={idx}
                onClick={() => handleSendMessage(prompt)}
                disabled={sending}
                className="px-3 py-1.5 rounded-lg border border-white/5 bg-white/5 hover:border-brand-purple/20 text-slate-400 hover:text-slate-200 text-[10px] font-bold transition-all shrink-0 cursor-pointer disabled:opacity-50"
              >
                {prompt}
              </button>
            ))}
          </div>

          {/* Chat Form input */}
          <form 
            onSubmit={(e) => {
              e.preventDefault();
              handleSendMessage(inputMsg);
            }} 
            className="p-4 border-t border-white/10 bg-bg-darker/60 flex gap-3 shrink-0"
          >
            <input
              type="text"
              placeholder="Ask AI anything..."
              value={inputMsg}
              onChange={(e) => setInputMsg(e.target.value)}
              disabled={sending}
              className="flex-1 bg-white/5 border border-white/5 rounded-xl px-4 py-3 text-xs focus:outline-none focus:border-brand-purple focus:ring-1 focus:ring-brand-purple transition-all placeholder:text-slate-500 text-slate-200"
            />
            <button
              type="submit"
              disabled={!inputMsg.trim() || sending}
              className="w-10 h-10 rounded-xl bg-brand-purple hover:bg-brand-purple-dark text-white flex items-center justify-center shrink-0 transition-colors disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
            >
              <Send className="w-4.5 h-4.5" />
            </button>
          </form>
        </div>

        {/* Heatmap/Stats Sidebar Column */}
        <div className="flex flex-col gap-4 h-full">
          <h3 className="font-display font-extrabold text-sm text-slate-200 uppercase tracking-widest pl-1">Discount Heatmap</h3>

          <GlassCard hoverGlow={false} className="p-5 border-white/5 bg-bg-card flex flex-col gap-4 flex-1">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-lg bg-brand-blue/10 border border-brand-blue/20 text-brand-blue flex items-center justify-center shrink-0">
                <BarChart4 className="w-4.5 h-4.5" />
              </div>
              <div>
                <span className="text-xs font-bold text-slate-200 block">Avg Store Discounts</span>
                <span className="text-[9px] text-slate-500 font-bold block mt-0.5">Calculated across 500+ active game logs</span>
              </div>
            </div>

            {/* Recharts Bar Graph representing storefront price drops */}
            <div className="w-full h-64 mt-2">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={storeDiscountHeatmapData} layout="vertical" margin={{ top: 0, right: 10, left: -15, bottom: 0 }}>
                  <XAxis type="number" stroke="#475569" fontSize={9} tickLine={false} axisLine={false} unit="%" />
                  <YAxis dataKey="name" type="category" stroke="#94a3b8" fontSize={9} tickLine={false} axisLine={false} width={70} />
                  <Tooltip 
                    contentStyle={{
                      background: 'rgba(13, 12, 22, 0.95)',
                      border: '1px solid rgba(59, 130, 246, 0.3)',
                      borderRadius: '8px',
                      color: '#fff',
                      fontSize: '10px'
                    }}
                    formatter={(value: any) => [`${value}% off`, 'Average Discount']}
                  />
                  <Bar dataKey="discount" radius={[0, 4, 4, 0]} fill="#a855f7" />
                </BarChart>
              </ResponsiveContainer>
            </div>

            <div className="border-t border-white/5 pt-4 mt-auto">
              <div className="flex items-start gap-2 text-[10px] text-slate-400 leading-relaxed">
                <Zap className="w-4 h-4 text-yellow-400 shrink-0 mt-0.5" />
                <span>
                  Steam and Epic Games Store currently record the highest average seasonal sales margins. PlayStation and Nintendo eShop show lower discount averages but higher baseline prices.
                </span>
              </div>
            </div>
          </GlassCard>
        </div>

      </div>
    </div>
  );
};
export default AIInsightsPage;
