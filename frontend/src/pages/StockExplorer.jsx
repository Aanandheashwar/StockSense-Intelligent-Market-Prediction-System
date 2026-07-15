import React, { useState, useEffect } from 'react';
import api, { mockData } from '../services/api';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer, 
  ComposedChart, Line, BarChart, Bar 
} from 'recharts';
import { 
  FiSearch, FiTrendingUp, FiTrendingDown, FiCheck, FiPlus, 
  FiEye, FiTrendingUp as FiIndicator, FiSliders 
} from 'react-icons/fi';

const StockExplorer = () => {
  const [loading, setLoading] = useState(true);
  const [stocks, setStocks] = useState([]);
  const [search, setSearch] = useState('');
  const [selectedSector, setSelectedSector] = useState('');
  const [selectedStock, setSelectedStock] = useState(null);
  
  // Chart and indicator states
  const [history, setHistory] = useState([]);
  const [historyDays, setHistoryDays] = useState(30);
  const [showSma20, setShowSma20] = useState(false);
  const [showBbands, setShowBbands] = useState(false);
  const [activeTab, setActiveTab] = useState('chart'); // chart, analysis, compare

  // Comparison states
  const [compareStock, setCompareStock] = useState(null);
  const [compareSearch, setCompareSearch] = useState('');

  const sectors = ['Technology', 'Consumer Discretionary', 'Financials', 'Healthcare', 'Energy', 'Utilities'];

  useEffect(() => {
    const fetchStocks = async () => {
      setLoading(true);
      try {
        const res = await api.get('/stocks');
        setStocks(res.data);
        if (res.data.length > 0 && !selectedStock) {
          setSelectedStock(res.data[0]);
        }
      } catch (err) {
        console.warn("Backend unavailable, loading seeder stocks.", err);
        setStocks(mockData.stocks);
        if (mockData.stocks.length > 0 && !selectedStock) {
          setSelectedStock(mockData.stocks[0]);
        }
      } finally {
        setLoading(false);
      }
    };
    fetchStocks();
  }, []);

  useEffect(() => {
    if (!selectedStock) return;

    const fetchHistory = async () => {
      try {
        const res = await api.get(`/stocks/${selectedStock.ticker}/history?days=${historyDays}`);
        setHistory(res.data);
      } catch (err) {
        console.warn("Backend history failed, generating offline mock.", err);
        setHistory(mockData.history(selectedStock.ticker, selectedStock.price));
      }
    };
    fetchHistory();
  }, [selectedStock, historyDays]);

  // Filter stocks list
  const filteredStocks = stocks.filter(stock => {
    const matchesSearch = stock.ticker.toLowerCase().includes(search.toLowerCase()) || 
                          stock.name.toLowerCase().includes(search.toLowerCase());
    const matchesSector = selectedSector ? stock.sector === selectedSector : true;
    return matchesSearch && matchesSector;
  });

  const handleSelectStock = (stock) => {
    setSelectedStock(stock);
    setCompareStock(null); // Reset compare stock
  };

  const handleSelectCompare = (stock) => {
    if (stock.ticker === selectedStock.ticker) return;
    setCompareStock(stock);
  };

  // Indicators calculations display helper
  const latestDataPoint = history.length > 0 ? history[history.size - 1] : null; // oops, in JS list size is length
  const latestDp = history.length > 0 ? history[history.length - 1] : null;

  return (
    <div className="space-y-6 pb-12">
      {/* Page Header */}
      <div>
        <h1 className="text-3xl font-extrabold tracking-tight">Stock Explorer</h1>
        <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
          Perform high-level asset searching and overlay technical indicators.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        
        {/* Left Side: Stock Lists and Searching */}
        <div className="lg:col-span-1 p-5 rounded-2xl glass-panel flex flex-col h-[700px]">
          <div className="relative mb-4">
            <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-slate-400">
              <FiSearch size={16} />
            </span>
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-9 pr-3 py-2 text-xs rounded-xl bg-slate-100 dark:bg-slate-800 border-none focus:outline-none focus:ring-1 focus:ring-brand-primary"
              placeholder="Search ticker or company..."
            />
          </div>

          <div className="mb-4">
            <select
              value={selectedSector}
              onChange={(e) => setSelectedSector(e.target.value)}
              className="w-full px-3 py-2 text-xs rounded-xl bg-slate-100 dark:bg-slate-800 border-none focus:outline-none focus:ring-1 focus:ring-brand-primary"
            >
              <option value="">All Sectors</option>
              {sectors.map(sec => (
                <option key={sec} value={sec}>{sec}</option>
              ))}
            </select>
          </div>

          {/* List Scroll */}
          <div className="flex-1 overflow-y-auto space-y-2">
            {filteredStocks.map(stock => {
              const isSelected = selectedStock?.ticker === stock.ticker;
              const chg = stock.price - stock.prevClose;
              const pct = stock.prevClose > 0 ? (chg / stock.prevClose) * 100 : 0;
              const up = chg >= 0;

              return (
                <button
                  key={stock.ticker}
                  onClick={() => handleSelectStock(stock)}
                  className={`w-full text-left p-3 rounded-xl transition-all flex justify-between items-center ${
                    isSelected 
                      ? 'bg-brand-primary text-white shadow-glow-primary' 
                      : 'hover:bg-slate-100/70 dark:hover:bg-slate-800/40 text-slate-700 dark:text-slate-300'
                  }`}
                >
                  <div>
                    <span className="font-bold text-sm block">{stock.ticker}</span>
                    <span className={`text-[10px] block truncate max-w-[110px] ${isSelected ? 'text-blue-100' : 'text-slate-400'}`}>
                      {stock.name}
                    </span>
                  </div>
                  <div className="text-right">
                    <span className="font-semibold text-sm block">${stock.price.toFixed(2)}</span>
                    <span className={`text-xs font-bold ${isSelected ? 'text-white' : (up ? 'text-emerald-500' : 'text-red-500')}`}>
                      {up ? '+' : ''}{pct.toFixed(2)}%
                    </span>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Right Side: Active Stock Pane */}
        <div className="lg:col-span-3 space-y-6">
          
          {/* Active Stock Profile Header */}
          {selectedStock && (
            <div className="p-6 rounded-2xl glass-panel relative overflow-hidden flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
              <div className="absolute top-0 right-0 w-24 h-24 bg-brand-primary/5 rounded-full blur-xl pointer-events-none" />
              <div>
                <div className="flex items-center gap-2">
                  <span className="text-2xl font-black">{selectedStock.ticker}</span>
                  <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400">
                    {selectedStock.sector}
                  </span>
                </div>
                <h2 className="text-base text-slate-500 dark:text-slate-400 font-semibold mt-1">{selectedStock.name}</h2>
              </div>
              <div className="flex flex-col items-start sm:items-end">
                <span className="text-3xl font-black">${selectedStock.price.toFixed(2)}</span>
                <span className={`text-sm font-bold flex items-center gap-1 mt-1 ${
                  selectedStock.price >= selectedStock.prevClose ? 'text-emerald-500' : 'text-red-500'
                }`}>
                  {selectedStock.price >= selectedStock.prevClose ? '+' : ''}
                  {(selectedStock.price - selectedStock.prevClose).toFixed(2)} ({
                    (((selectedStock.price - selectedStock.prevClose) / selectedStock.prevClose) * 100).toFixed(2)
                  }%)
                </span>
              </div>
            </div>
          )}

          {/* Sub Navigation Tabs */}
          <div className="flex border-b border-slate-200 dark:border-slate-800">
            {['chart', 'analysis', 'compare'].map(tab => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                className={`px-6 py-3 font-bold text-sm border-b-2 transition-colors capitalize ${
                  activeTab === tab 
                    ? 'border-brand-primary text-brand-primary' 
                    : 'border-transparent text-slate-500 hover:text-slate-800 dark:hover:text-white'
                }`}
              >
                {tab}
              </button>
            ))}
          </div>

          {/* Tab Content Rendering */}
          <div className="min-h-[450px]">
            
            {/* 1. Charting View */}
            {activeTab === 'chart' && selectedStock && (
              <div className="space-y-6">
                <div className="p-6 rounded-2xl glass-panel flex flex-col">
                  {/* Indicators Checkboxes */}
                  <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
                    <div className="flex items-center gap-3">
                      <button
                        onClick={() => setShowSma20(!showSma20)}
                        className={`px-3 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1.5 transition-colors border ${
                          showSma20 
                            ? 'bg-blue-500/10 border-blue-500 text-blue-500' 
                            : 'border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700 text-slate-500'
                        }`}
                      >
                        SMA (20)
                      </button>
                      <button
                        onClick={() => setShowBbands(!showBbands)}
                        className={`px-3 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1.5 transition-colors border ${
                          showBbands 
                            ? 'bg-amber-500/10 border-amber-500 text-amber-500' 
                            : 'border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700 text-slate-500'
                        }`}
                      >
                        Bollinger Bands
                      </button>
                    </div>

                    <div className="flex gap-2">
                      {[30, 90, 180].map(days => (
                        <button
                          key={days}
                          onClick={() => setHistoryDays(days)}
                          className={`px-3 py-1.5 rounded-lg text-xs font-bold ${
                            historyDays === days 
                              ? 'bg-brand-primary text-white' 
                              : 'bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400 hover:bg-slate-200 dark:hover:bg-slate-700'
                          }`}
                        >
                          {days}D
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Main Price Chart */}
                  <div className="h-[350px]">
                    <ResponsiveContainer width="100%" height="100%">
                      <ComposedChart data={history}>
                        <defs>
                          <linearGradient id="colorClose" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="5%" stopColor="#2563EB" stopOpacity={0.15}/>
                            <stop offset="95%" stopColor="#2563EB" stopOpacity={0.0}/>
                          </linearGradient>
                        </defs>
                        <XAxis dataKey="date" stroke="#64748B" fontSize={10} tickLine={false} axisLine={false} />
                        <YAxis domain={['auto', 'auto']} stroke="#64748B" fontSize={10} tickLine={false} axisLine={false} tickFormatter={v => `$${v.toFixed(0)}`} />
                        <Tooltip contentStyle={{ backgroundColor: '#1E293B', border: 'none', borderRadius: '12px', color: '#fff', fontSize: '11px' }} />
                        
                        <Area type="monotone" dataKey="close" stroke="#2563EB" strokeWidth={2} fillOpacity={1} fill="url(#colorClose)" name="Close Price" />
                        
                        {/* SMA 20 */}
                        {showSma20 && (
                          <Line type="monotone" dataKey="sma20" stroke="#EF4444" strokeWidth={1.5} dot={false} name="SMA 20" />
                        )}

                        {/* Bollinger Bands */}
                        {showBbands && (
                          <>
                            <Line type="monotone" dataKey="bbandsUpper" stroke="#F59E0B" strokeDasharray="3 3" dot={false} name="BB Upper" />
                            <Line type="monotone" dataKey="bbandsLower" stroke="#F59E0B" strokeDasharray="3 3" dot={false} name="BB Lower" />
                          </>
                        )}
                      </ComposedChart>
                    </ResponsiveContainer>
                  </div>
                </div>

                {/* Sub Ratio Cards */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                  {[
                    { label: 'Open Price', val: `$${selectedStock.openPrice?.toFixed(2)}` },
                    { label: 'High Price', val: `$${selectedStock.highPrice?.toFixed(2)}` },
                    { label: 'Low Price', val: `$${selectedStock.lowPrice?.toFixed(2)}` },
                    { label: 'Volume', val: selectedStock.volume?.toLocaleString() },
                    { label: 'Beta Index', val: selectedStock.beta?.toFixed(2) },
                    { label: 'P/E Ratio', val: selectedStock.peRatio?.toFixed(1) },
                    { label: 'Dividend Yield', val: `${selectedStock.dividendYield?.toFixed(2)}%` },
                    { label: 'Market Cap', val: `$${(selectedStock.marketCap / 1e9).toFixed(1)}B` },
                  ].map((ratio, i) => (
                    <div key={i} className="p-4 rounded-xl border border-slate-100 dark:border-slate-800">
                      <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">{ratio.label}</span>
                      <span className="text-base font-extrabold mt-1 block">{ratio.val || 'N/A'}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* 2. Advanced Analysis (RSI, MACD details) */}
            {activeTab === 'analysis' && selectedStock && (
              <div className="space-y-6">
                {/* Indicators Panel */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  
                  {/* RSI panel */}
                  <div className="p-6 rounded-2xl glass-panel">
                    <div className="flex justify-between items-center mb-4">
                      <h3 className="text-sm font-bold uppercase tracking-wider text-slate-400">Relative Strength Index (RSI 14)</h3>
                      <span className={`text-xs font-bold px-2 py-0.5 rounded ${
                        latestDp?.rsi > 70 ? 'bg-red-500/10 text-red-500' : (latestDp?.rsi < 30 ? 'bg-emerald-500/10 text-emerald-500' : 'bg-slate-100 dark:bg-slate-800 text-slate-400')
                      }`}>
                        RSI: {latestDp?.rsi?.toFixed(1) || '50'} ({latestDp?.rsi > 70 ? 'Overbought' : (latestDp?.rsi < 30 ? 'Oversold' : 'Neutral')})
                      </span>
                    </div>
                    <div className="h-44">
                      <ResponsiveContainer width="100%" height="100%">
                        <AreaChart data={history}>
                          <XAxis dataKey="date" stroke="#64748B" fontSize={8} tickLine={false} />
                          <YAxis domain={[0, 100]} stroke="#64748B" fontSize={8} tickLine={false} />
                          <Tooltip contentStyle={{ backgroundColor: '#1E293B', border: 'none', borderRadius: '12px', color: '#fff', fontSize: '10px' }} />
                          <Area type="monotone" dataKey="rsi" stroke="#8B5CF6" fill="#8B5CF6" fillOpacity={0.05} name="RSI" />
                        </AreaChart>
                      </ResponsiveContainer>
                    </div>
                  </div>

                  {/* MACD panel */}
                  <div className="p-6 rounded-2xl glass-panel">
                    <div className="flex justify-between items-center mb-4">
                      <h3 className="text-sm font-bold uppercase tracking-wider text-slate-400">MACD Indicator (12, 26, 9)</h3>
                      <span className="text-xs font-bold text-slate-400">
                        Signal Line Crossover
                      </span>
                    </div>
                    <div className="h-44">
                      <ResponsiveContainer width="100%" height="100%">
                        <ComposedChart data={history}>
                          <XAxis dataKey="date" stroke="#64748B" fontSize={8} tickLine={false} />
                          <YAxis stroke="#64748B" fontSize={8} tickLine={false} />
                          <Tooltip contentStyle={{ backgroundColor: '#1E293B', border: 'none', borderRadius: '12px', color: '#fff', fontSize: '10px' }} />
                          <Line type="monotone" dataKey="macd" stroke="#10B981" dot={false} strokeWidth={1.5} name="MACD" />
                          <Line type="monotone" dataKey="macdSignal" stroke="#EF4444" dot={false} strokeWidth={1.5} name="Signal" />
                        </ComposedChart>
                      </ResponsiveContainer>
                    </div>
                  </div>

                </div>

                {/* Analytical Narrative */}
                <div className="p-6 rounded-2xl border border-slate-100 dark:border-slate-800">
                  <h3 className="text-sm font-bold uppercase tracking-wider text-slate-400 mb-3">AI Technical Summary</h3>
                  <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                    Ticker {selectedStock.ticker} is trading at ${selectedStock.price.toFixed(2)}, overlaying {selectedStock.price > selectedStock.openPrice ? 'higher' : 'lower'} than its open boundary of ${selectedStock.openPrice.toFixed(2)}. The RSI value sits at {latestDp?.rsi?.toFixed(1)}, showing that the listing is currently {latestDp?.rsi > 70 ? 'exhibiting heavy overbought indicators' : (latestDp?.rsi < 30 ? 'oversold, signaling potential reversal bounds' : 'stable inside reasonable limits')}. The MACD profile displays a {latestDp?.macd > latestDp?.macdSignal ? 'bullish' : 'bearish'} signal convergence crossover, suggesting {latestDp?.macd > latestDp?.macdSignal ? 'positive momentum' : 'corrective movements'} ahead.
                  </p>
                </div>
              </div>
            )}

            {/* 3. Comparison Tool */}
            {activeTab === 'compare' && selectedStock && (
              <div className="space-y-6">
                {/* Search select comparison stock */}
                <div className="p-6 rounded-2xl glass-panel relative">
                  <h3 className="text-sm font-bold uppercase tracking-wider text-slate-400 mb-4">Select Asset to Compare</h3>
                  <div className="flex gap-4">
                    <div className="relative flex-1">
                      <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-slate-400">
                        <FiSearch size={16} />
                      </span>
                      <input
                        type="text"
                        value={compareSearch}
                        onChange={(e) => setCompareSearch(e.target.value)}
                        className="w-full pl-9 pr-3 py-2.5 text-xs rounded-xl bg-slate-100 dark:bg-slate-800 border-none focus:outline-none focus:ring-1 focus:ring-brand-primary"
                        placeholder="Search ticker to compare..."
                      />
                    </div>
                  </div>

                  {/* Suggest list dropdown */}
                  {compareSearch && (
                    <div className="absolute left-6 right-6 mt-2 max-h-40 overflow-y-auto bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl z-50 shadow-lg">
                      {stocks
                        .filter(s => s.ticker !== selectedStock.ticker && s.ticker.toLowerCase().includes(compareSearch.toLowerCase()))
                        .map(s => (
                          <button
                            key={s.ticker}
                            onClick={() => { handleSelectCompare(s); setCompareSearch(''); }}
                            className="w-full text-left px-4 py-2 hover:bg-slate-100 dark:hover:bg-slate-700 text-xs font-semibold"
                          >
                            {s.ticker} - {s.name}
                          </button>
                        ))
                      }
                    </div>
                  )}
                </div>

                {/* Compare Grid */}
                {compareStock ? (
                  <motion.div 
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="grid grid-cols-1 md:grid-cols-2 gap-6"
                  >
                    {/* Selected stock */}
                    <div className="p-6 rounded-2xl border border-brand-primary/20 bg-brand-primary/5">
                      <h4 className="font-bold text-lg text-brand-primary">{selectedStock.ticker} (Base)</h4>
                      <p className="text-xs text-slate-500 mb-4">{selectedStock.name}</p>
                      <div className="space-y-3">
                        <div className="flex justify-between text-sm py-1.5 border-b border-slate-100 dark:border-slate-800">
                          <span className="text-slate-400">Current Price</span>
                          <span className="font-bold">${selectedStock.price.toFixed(2)}</span>
                        </div>
                        <div className="flex justify-between text-sm py-1.5 border-b border-slate-100 dark:border-slate-800">
                          <span className="text-slate-400">Market Cap</span>
                          <span className="font-bold">${(selectedStock.marketCap / 1e9).toFixed(1)}B</span>
                        </div>
                        <div className="flex justify-between text-sm py-1.5 border-b border-slate-100 dark:border-slate-800">
                          <span className="text-slate-400">Beta Value</span>
                          <span className="font-bold">{selectedStock.beta?.toFixed(2) || '1.0'}</span>
                        </div>
                        <div className="flex justify-between text-sm py-1.5 border-b border-slate-100 dark:border-slate-800">
                          <span className="text-slate-400">P/E Ratio</span>
                          <span className="font-bold">{selectedStock.peRatio?.toFixed(1) || 'N/A'}</span>
                        </div>
                        <div className="flex justify-between text-sm py-1.5 border-b border-slate-100 dark:border-slate-800">
                          <span className="text-slate-400">Dividend Yield</span>
                          <span className="font-bold">{selectedStock.dividendYield?.toFixed(2)}%</span>
                        </div>
                      </div>
                    </div>

                    {/* Compare stock */}
                    <div className="p-6 rounded-2xl border border-brand-secondary/20 bg-brand-secondary/5">
                      <h4 className="font-bold text-lg text-brand-secondary">{compareStock.ticker} (Comparison)</h4>
                      <p className="text-xs text-slate-500 mb-4">{compareStock.name}</p>
                      <div className="space-y-3">
                        <div className="flex justify-between text-sm py-1.5 border-b border-slate-100 dark:border-slate-800">
                          <span className="text-slate-400">Current Price</span>
                          <span className="font-bold">${compareStock.price.toFixed(2)}</span>
                        </div>
                        <div className="flex justify-between text-sm py-1.5 border-b border-slate-100 dark:border-slate-800">
                          <span className="text-slate-400">Market Cap</span>
                          <span className="font-bold">${(compareStock.marketCap / 1e9).toFixed(1)}B</span>
                        </div>
                        <div className="flex justify-between text-sm py-1.5 border-b border-slate-100 dark:border-slate-800">
                          <span className="text-slate-400">Beta Value</span>
                          <span className="font-bold">{compareStock.beta?.toFixed(2) || '1.0'}</span>
                        </div>
                        <div className="flex justify-between text-sm py-1.5 border-b border-slate-100 dark:border-slate-800">
                          <span className="text-slate-400">P/E Ratio</span>
                          <span className="font-bold">{compareStock.peRatio?.toFixed(1) || 'N/A'}</span>
                        </div>
                        <div className="flex justify-between text-sm py-1.5 border-b border-slate-100 dark:border-slate-800">
                          <span className="text-slate-400">Dividend Yield</span>
                          <span className="font-bold">{compareStock.dividendYield?.toFixed(2)}%</span>
                        </div>
                      </div>
                    </div>
                  </motion.div>
                ) : (
                  <div className="p-12 text-center text-slate-400 font-semibold border border-dashed border-slate-200 dark:border-slate-800 rounded-2xl">
                    Select a stock from above to compare metrics side-by-side.
                  </div>
                )}
              </div>
            )}

          </div>

        </div>

      </div>

    </div>
  );
};

export default StockExplorer;
