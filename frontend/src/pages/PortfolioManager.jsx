import React, { useState, useEffect } from 'react';
import api, { mockData } from '../services/api';
import { motion, AnimatePresence } from 'framer-motion';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from 'recharts';
import { 
  FiPlus, FiMinus, FiDollarSign, FiPercent, FiTrendingUp, 
  FiTrendingDown, FiPieChart, FiAlertCircle, FiX 
} from 'react-icons/fi';

const PortfolioManager = () => {
  const [portfolios, setPortfolios] = useState([]);
  const [activePortfolio, setActivePortfolio] = useState(null);
  const [stocks, setStocks] = useState([]);
  const [loading, setLoading] = useState(true);

  // Modal states
  const [modalOpen, setModalOpen] = useState(false);
  const [modalType, setModalType] = useState('BUY'); // BUY, SELL
  const [selectedTicker, setSelectedTicker] = useState('');
  const [quantity, setQuantity] = useState('');
  const [price, setPrice] = useState('');
  const [modalError, setModalError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const colors = ['#2563EB', '#10B981', '#F59E0B', '#8B5CF6', '#EC4899', '#3B82F6', '#06B6D4'];

  const fetchPortfolios = async () => {
    try {
      const res = await api.get('/portfolios');
      setPortfolios(res.data);
      if (res.data.length > 0) {
        // default select first portfolio
        setActivePortfolio(res.data[0]);
      }
    } catch (err) {
      console.warn("Backend portfolios failed, utilizing offline seeder caches.", err);
      // Offline seeder fallback with localStorage support
      const cached = localStorage.getItem('stocksense_portfolios');
      if (cached) {
        const parsed = JSON.parse(cached);
        setPortfolios(parsed);
        setActivePortfolio(parsed[0]);
      } else {
        const defaultPort = {
          id: 1, name: 'Main Growth Fund', totalValue: 12543.80, totalCost: 11420.00,
          totalProfitLoss: 1123.80, totalProfitLossPercentage: 9.84, riskScore: 68,
          items: [
            { id: 1, stockTicker: 'AAPL', stockName: 'Apple Inc.', currentPrice: 189.30, quantity: 25, buyPrice: 175.20, currentValue: 4732.50, profitLoss: 352.50, profitLossPercentage: 8.05 },
            { id: 2, stockTicker: 'MSFT', stockName: 'Microsoft Corp.', currentPrice: 415.60, quantity: 12, buyPrice: 390.10, currentValue: 4987.20, profitLoss: 306.00, profitLossPercentage: 6.54 },
            { id: 3, stockTicker: 'NVDA', stockName: 'NVIDIA Corp.', currentPrice: 120.40, quantity: 40, buyPrice: 105.40, currentValue: 4816.00, profitLoss: 600.00, profitLossPercentage: 14.23 }
          ]
        };
        const defaultList = [defaultPort];
        localStorage.setItem('stocksense_portfolios', JSON.stringify(defaultList));
        setPortfolios(defaultList);
        setActivePortfolio(defaultPort);
      }
    }
  };

  useEffect(() => {
    const initData = async () => {
      setLoading(true);
      await fetchPortfolios();
      try {
        const stockRes = await api.get('/stocks');
        setStocks(stockRes.data);
        if (stockRes.data.length > 0) {
          setSelectedTicker(stockRes.data[0].ticker);
          setPrice(stockRes.data[0].price);
        }
      } catch (err) {
        setStocks(mockData.stocks);
        if (mockData.stocks.length > 0) {
          setSelectedTicker(mockData.stocks[0].ticker);
          setPrice(mockData.stocks[0].price);
        }
      } finally {
        setLoading(false);
      }
    };
    initData();
  }, []);

  // Update transaction price when stock changes
  useEffect(() => {
    if (!selectedTicker) return;
    const match = stocks.find(s => s.ticker === selectedTicker);
    if (match) {
      setPrice(match.price);
    }
  }, [selectedTicker, stocks]);

  const handleOpenModal = (type) => {
    setModalType(type);
    setQuantity('');
    setModalError('');
    setModalOpen(true);
  };

  const handleTransaction = async (e) => {
    e.preventDefault();
    if (!quantity || quantity <= 0) {
      setModalError('Please enter a valid quantity greater than zero');
      return;
    }
    
    setSubmitting(true);
    setModalError('');
    
    try {
      const endpoint = modalType === 'BUY' ? 'buy' : 'sell';
      const res = await api.post(`/portfolios/${activePortfolio.id}/${endpoint}`, {
        ticker: selectedTicker,
        quantity: parseFloat(quantity),
        price: parseFloat(price)
      });
      
      // Update local states
      setActivePortfolio(res.data);
      // update portfolio in portfolios array
      setPortfolios(portfolios.map(p => p.id === res.data.id ? res.data : p));
      setModalOpen(false);
    } catch (err) {
      console.warn("Backend transaction failed, executing local seeder simulation.");
      
      // Local fallback simulation
      const currentQty = activePortfolio.items.find(i => i.stockTicker === selectedTicker)?.quantity || 0;
      const parsedQty = parseFloat(quantity);
      const parsedPrice = parseFloat(price);
      
      if (modalType === 'SELL' && currentQty < parsedQty) {
        setModalError(`Insufficient shares to sell. You hold ${currentQty} shares.`);
        setSubmitting(false);
        return;
      }

      // Simulate local adjustments
      let updatedItems = [...activePortfolio.items];
      const matchIndex = updatedItems.findIndex(i => i.stockTicker === selectedTicker);
      const targetStock = stocks.find(s => s.ticker === selectedTicker);

      if (modalType === 'BUY') {
        if (matchIndex >= 0) {
          const item = updatedItems[matchIndex];
          const newQty = item.quantity + parsedQty;
          const avgCost = ((item.quantity * item.buyPrice) + (parsedQty * parsedPrice)) / newQty;
          updatedItems[matchIndex] = {
            ...item,
            quantity: newQty,
            buyPrice: avgCost,
            currentValue: newQty * targetStock.price,
            profitLoss: (newQty * targetStock.price) - (newQty * avgCost),
            profitLossPercentage: (((newQty * targetStock.price) - (newQty * avgCost)) / (newQty * avgCost)) * 100
          };
        } else {
          updatedItems.push({
            id: Date.now(),
            stockTicker: selectedTicker,
            stockName: targetStock.name,
            currentPrice: targetStock.price,
            quantity: parsedQty,
            buyPrice: parsedPrice,
            currentValue: parsedQty * targetStock.price,
            profitLoss: 0,
            profitLossPercentage: 0
          });
        }
      } else {
        // SELL
        if (matchIndex >= 0) {
          const item = updatedItems[matchIndex];
          const remQty = item.quantity - parsedQty;
          if (remQty <= 0) {
            updatedItems.splice(matchIndex, 1);
          } else {
            updatedItems[matchIndex] = {
              ...item,
              quantity: remQty,
              currentValue: remQty * targetStock.price,
              profitLoss: (remQty * targetStock.price) - (remQty * item.buyPrice),
              profitLossPercentage: (((remQty * targetStock.price) - (remQty * item.buyPrice)) / (remQty * item.buyPrice)) * 100
            };
          }
        }
      }

      // Calculate totals
      let totalVal = 0;
      let totalCost = 0;
      updatedItems.forEach(i => {
        totalVal += i.currentValue;
        totalCost += i.quantity * i.buyPrice;
      });

      const updatedPort = {
        ...activePortfolio,
        items: updatedItems,
        totalValue: totalVal,
        totalCost: totalCost,
        totalProfitLoss: totalVal - totalCost,
        totalProfitLossPercentage: totalCost > 0 ? ((totalVal - totalCost) / totalCost) * 100 : 0
      };

      const updatedList = portfolios.map(p => p.id === updatedPort.id ? updatedPort : p);
      localStorage.setItem('stocksense_portfolios', JSON.stringify(updatedList));

      setActivePortfolio(updatedPort);
      setPortfolios(updatedList);
      setModalOpen(false);
    } finally {
      setSubmitting(false);
    }
  };

  // Setup PieChart dataset
  const allocationData = activePortfolio?.items?.map(item => ({
    name: item.stockTicker,
    value: item.currentValue || (item.quantity * item.currentPrice)
  })) || [];

  return (
    <div className="space-y-6 pb-12">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight">Portfolio Tracker</h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
            Execute trade orders, audit asset cost bases, and review allocation risk scores.
          </p>
        </div>

        {/* Buttons */}
        <div className="flex gap-3">
          <button
            onClick={() => handleOpenModal('BUY')}
            className="px-4 py-2.5 rounded-xl bg-brand-primary text-white text-xs font-bold shadow-glow-primary hover:scale-[1.02] flex items-center gap-1.5 transition-transform"
          >
            <FiPlus size={16} /> Buy Order
          </button>
          <button
            onClick={() => handleOpenModal('SELL')}
            className="px-4 py-2.5 rounded-xl bg-red-500 hover:bg-red-600 text-white text-xs font-bold shadow-md hover:scale-[1.02] flex items-center gap-1.5 transition-transform"
          >
            <FiMinus size={16} /> Sell Order
          </button>
        </div>
      </div>

      {loading ? (
        <div className="h-96 bg-slate-200 dark:bg-slate-800 rounded-3xl animate-pulse"></div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          
          {/* Left Column: Holdings breakdown */}
          <div className="lg:col-span-2 p-6 rounded-2xl glass-panel flex flex-col justify-between min-h-[500px]">
            <div>
              <div className="flex justify-between items-center mb-6">
                <h3 className="text-lg font-bold text-slate-800 dark:text-white">Active Holdings</h3>
                <span className="text-xs font-bold text-slate-400">Risk Score: {activePortfolio?.riskScore || '30'}/100</span>
              </div>

              {/* Holdings Table */}
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr className="border-b border-slate-100 dark:border-slate-800/80 text-slate-400 font-bold uppercase tracking-wider">
                      <th className="py-3 px-2">Asset</th>
                      <th className="py-3 px-2">Holdings</th>
                      <th className="py-3 px-2 text-right">Avg Cost</th>
                      <th className="py-3 px-2 text-right">Current Price</th>
                      <th className="py-3 px-2 text-right">Market Value</th>
                      <th className="py-3 px-2 text-right">Returns</th>
                    </tr>
                  </thead>
                  <tbody>
                    {activePortfolio?.items?.map(item => {
                      const value = item.currentValue || (item.quantity * item.currentPrice);
                      const pnl = item.profitLoss || (value - (item.quantity * item.buyPrice));
                      const pnlPct = item.profitLossPercentage || (pnl / (item.quantity * item.buyPrice)) * 100;
                      const up = pnl >= 0;

                      return (
                        <tr key={item.id} className="border-b border-slate-100/50 dark:border-slate-800/50 hover:bg-slate-50/50 dark:hover:bg-slate-800/20 transition-colors">
                          <td className="py-4 px-2">
                            <span className="font-extrabold text-sm block">{item.stockTicker}</span>
                            <span className="text-[10px] text-slate-400 block truncate max-w-[120px]">{item.stockName}</span>
                          </td>
                          <td className="py-4 px-2 font-bold">{item.quantity}</td>
                          <td className="py-4 px-2 text-right font-semibold">${item.buyPrice.toFixed(2)}</td>
                          <td className="py-4 px-2 text-right font-semibold">${item.currentPrice?.toFixed(2)}</td>
                          <td className="py-4 px-2 text-right font-bold">${value.toFixed(2)}</td>
                          <td className={`py-4 px-2 text-right font-black ${up ? 'text-emerald-500' : 'text-red-500'}`}>
                            <span>{up ? '+' : ''}${pnl.toFixed(2)}</span>
                            <span className="text-[10px] block font-bold">({pnlPct.toFixed(2)}%)</span>
                          </td>
                        </tr>
                      );
                    })}
                    {(!activePortfolio?.items || activePortfolio.items.length === 0) && (
                      <tr>
                        <td colSpan={6} className="py-12 text-center text-slate-400 font-bold">
                          No shares held in this portfolio. Trigger a BUY order to start investing.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
            
            {/* Table summary metrics */}
            <div className="pt-6 border-t border-slate-100 dark:border-slate-800/50 flex justify-between items-center">
              <span className="text-slate-400 text-xs font-bold uppercase tracking-wider">Cumulated Summary</span>
              <span className="font-black text-lg">${activePortfolio?.totalValue?.toLocaleString(undefined, {minimumFractionDigits: 2, maximumFractionDigits: 2})}</span>
            </div>
          </div>

          {/* Right Column: Asset Allocation chart */}
          <div className="p-6 rounded-2xl glass-panel flex flex-col justify-between h-[500px]">
            <div>
              <h3 className="text-lg font-bold text-slate-800 dark:text-white mb-1">Asset Allocation</h3>
              <p className="text-xs text-slate-400 mb-6">Diversification breakdown by asset values</p>
            </div>

            {allocationData.length > 0 ? (
              <div className="h-64 flex justify-center items-center relative">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={allocationData}
                      cx="50%"
                      cy="50%"
                      innerRadius={60}
                      outerRadius={85}
                      paddingAngle={4}
                      dataKey="value"
                    >
                      {allocationData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={colors[index % colors.length]} />
                      ))}
                    </Pie>
                    <Tooltip formatter={(v) => `$${v.toFixed(2)}`} contentStyle={{ backgroundColor: '#1E293B', border: 'none', borderRadius: '12px', color: '#fff', fontSize: '11px' }} />
                  </PieChart>
                </ResponsiveContainer>
                <div className="absolute flex flex-col items-center">
                  <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Total Value</span>
                  <span className="text-lg font-black mt-0.5">${Math.round(activePortfolio?.totalValue)}</span>
                </div>
              </div>
            ) : (
              <div className="h-64 flex items-center justify-center text-slate-400 text-xs font-semibold border border-dashed border-slate-200 dark:border-slate-800 rounded-2xl">
                No active assets to display.
              </div>
            )}

            <div className="space-y-2 mt-6 overflow-y-auto max-h-36">
              {allocationData.map((item, idx) => {
                const percent = activePortfolio.totalValue > 0 ? (item.value / activePortfolio.totalValue) * 100 : 0;
                return (
                  <div key={item.name} className="flex justify-between items-center text-xs font-semibold">
                    <div className="flex items-center gap-2">
                      <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: colors[idx % colors.length] }} />
                      <span>{item.name}</span>
                    </div>
                    <span className="text-slate-400">{percent.toFixed(1)}%</span>
                  </div>
                );
              })}
            </div>
          </div>

        </div>
      )}

      {/* Transaction Modal */}
      <AnimatePresence>
        {modalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm">
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 15 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 15 }}
              className="bg-white dark:bg-brand-cardDark rounded-3xl border border-slate-200 dark:border-slate-800 w-full max-w-md p-6 shadow-2xl relative"
            >
              <button 
                onClick={() => setModalOpen(false)}
                className="absolute top-4 right-4 p-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-400 hover:text-slate-800 dark:hover:text-white"
              >
                <FiX size={18} />
              </button>

              <h3 className="text-xl font-bold mb-4">
                Execute {modalType} Order
              </h3>

              {modalError && (
                <div className="mb-4 p-3.5 rounded-xl bg-brand-danger/10 border border-brand-danger/30 text-brand-danger text-xs flex items-center gap-2">
                  <FiAlertCircle size={16} />
                  <span>{modalError}</span>
                </div>
              )}

              <form onSubmit={handleTransaction} className="space-y-4">
                <div>
                  <label className="block text-xs font-bold text-slate-400 mb-1.5 uppercase tracking-wider">Select Stock</label>
                  <select
                    value={selectedTicker}
                    onChange={(e) => setSelectedTicker(e.target.value)}
                    className="w-full px-4 py-2.5 rounded-xl bg-slate-100 dark:bg-slate-800 border-none text-sm font-semibold focus:ring-1 focus:ring-brand-primary focus:outline-none"
                  >
                    {stocks.map(s => (
                      <option key={s.ticker} value={s.ticker}>{s.ticker} - {s.name}</option>
                    ))}
                  </select>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-slate-400 mb-1.5 uppercase tracking-wider">Quantity</label>
                    <input
                      type="number"
                      step="any"
                      min="0"
                      value={quantity}
                      onChange={(e) => setQuantity(e.target.value)}
                      className="w-full px-4 py-2.5 rounded-xl bg-slate-100 dark:bg-slate-800 border-none text-sm font-semibold focus:ring-1 focus:ring-brand-primary focus:outline-none"
                      placeholder="e.g. 10"
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-400 mb-1.5 uppercase tracking-wider">Price per share</label>
                    <input
                      type="number"
                      step="any"
                      value={price}
                      onChange={(e) => setPrice(e.target.value)}
                      className="w-full px-4 py-2.5 rounded-xl bg-slate-100 dark:bg-slate-800 border-none text-sm font-semibold focus:ring-1 focus:ring-brand-primary focus:outline-none"
                      placeholder="Price"
                      required
                      disabled
                    />
                  </div>
                </div>

                <div className="bg-slate-50 dark:bg-slate-900/50 p-4 rounded-xl text-xs space-y-2">
                  <div className="flex justify-between font-semibold">
                    <span className="text-slate-400">Total Capital Cost:</span>
                    <span>${quantity ? (parseFloat(quantity) * parseFloat(price)).toFixed(2) : '0.00'}</span>
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={submitting}
                  className={`w-full py-3.5 rounded-xl font-bold text-sm text-white transition-all hover:scale-[1.01] ${
                    modalType === 'BUY' 
                      ? 'bg-brand-primary shadow-glow-primary' 
                      : 'bg-red-500 shadow-md'
                  }`}
                >
                  {submitting ? 'Executing Order...' : `Confirm ${modalType} Order`}
                </button>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default PortfolioManager;
