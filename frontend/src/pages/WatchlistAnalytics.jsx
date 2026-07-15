import React, { useState, useEffect } from 'react';
import api, { mockData } from '../services/api';
import { motion, AnimatePresence } from 'framer-motion';
import { FiPlus, FiTrash2, FiAlertCircle, FiTrendingUp, FiActivity, FiBell, FiPlusCircle } from 'react-icons/fi';

const WatchlistAnalytics = () => {
  const [watchlists, setWatchlists] = useState([]);
  const [activeWatchlist, setActiveWatchlist] = useState(null);
  const [stocks, setStocks] = useState([]);
  const [analytics, setAnalytics] = useState(null);
  const [loading, setLoading] = useState(true);

  // States
  const [newWatchlistName, setNewWatchlistName] = useState('');
  const [selectedTicker, setSelectedTicker] = useState('');
  const [lowerPrice, setLowerPrice] = useState('');
  const [upperPrice, setUpperPrice] = useState('');
  const [error, setError] = useState('');

  const fetchWatchlists = async () => {
    try {
      const res = await api.get('/watchlists');
      setWatchlists(res.data);
      if (res.data.length > 0) {
        setActiveWatchlist(res.data[0]);
      }
    } catch (err) {
      console.warn("Backend watchlists failed, loading seeder mocks.", err);
      const defaultWatchlist = {
        id: 1, name: 'Core Tech Watch',
        items: [
          { id: 1, stockTicker: 'AAPL', stockName: 'Apple Inc.', currentPrice: 189.30, changePercent: 0.96, targetPriceLower: 180.00, targetPriceUpper: 200.00 },
          { id: 2, stockTicker: 'TSLA', stockName: 'Tesla Inc.', currentPrice: 177.90, changePercent: -2.31, targetPriceLower: 160.00, targetPriceUpper: 195.00 },
          { id: 3, stockTicker: 'NVDA', stockName: 'NVIDIA Corp.', currentPrice: 120.40, changePercent: 2.21, targetPriceLower: 100.00, targetPriceUpper: 135.00 }
        ]
      };
      setWatchlists([defaultWatchlist]);
      setActiveWatchlist(defaultWatchlist);
    }
  };

  useEffect(() => {
    const initData = async () => {
      setLoading(true);
      await fetchWatchlists();
      try {
        const stockRes = await api.get('/stocks');
        setStocks(stockRes.data);
        if (stockRes.data.length > 0) {
          setSelectedTicker(stockRes.data[0].ticker);
        }
        
        const anaRes = await api.get('/analytics/market');
        setAnalytics(anaRes.data);
      } catch (err) {
        setStocks(mockData.stocks);
        if (mockData.stocks.length > 0) {
          setSelectedTicker(mockData.stocks[0].ticker);
        }
        setAnalytics({
          sectorPerformances: [
            { sector: 'Technology', averageChangePercent: 1.34 },
            { sector: 'Healthcare', averageChangePercent: -0.35 },
            { sector: 'Consumer Discretionary', averageChangePercent: -0.66 },
            { sector: 'Financials', averageChangePercent: 0.62 },
            { sector: 'Energy', averageChangePercent: -1.37 },
            { sector: 'Utilities', averageChangePercent: 0.97 }
          ]
        });
      } finally {
        setLoading(false);
      }
    };
    initData();
  }, []);

  const handleCreateWatchlist = async (e) => {
    e.preventDefault();
    if (!newWatchlistName) return;

    try {
      const res = await api.post(`/watchlists?name=${encodeURIComponent(newWatchlistName)}`);
      setWatchlists([...watchlists, res.data]);
      setActiveWatchlist(res.data);
      setNewWatchlistName('');
    } catch (err) {
      console.warn("Backend watchlist creation failed, simulating local seeder additions.");
      const mockWl = {
        id: Date.now(),
        name: newWatchlistName,
        items: []
      };
      setWatchlists([...watchlists, mockWl]);
      setActiveWatchlist(mockWl);
      setNewWatchlistName('');
    }
  };

  const handleAddStock = async (e) => {
    e.preventDefault();
    if (!selectedTicker || !activeWatchlist) return;

    try {
      const res = await api.post(`/watchlists/${activeWatchlist.id}/add?ticker=${selectedTicker}&lowerPrice=${lowerPrice}&upperPrice=${upperPrice}`);
      setActiveWatchlist(res.data);
      setWatchlists(watchlists.map(w => w.id === res.data.id ? res.data : w));
      setLowerPrice('');
      setUpperPrice('');
    } catch (err) {
      console.warn("Backend stock add failed, running local simulator.");
      
      const targetStock = stocks.find(s => s.ticker === selectedTicker);
      const chgVal = targetStock.price - targetStock.prevClose;
      const pct = targetStock.prevClose > 0 ? (chgVal / targetStock.prevClose) * 100 : 0;
      
      const newItem = {
        id: Date.now(),
        stockTicker: selectedTicker,
        stockName: targetStock.name,
        currentPrice: targetStock.price,
        changePercent: pct,
        targetPriceLower: lowerPrice ? parseFloat(lowerPrice) : null,
        targetPriceUpper: upperPrice ? parseFloat(upperPrice) : null
      };

      const updatedItems = [...activeWatchlist.items.filter(i => i.stockTicker !== selectedTicker), newItem];
      const updatedWl = { ...activeWatchlist, items: updatedItems };
      
      setActiveWatchlist(updatedWl);
      setWatchlists(watchlists.map(w => w.id === updatedWl.id ? updatedWl : w));
      setLowerPrice('');
      setUpperPrice('');
    }
  };

  const handleRemoveStock = async (ticker) => {
    try {
      const res = await api.post(`/watchlists/${activeWatchlist.id}/remove?ticker=${ticker}`);
      setActiveWatchlist(res.data);
      setWatchlists(watchlists.map(w => w.id === res.data.id ? res.data : w));
    } catch (err) {
      console.warn("Backend remove failed, running local fallback.");
      const updatedItems = activeWatchlist.items.filter(i => i.stockTicker !== ticker);
      const updatedWl = { ...activeWatchlist, items: updatedItems };
      setActiveWatchlist(updatedWl);
      setWatchlists(watchlists.map(w => w.id === updatedWl.id ? updatedWl : w));
    }
  };

  return (
    <div className="space-y-6 pb-12">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-extrabold tracking-tight">Watchlist & Market</h1>
        <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
          Monitor your favorite listings and review sector performances.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Watchlist Manager Panel */}
        <div className="lg:col-span-2 space-y-6">
          
          {/* Watchlists Selection row */}
          <div className="p-6 rounded-2xl glass-panel">
            <div className="flex flex-col sm:flex-row justify-between gap-4 mb-6">
              <div className="flex gap-2 overflow-x-auto pb-2 shrink-0">
                {watchlists.map(wl => (
                  <button
                    key={wl.id}
                    onClick={() => setActiveWatchlist(wl)}
                    className={`px-4 py-2 rounded-xl text-xs font-bold transition-all whitespace-nowrap ${
                      activeWatchlist?.id === wl.id 
                        ? 'bg-brand-primary text-white shadow-glow-primary' 
                        : 'bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400 hover:bg-slate-200 dark:hover:bg-slate-700'
                    }`}
                  >
                    {wl.name}
                  </button>
                ))}
              </div>
              
              <form onSubmit={handleCreateWatchlist} className="flex gap-2">
                <input
                  type="text"
                  value={newWatchlistName}
                  onChange={(e) => setNewWatchlistName(e.target.value)}
                  className="px-3 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 border-none text-xs focus:ring-1 focus:ring-brand-primary focus:outline-none"
                  placeholder="New Watchlist Name"
                  required
                />
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl bg-slate-200 dark:bg-slate-800 hover:bg-brand-primary hover:text-white transition-colors text-xs font-bold"
                >
                  Create
                </button>
              </form>
            </div>

            {/* Selected Watchlist Assets */}
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-slate-100 dark:border-slate-800/80 text-slate-400 font-bold uppercase tracking-wider">
                    <th className="py-3 px-2">Stock</th>
                    <th className="py-3 px-2 text-right">Current Price</th>
                    <th className="py-3 px-2 text-right">Day Change</th>
                    <th className="py-3 px-2 text-right">Price Alerts</th>
                    <th className="py-3 px-2 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {activeWatchlist?.items?.map(item => {
                    const up = item.changePercent >= 0;
                    return (
                      <tr key={item.id} className="border-b border-slate-100/50 dark:border-slate-800/50 hover:bg-slate-50/50 dark:hover:bg-slate-800/25 transition-colors">
                        <td className="py-4 px-2">
                          <span className="font-extrabold text-sm block">{item.stockTicker}</span>
                          <span className="text-[10px] text-slate-400 block truncate max-w-[120px]">{item.stockName}</span>
                        </td>
                        <td className="py-4 px-2 text-right font-bold">${item.currentPrice?.toFixed(2)}</td>
                        <td className={`py-4 px-2 text-right font-bold ${up ? 'text-emerald-500' : 'text-red-500'}`}>
                          {up ? '+' : ''}{item.changePercent?.toFixed(2)}%
                        </td>
                        <td className="py-4 px-2 text-right">
                          {item.targetPriceLower || item.targetPriceUpper ? (
                            <div className="inline-flex items-center gap-1 text-[10px] bg-amber-500/10 border border-amber-500/20 text-brand-accent px-2 py-0.5 rounded-full font-bold">
                              <FiBell size={10} />
                              <span>
                                {item.targetPriceLower ? `L: $${item.targetPriceLower}` : ''}{' '}
                                {item.targetPriceUpper ? `U: $${item.targetPriceUpper}` : ''}
                              </span>
                            </div>
                          ) : (
                            <span className="text-slate-400 italic">No alert threshold set</span>
                          )}
                        </td>
                        <td className="py-4 px-2 text-right">
                          <button
                            onClick={() => handleRemoveStock(item.stockTicker)}
                            className="p-2 rounded-lg text-slate-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-950/20 transition-all"
                            title="Remove"
                          >
                            <FiTrash2 size={14} />
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                  {(!activeWatchlist?.items || activeWatchlist.items.length === 0) && (
                    <tr>
                      <td colSpan={5} className="py-12 text-center text-slate-400 font-bold">
                        No assets in this watchlist. Select a ticker below to append.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>

          {/* Quick Add Asset Form */}
          {activeWatchlist && (
            <div className="p-6 rounded-2xl glass-panel">
              <h3 className="text-sm font-bold uppercase tracking-wider text-slate-400 mb-4">Append Stock & Set Alerts</h3>
              <form onSubmit={handleAddStock} className="grid grid-cols-1 sm:grid-cols-4 gap-4 items-end">
                <div>
                  <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1.5 tracking-wider">Stock Ticker</label>
                  <select
                    value={selectedTicker}
                    onChange={(e) => setSelectedTicker(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 border-none text-xs font-semibold focus:outline-none"
                  >
                    {stocks.map(s => (
                      <option key={s.ticker} value={s.ticker}>{s.ticker}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1.5 tracking-wider">Lower Alert ($)</label>
                  <input
                    type="number"
                    step="any"
                    value={lowerPrice}
                    onChange={(e) => setLowerPrice(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 border-none text-xs focus:outline-none placeholder-slate-500"
                    placeholder="e.g. 175.00"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1.5 tracking-wider">Upper Alert ($)</label>
                  <input
                    type="number"
                    step="any"
                    value={upperPrice}
                    onChange={(e) => setUpperPrice(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 border-none text-xs focus:outline-none placeholder-slate-500"
                    placeholder="e.g. 195.00"
                  />
                </div>
                <button
                  type="submit"
                  className="w-full py-2 rounded-xl bg-brand-primary text-white text-xs font-bold shadow-glow-primary hover:bg-brand-primary/95 transition-all flex items-center justify-center gap-1.5 h-[36px]"
                >
                  <FiPlusCircle size={15} /> Append Stock
                </button>
              </form>
            </div>
          )}

        </div>

        {/* Sector Heatmap & Analytics Column */}
        <div className="p-6 rounded-2xl glass-panel h-fit">
          <h3 className="text-lg font-bold text-slate-800 dark:text-white mb-1">Sector Heatmap</h3>
          <p className="text-xs text-slate-400 mb-6">Average sector changes over the last 24h</p>

          <div className="space-y-3.5">
            {analytics?.sectorPerformances?.map(sp => {
              const changeVal = sp.averageChangePercent;
              const up = changeVal >= 0;
              return (
                <div 
                  key={sp.sector}
                  className={`p-4 rounded-xl border flex justify-between items-center transition-all ${
                    up 
                      ? 'border-emerald-500/20 bg-emerald-500/5 hover:bg-emerald-500/10' 
                      : 'border-red-500/20 bg-red-500/5 hover:bg-red-500/10'
                  }`}
                >
                  <div>
                    <span className="font-extrabold text-sm block">{sp.sector}</span>
                    <span className="text-[10px] text-slate-400 block mt-0.5 font-semibold">Active listings</span>
                  </div>
                  <span className={`text-sm font-black ${up ? 'text-emerald-500' : 'text-red-500'}`}>
                    {up ? '+' : ''}{changeVal}%
                  </span>
                </div>
              );
            })}
          </div>
        </div>

      </div>
    </div>
  );
};

export default WatchlistAnalytics;
