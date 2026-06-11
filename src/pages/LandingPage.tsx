import React from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Gamepad2, ArrowRight, ShieldCheck, TrendingDown, Bell } from 'lucide-react';
import { GlassCard } from '../components/GlassCard';

export const LandingPage: React.FC = () => {
  const navigate = useNavigate();

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: { staggerChildren: 0.15 }
    }
  } as any;

  const itemVariants = {
    hidden: { y: 30, opacity: 0 },
    visible: {
      y: 0,
      opacity: 1,
      transition: { type: 'spring', stiffness: 100, damping: 15 }
    }
  } as any;

  const features = [
    {
      title: 'AI Price Forecasting',
      description: 'Our Random Forest models analyze historical trends and upcoming seasonal sales to predict price drops.',
      icon: TrendingDown,
      color: 'purple'
    },
    {
      title: 'Multi-Store Comparison',
      description: 'Fetch real-time pricing from Steam, Epic Games, PlayStation, Xbox, GOG, and Humble Bundle in seconds.',
      icon: Gamepad2,
      color: 'blue'
    },
    {
      title: 'Smart Wishlists',
      description: 'Organize your future library and toggle price-alert tracking for any game with a single tap.',
      icon: ShieldCheck,
      color: 'purple'
    },
    {
      title: 'Instant Email & Push Alerts',
      description: 'Set your target price thresholds and receive instant notifications the moment a deal crosses your mark.',
      icon: Bell,
      color: 'blue'
    }
  ];

  return (
    <div className="min-h-screen bg-bg-dark text-slate-100 flex flex-col justify-between select-none">
      {/* Header */}
      <header className="max-w-7xl w-full mx-auto px-6 py-5 flex items-center justify-between border-b border-white/5 bg-bg-darker/30 backdrop-blur-md">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-brand-purple to-brand-blue flex items-center justify-center shadow-lg shadow-brand-purple/20">
            <Gamepad2 className="w-5 h-5 text-white" />
          </div>
          <span className="font-display font-extrabold text-lg tracking-wider bg-gradient-to-r from-brand-purple to-brand-blue bg-clip-text text-transparent">
            GamePrice AI
          </span>
        </div>
        
        <button
          onClick={() => navigate('/login')}
          className="px-5 py-2 rounded-xl text-sm font-semibold border border-white/10 hover:border-brand-purple hover:bg-brand-purple/10 transition-all duration-300"
        >
          Sign In
        </button>
      </header>

      {/* Hero Section */}
      <main className="max-w-7xl w-full mx-auto px-6 py-12 md:py-20 flex-1 flex flex-col lg:flex-row items-center gap-12">
        <motion.div 
          className="flex-1 flex flex-col gap-6 text-center lg:text-left"
          initial="hidden"
          animate="visible"
          variants={containerVariants}
        >
          <motion.div 
            variants={itemVariants}
            className="inline-flex items-center justify-center lg:justify-start gap-2 self-center lg:self-start px-3.5 py-1.5 rounded-full glass border-brand-purple/30 text-brand-purple text-xs font-bold tracking-wider uppercase bg-brand-purple/5"
          >
            <SparklesIcon className="w-4 h-4 text-brand-purple" />
            Machine Learning Price Forecasting
          </motion.div>

          <motion.h2 
            variants={itemVariants}
            className="font-display text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight leading-tight"
          >
            Never Pay Full Price For{' '}
            <span className="bg-gradient-to-r from-brand-purple via-purple-400 to-brand-blue bg-clip-text text-transparent">
              Games
            </span>{' '}
            Again.
          </motion.h2>

          <motion.p 
            variants={itemVariants}
            className="text-slate-400 text-base sm:text-lg max-w-xl mx-auto lg:mx-0 leading-relaxed"
          >
            GamePrice AI predicts discounts, analyzes price trends across all platforms, and informs you of the exact day to hit the buy button.
          </motion.p>

          <motion.div 
            variants={itemVariants}
            className="flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-4 mt-2"
          >
            <button
              onClick={() => navigate('/register')}
              className="w-full sm:w-auto px-8 py-4 rounded-xl bg-gradient-to-r from-brand-purple to-brand-purple-dark text-white font-semibold text-sm flex items-center justify-center gap-2 hover:shadow-lg hover:shadow-brand-purple/20 transition-all duration-300 relative group cursor-pointer"
            >
              Get Started for Free
              <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
            </button>
            <button
              onClick={() => navigate('/login')}
              className="w-full sm:w-auto px-8 py-4 rounded-xl glass border-white/10 hover:border-brand-blue hover:bg-brand-blue/5 text-slate-200 font-semibold text-sm transition-all duration-300 cursor-pointer"
            >
              Dashboard Demo
            </button>
          </motion.div>
        </motion.div>

        {/* Hero Banner Visual Showcase */}
        <motion.div 
          className="flex-1 w-full flex justify-center items-center"
          initial={{ opacity: 0, scale: 0.85, y: 30 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          transition={{ duration: 0.8, ease: 'easeOut' }}
        >
          <div className="relative w-full max-w-lg aspect-square flex items-center justify-center p-4">
            {/* Pulsing neon radial glow */}
            <div className="absolute inset-0 rounded-full bg-brand-purple/10 blur-[100px] animate-pulse" />
            
            {/* Front mock glass dashboard card */}
            <GlassCard glowColor="purple" hoverGlow={false} className="w-full relative z-10 border-white/10 p-6 flex flex-col gap-4">
              <div className="flex justify-between items-center border-b border-white/5 pb-3">
                <div className="flex items-center gap-3">
                  <img 
                    src="https://shared.fastly.steamstatic.com/store_item_assets/steam/apps/1245620/header.jpg" 
                    alt="Elden Ring" 
                    className="w-12 h-12 rounded-lg object-cover border border-white/10 shadow-md shadow-black/50"
                  />
                  <div>
                    <h3 className="font-display font-bold text-sm text-slate-100">Elden Ring</h3>
                    <p className="text-[10px] text-brand-purple font-semibold">AI Predictor Tool</p>
                  </div>
                </div>
                <div className="px-2.5 py-1 rounded-full bg-green-500/10 border border-green-500/20 text-[10px] font-bold text-green-400">
                  CHEAPEST: ₹2,519
                </div>
              </div>
              
              <div className="grid grid-cols-2 gap-4">
                <div className="p-3 bg-white/5 rounded-xl border border-white/5">
                  <span className="text-[9px] text-slate-400 font-bold uppercase tracking-wider block">Recommendation</span>
                  <span className="font-display text-sm font-extrabold text-yellow-400 uppercase tracking-widest block mt-0.5 animate-pulse">WAIT FOR SALE</span>
                </div>
                <div className="p-3 bg-white/5 rounded-xl border border-white/5">
                  <span className="text-[9px] text-slate-400 font-bold uppercase tracking-wider block">AI Forecast Target</span>
                  <span className="font-display text-sm font-extrabold text-green-400 block mt-0.5">₹1,999 (90% conf.)</span>
                </div>
              </div>

              <div className="flex flex-col gap-2 mt-1">
                <div className="flex justify-between text-[10px] text-slate-400 font-bold px-1">
                  <span>Forecast Horizon</span>
                  <span className="text-brand-purple">Next 14 Days</span>
                </div>
                <div className="w-full bg-white/5 h-2.5 rounded-full overflow-hidden border border-white/5">
                  <div className="bg-gradient-to-r from-brand-purple to-brand-blue h-full w-[80%] rounded-full" />
                </div>
              </div>
              <p className="text-[10px] text-slate-400 italic leading-relaxed pt-1.5 border-t border-white/5 text-center">
                "Steam Summer Sale begins June 25 with an estimated 45% discount probability."
              </p>
            </GlassCard>
            
            {/* Behind layout overlays */}
            <div className="absolute -top-6 -right-6 w-32 h-32 rounded-3xl bg-brand-blue/15 border border-brand-blue/30 backdrop-blur-sm -rotate-6 hidden sm:block" />
            <div className="absolute -bottom-6 -left-6 w-36 h-36 rounded-3xl bg-brand-purple/15 border border-brand-purple/30 backdrop-blur-sm rotate-6 hidden sm:block" />
          </div>
        </motion.div>
      </main>

      {/* Feature Section */}
      <section className="max-w-7xl w-full mx-auto px-6 py-16 border-t border-white/5 bg-bg-darker/10">
        <div className="text-center max-w-xl mx-auto mb-12 flex flex-col gap-2">
          <h3 className="font-display font-bold text-2xl sm:text-3xl text-slate-100">Supercharge Your Gaming Budget</h3>
          <p className="text-slate-400 text-sm leading-relaxed">
            Everything you need to track pricing, forecast deal windows, and purchase games at the ultimate discount rates.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {features.map((feat, idx) => {
            const Icon = feat.icon;
            return (
              <GlassCard 
                key={idx} 
                glowColor={feat.color as 'purple' | 'blue'} 
                hoverGlow 
                className="p-6 border-white/5"
              >
                <div className={`w-10 h-10 rounded-xl mb-4 flex items-center justify-center bg-white/5 border border-white/10 ${
                  feat.color === 'purple' ? 'text-brand-purple' : 'text-brand-blue'
                }`}>
                  <Icon className="w-5 h-5" />
                </div>
                <h4 className="font-display font-bold text-base text-slate-100 mb-2">{feat.title}</h4>
                <p className="text-slate-400 text-xs leading-relaxed">{feat.description}</p>
              </GlassCard>
            );
          })}
        </div>
      </section>

      {/* Footer */}
      <footer className="w-full border-t border-white/5 py-8 text-center bg-bg-darker/60 backdrop-blur-lg">
        <p className="text-xs text-slate-500 font-medium">
          © {new Date().getFullYear()} GamePrice AI. Powered by RAWG and CheapShark. All rights reserved.
        </p>
      </footer>
    </div>
  );
};

// Local Sparkles icon
const SparklesIcon = (props: React.SVGProps<SVGSVGElement>) => (
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" {...props}>
    <path d="m12 3-1.912 5.813a2 2 0 0 1-1.275 1.275L3 12l5.813 1.912a2 2 0 0 1 1.275 1.275L12 21l1.912-5.813a2 2 0 0 1 1.275-1.275L21 12l-5.813-1.912a2 2 0 0 1-1.275-1.275L12 3Z" />
    <path d="m5 3 1 2.5L8.5 6 6 7 5 9.5 4 7 1.5 6 4 5.5 5 3Z" />
    <path d="m19 17 1 2.5 2.5.5-2.5 1-1 2.5-1-2.5-2.5-1 2.5-1 1-2.5Z" />
  </svg>
);
export default LandingPage;
