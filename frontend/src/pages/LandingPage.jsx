import React from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { FiTrendingUp, FiCpu, FiCompass, FiShield, FiArrowRight, FiActivity, FiLayers } from 'react-icons/fi';

const LandingPage = () => {
  const navigate = useNavigate();

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: { opacity: 1, transition: { staggerChildren: 0.15 } }
  };

  const itemVariants = {
    hidden: { y: 30, opacity: 0 },
    visible: { y: 0, opacity: 1, transition: { duration: 0.6, ease: 'easeOut' } }
  };

  const stats = [
    { value: '89.4%', label: 'Forecast Accuracy' },
    { value: '$2.8B+', label: 'Volume Monitored' },
    { value: '10ms', label: 'Analysis Latency' },
    { value: '100+', label: 'Asset Classes' }
  ];

  const features = [
    { 
      icon: FiCpu, 
      title: 'AI Predictive Engine', 
      description: 'Run multi-horizon statistical projections utilizing mathematical indicators. Map 1-day, 7-day, and 30-day forecast targets instantly.' 
    },
    { 
      icon: FiTrendingUp, 
      title: 'Technical Indicator Overlay', 
      description: 'Calculate RSI, MACD, Bollinger Bands, and VWAP overlay series directly on live generated candlestick charts.' 
    },
    { 
      icon: FiLayers, 
      title: 'Portfolio Wealth Auditor', 
      description: 'Manage holdings, buy/sell assets, calculate average cost bases, and track historical portfolio risk indices automatically.' 
    },
    { 
      icon: FiShield, 
      title: 'Enterprise Security Standards', 
      description: 'Utilize robust encryption, role-based spring authorization filters, and JWT access tokens to secure financial datasets.' 
    }
  ];

  return (
    <div className="min-h-screen bg-[#090F1E] text-slate-100 selection:bg-brand-primary/30 overflow-x-hidden font-sans">
      
      {/* Background Decorative Gradients */}
      <div className="absolute top-0 left-1/4 w-[500px] h-[500px] bg-brand-primary/10 rounded-full blur-[120px] pointer-events-none" />
      <div className="absolute top-1/3 right-1/4 w-[600px] h-[600px] bg-brand-secondary/5 rounded-full blur-[150px] pointer-events-none" />

      {/* Header */}
      <header className="max-w-7xl mx-auto px-6 h-20 flex items-center justify-between border-b border-white/5 relative z-10">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-tr from-brand-primary to-brand-secondary flex items-center justify-center text-white font-bold text-lg shadow-glow-primary">
            S
          </div>
          <span className="font-bold text-xl tracking-tight bg-gradient-to-r from-brand-primary to-brand-secondary bg-clip-text text-transparent">
            StockSense
          </span>
        </div>
        <div className="flex items-center gap-4">
          <button 
            onClick={() => navigate('/login')}
            className="px-4 py-2 text-sm font-semibold text-slate-300 hover:text-white transition-colors"
          >
            Sign In
          </button>
          <button 
            onClick={() => navigate('/register')}
            className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-brand-primary to-brand-secondary hover:shadow-glow-primary text-sm font-bold text-white transition-all hover:scale-105"
          >
            Get Started
          </button>
        </div>
      </header>

      {/* Hero Section */}
      <section className="max-w-7xl mx-auto px-6 pt-16 pb-20 relative z-10 flex flex-col items-center text-center">
        <motion.div 
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-brand-primary/10 border border-brand-primary/30 text-brand-primary text-xs font-bold mb-8"
        >
          <FiActivity className="animate-pulse" /> Live Stock Prediction Engine
        </motion.div>

        <motion.h1 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, delay: 0.1 }}
          className="text-4xl sm:text-6xl lg:text-7xl font-extrabold tracking-tight max-w-4xl leading-[1.1] mb-8"
        >
          Predict Market Trends With{' '}
          <span className="bg-gradient-to-r from-blue-400 via-brand-primary to-brand-secondary bg-clip-text text-transparent">
            Intelligent AI Forecasts
          </span>
        </motion.h1>

        <motion.p 
          initial={{ opacity: 0, y: 25 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, delay: 0.2 }}
          className="text-slate-400 text-lg sm:text-xl max-w-2xl leading-relaxed mb-10"
        >
          StockSense combines mathematical technical analysis indicators with custom predictive models, empowering traders to monitor portfolios and visualize tomorrow.
        </motion.p>

        <motion.div 
          initial={{ opacity: 0, y: 25 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, delay: 0.3 }}
          className="flex flex-col sm:flex-row gap-4"
        >
          <button 
            onClick={() => navigate('/register')}
            className="px-8 py-4 rounded-xl bg-brand-primary hover:bg-brand-primary/95 text-white font-bold text-base flex items-center gap-2 hover:shadow-glow-primary transition-all hover:scale-105"
          >
            Create Free Account <FiArrowRight />
          </button>
          <button 
            onClick={() => navigate('/login')}
            className="px-8 py-4 rounded-xl bg-slate-800/40 hover:bg-slate-800/80 border border-white/10 text-slate-200 font-bold text-base transition-all hover:scale-105"
          >
            Explore Dashboard
          </button>
        </motion.div>

        {/* Dashboard Preview Glass Card */}
        <motion.div 
          initial={{ opacity: 0, y: 40 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.4 }}
          className="w-full mt-20 p-2.5 rounded-[24px] bg-slate-900/50 border border-white/10 backdrop-blur-md shadow-2xl relative"
        >
          <div className="absolute inset-0 bg-brand-primary/10 rounded-[24px] blur-[30px] -z-10 opacity-60" />
          <img 
            src="https://images.unsplash.com/photo-1611974789855-9c2a0a7236a3?auto=format&fit=crop&q=80&w=1200" 
            alt="App mockup" 
            className="w-full rounded-[14px] border border-white/5 object-cover max-h-[500px]"
          />
        </motion.div>
      </section>

      {/* Stats Counter Section */}
      <section className="bg-slate-900/40 border-y border-white/5 py-12">
        <div className="max-w-7xl mx-auto px-6 grid grid-cols-2 md:grid-cols-4 gap-8">
          {stats.map((stat, i) => (
            <div key={i} className="text-center">
              <h3 className="text-3xl sm:text-4xl font-extrabold text-white mb-2 bg-gradient-to-r from-white to-slate-400 bg-clip-text text-transparent">
                {stat.value}
              </h3>
              <p className="text-xs sm:text-sm text-slate-500 font-semibold tracking-wide uppercase">
                {stat.label}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Features Grid Section */}
      <section className="max-w-7xl mx-auto px-6 py-24 relative z-10">
        <div className="text-center max-w-2xl mx-auto mb-20">
          <h2 className="text-3xl sm:text-4xl font-bold text-white mb-4">
            Built for Elite Algorithmic Trading
          </h2>
          <p className="text-slate-400">
            A comprehensive suite of intelligence layers engineered to analyze, forecast, and execute investment decisions.
          </p>
        </div>

        <motion.div 
          variants={containerVariants}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true }}
          className="grid grid-cols-1 md:grid-cols-2 gap-8"
        >
          {features.map((feature, idx) => {
            const Icon = feature.icon;
            return (
              <motion.div
                key={idx}
                variants={itemVariants}
                className="p-8 rounded-2xl bg-slate-900/30 border border-white/5 hover:border-brand-primary/30 transition-all hover:bg-slate-900/50 group relative"
              >
                <div className="w-12 h-12 rounded-xl bg-brand-primary/10 flex items-center justify-center text-brand-primary mb-6 group-hover:scale-110 transition-transform">
                  <Icon size={24} />
                </div>
                <h3 className="text-xl font-bold text-white mb-3">{feature.title}</h3>
                <p className="text-slate-400 text-sm leading-relaxed">{feature.description}</p>
              </motion.div>
            );
          })}
        </motion.div>
      </section>

      {/* Testimonials */}
      <section className="bg-slate-950/50 border-t border-white/5 py-24">
        <div className="max-w-7xl mx-auto px-6">
          <div className="text-center max-w-2xl mx-auto mb-16">
            <h2 className="text-3xl font-bold text-white mb-4">What Professionals Say</h2>
            <p className="text-slate-400">Trusted by analysts, asset managers, and day traders globally.</p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="p-6 rounded-2xl bg-[#0F172A]/80 border border-white/5">
              <p className="text-slate-300 text-sm italic leading-relaxed mb-6">
                "The indicator overlays and custom file projections are insanely responsive. It replaced my old Excel analytics models completely."
              </p>
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-slate-800 flex items-center justify-center font-bold text-sm text-brand-primary">
                  DK
                </div>
                <div>
                  <h4 className="text-sm font-bold text-white">David K.</h4>
                  <p className="text-xs text-slate-500">Retail Swing Trader</p>
                </div>
              </div>
            </div>
            <div className="p-6 rounded-2xl bg-[#0F172A]/80 border border-white/5">
              <p className="text-slate-300 text-sm italic leading-relaxed mb-6">
                "Having a unified dashboard that handles watchlists, news sentiment, and portfolio risk mapping saves me hours of research every morning."
              </p>
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-slate-800 flex items-center justify-center font-bold text-sm text-brand-primary">
                  MA
                </div>
                <div>
                  <h4 className="text-sm font-bold text-white">Maria A.</h4>
                  <p className="text-xs text-slate-500">Financial Analyst</p>
                </div>
              </div>
            </div>
            <div className="p-6 rounded-2xl bg-[#0F172A]/80 border border-white/5">
              <p className="text-slate-300 text-sm italic leading-relaxed mb-6">
                "Excellent UI/UX. The dark mode glassmorphism dashboard feels like a premium bloomberg tool without the heavy pricing tags."
              </p>
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-slate-800 flex items-center justify-center font-bold text-sm text-brand-primary">
                  JM
                </div>
                <div>
                  <h4 className="text-sm font-bold text-white">James M.</h4>
                  <p className="text-xs text-slate-500">Hedge Fund Strategist</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-white/5 py-12 bg-[#090F1E]">
        <div className="max-w-7xl mx-auto px-6 flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-tr from-brand-primary to-brand-secondary flex items-center justify-center text-white font-bold text-lg">
              S
            </div>
            <span className="font-bold text-sm tracking-tight text-white">
              StockSense Predictive Systems © {new Date().getFullYear()}
            </span>
          </div>
          <p className="text-xs text-slate-500">
            For evaluation purposes only. Stock predictions are generated by statistical modeling simulators and do not constitute financial advice.
          </p>
        </div>
      </footer>
    </div>
  );
};

export default LandingPage;
