import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api, { mockData } from '../services/api';
import { motion } from 'framer-motion';
import { 
  AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer, BarChart, Bar 
} from 'recharts';
import { 
  FiTrendingUp, FiTrendingDown, FiDollarSign, FiPercent, FiCpu, 
  FiArrowRight, FiActivity, FiLayers, FiList 
} from 'react-icons/fi';

const DashboardHome = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  
  // States
  const [portfolio, setPortfolio] = useState(null);
  const [analytics, setAnalytics] = useState(null);
  const [news, setNews] = useState([]);
  const [chartData, setChartData] = useState([]);

  useEffect(() => {
    const fetchDashboardData = async () => {
      setLoading(true);
      try {
        // Fetch portfolio
        let portData = null;
        try {
          const portRes = await api.get('/portfolios');
          if (portRes.data && portRes.data.length > 0) {
            portData = portRes.data[0];
          } else {
            // Create portfolio if empty
            const createRes = await api.post('/portfolios?name=Growth%20Fund&description=Main%20Growth%20Investments');
            portData = createRes.data;
          }
        } catch (e) {
          // Offline fallback
          portData = {
            id: 1, name: 'Growth Fund', totalValue: 12543.80, totalCost: 11420.00,
            totalProfitLoss: 1123.80, totalProfitLossPercentage: 9.84, riskScore: 68,
            items: [
              { stockTicker: 'AAPL', quantity: 15, buyPrice: 180.20, currentPrice: 189.30 },
              { stockTicker: 'MSFT', quantity: 10, buyPrice: 400.10, currentPrice: 415.60 },
              { stockTicker: 'NVDA', quantity: 30, buyPrice: 110.50, currentPrice: 120.40 }
            ]
          };
        }
        setPortfolio(portData);

        // Fetch analytics
        let analyticsData = null;
        try {
          const anaRes = await api.get('/analytics/market');
          analyticsData = anaRes.data;
        } catch (e) {
          // Offline fallback
          analyticsData = {
            topGainers: mockData.stocks.slice(0, 3),
            topLosers: mockData.stocks.slice(3, 6),
            marketSentiment: 'BULLISH',
            marketVolatility: 'MEDIUM',
            predictionAccuracy: 89.4
          };
        }
        setAnalytics(analyticsData);

        // Fetch news
        let newsData = [];
        try {
          const newsRes = await api.get('/news');
          newsData = newsRes.data.slice(0, 3);
        } catch (e) {
          newsData = mockData.news.slice(0, 3);
        }
        setNews(newsData);

        // Setup Equity mock chart values
        const chartPoints = [
          { name: 'Mon', equity: portData.totalValue * 0.94 },
          { name: 'Tue', equity: portData.totalValue * 0.96 },
          { name: 'Wed', equity: portData.totalValue * 0.95 },
          { name: 'Thu', equity: portData.totalValue * 0.98 },
          { name: 'Fri', equity: portData.totalValue * 0.97 },
          { name: 'Sat', equity: portData.totalValue * 0.99 },
          { name: 'Sun', equity: portData.totalValue }
        ];
        setChartData(chartPoints);

      } catch (err) {
        console.error("Error loading dashboard data", err);
      } finally {
        setLoading(false);
      }
    };

    fetchDashboardData();
  }, []);

  if (loading) {
    return (
      <div className="space-y-6">
        {/* Skeleton header */}
        <div className="h-10 bg-slate-200 dark:bg-slate-800 rounded-xl w-64 animate-pulse"></div>
        {/* Skeleton cards grid */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          {[1, 2, 3, 4].map(i => (
            <div key={i} className="h-28 bg-slate-200 dark:bg-slate-800 rounded-2xl animate-pulse"></div>
          ))}
        </div>
        {/* Skeleton charts */}
        <div className="h-96 bg-slate-200 dark:bg-slate-800 rounded-3xl animate-pulse"></div>
      </div>
    );
  }

  // Calculate change details
  const pnl = portfolio?.totalProfitLoss || 0;
  const pnlPercent = portfolio?.totalProfitLossPercentage || 0;
  const isGain = pnl >= 0;

  return (
    <div className="space-y-6 pb-12">
      {/* Welcome Banner */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight">
            Dashboard
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
            Welcome back, {user?.firstName || 'User'}. Here is your market overview.
          </p>
        </div>
        <button 
          onClick={() => navigate('/dashboard/explorer')}
          className="px-5 py-2.5 rounded-xl bg-brand-primary text-white font-bold text-sm shadow-glow-primary hover:shadow-glow-primary transition-all hover:scale-[1.02]"
        >
          Explore Stocks
        </button>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        
        {/* Net Asset Value */}
        <div className="p-6 rounded-2xl glass-panel glass-panel-hover flex flex-col justify-between relative overflow-hidden">
          <div className="absolute top-0 right-0 w-24 h-24 bg-brand-primary/5 rounded-full blur-xl pointer-events-none" />
          <div className="flex justify-between items-center mb-3">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-400">Net Portfolio Value</span>
            <div className="p-2 rounded-lg bg-brand-primary/10 text-brand-primary">
              <FiDollarSign size={16} />
            </div>
          </div>
          <div>
            <h3 className="text-2xl font-bold tracking-tight">${portfolio?.totalValue?.toLocaleString(undefined, {minimumFractionDigits: 2, maximumFractionDigits: 2})}</h3>
            <p className="text-xs text-slate-400 mt-1">Cost base: ${portfolio?.totalCost?.toLocaleString()}</p>
          </div>
        </div>

        {/* Total Return */}
        <div className="p-6 rounded-2xl glass-panel glass-panel-hover flex flex-col justify-between relative overflow-hidden">
          <div className={`absolute top-0 right-0 w-24 h-24 rounded-full blur-xl pointer-events-none ${isGain ? 'bg-emerald-500/5' : 'bg-red-500/5'}`} />
          <div className="flex justify-between items-center mb-3">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-400">Total Return</span>
            <div className={`p-2 rounded-lg ${isGain ? 'bg-emerald-500/10 text-emerald-500' : 'bg-red-500/10 text-red-500'}`}>
              {isGain ? <FiTrendingUp size={16} /> : <FiTrendingDown size={16} />}
            </div>
          </div>
          <div>
            <h3 className={`text-2xl font-bold tracking-tight ${isGain ? 'text-emerald-500' : 'text-red-500'}`}>
              {isGain ? '+' : ''}${pnl?.toLocaleString(undefined, {minimumFractionDigits: 2, maximumFractionDigits: 2})}
            </h3>
            <p className={`text-xs font-bold mt-1 flex items-center gap-1 ${isGain ? 'text-emerald-500' : 'text-red-500'}`}>
              <FiPercent size={12} /> {pnlPercent}%
            </p>
          </div>
        </div>

        {/* Market Sentiment */}
        <div className="p-6 rounded-2xl glass-panel glass-panel-hover flex flex-col justify-between relative overflow-hidden">
          <div className="absolute top-0 right-0 w-24 h-24 bg-brand-accent/5 rounded-full blur-xl pointer-events-none" />
          <div className="flex justify-between items-center mb-3">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-400">AI Market Sentiment</span>
            <div className="p-2 rounded-lg bg-brand-accent/10 text-brand-accent">
              <FiActivity size={16} />
            </div>
          </div>
          <div>
            <h3 className="text-2xl font-bold tracking-tight text-brand-accent">{analytics?.marketSentiment || 'BULLISH'}</h3>
            <p className="text-xs text-slate-400 mt-1">Volatility: {analytics?.marketVolatility || 'MEDIUM'}</p>
          </div>
        </div>

        {/* Predict Gauge */}
        <div className="p-6 rounded-2xl glass-panel glass-panel-hover flex flex-col justify-between relative overflow-hidden">
          <div className="absolute top-0 right-0 w-24 h-24 bg-brand-secondary/5 rounded-full blur-xl pointer-events-none" />
          <div className="flex justify-between items-center mb-3">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-400">Prediction Accuracy</span>
            <div className="p-2 rounded-lg bg-brand-secondary/10 text-brand-secondary">
              <FiCpu size={16} />
            </div>
          </div>
          <div>
            <h3 className="text-2xl font-bold tracking-tight text-brand-secondary">{analytics?.predictionAccuracy || '89.4'}%</h3>
            <p className="text-xs text-slate-400 mt-1">Evaluation confidence baseline</p>
          </div>
        </div>

      </div>

      {/* Main Charts & Outlook Section */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Equity Growth Line Chart */}
        <div className="lg:col-span-2 p-6 rounded-2xl glass-panel flex flex-col">
          <div className="flex justify-between items-center mb-6">
            <div>
              <h3 className="text-lg font-bold text-slate-800 dark:text-white">Equity Performance Curve</h3>
              <p className="text-xs text-slate-400">Visualizing 7-day historical net growth pattern</p>
            </div>
            <span className="text-xs font-bold px-3 py-1 bg-brand-primary/10 text-brand-primary rounded-full">
              Live updates
            </span>
          </div>

          <div className="flex-1 min-h-[300px]">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={chartData}>
                <defs>
                  <linearGradient id="colorEquity" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#2563EB" stopOpacity={0.25}/>
                    <stop offset="95%" stopColor="#2563EB" stopOpacity={0.0}/>
                  </linearGradient>
                </defs>
                <XAxis dataKey="name" stroke="#64748B" fontSize={11} tickLine={false} axisLine={false} />
                <YAxis domain={['auto', 'auto']} stroke="#64748B" fontSize={11} tickLine={false} axisLine={false} tickFormatter={v => `$${v.toFixed(0)}`} />
                <Tooltip formatter={(value) => [`$${value.toFixed(2)}`, 'Portfolio Value']} contentStyle={{ backgroundColor: '#1E293B', border: 'none', borderRadius: '12px', color: '#fff', fontSize: '12px' }} />
                <Area type="monotone" dataKey="equity" stroke="#2563EB" strokeWidth={2} fillOpacity={1} fill="url(#colorEquity)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Watchlist & High Volatility Tickers */}
        <div className="p-6 rounded-2xl glass-panel flex flex-col">
          <h3 className="text-lg font-bold text-slate-800 dark:text-white mb-1">Top Market Movers</h3>
          <p className="text-xs text-slate-400 mb-6">Tickers with maximum daily volatility</p>

          <div className="space-y-4 flex-1">
            {/* Gainers */}
            <div>
              <h4 className="text-xs font-bold text-emerald-500 uppercase tracking-wider mb-2">Top Gainers</h4>
              <div className="space-y-2">
                {analytics?.topGainers?.map(stock => (
                  <div key={stock.ticker} className="flex justify-between items-center p-2 rounded-xl hover:bg-slate-100/50 dark:hover:bg-slate-800/40 transition-colors">
                    <div>
                      <span className="font-bold text-sm block">{stock.ticker}</span>
                      <span className="text-[10px] text-slate-400 block truncate max-w-[120px]">{stock.name}</span>
                    </div>
                    <div className="text-right">
                      <span className="font-semibold text-sm block">${stock.price.toFixed(2)}</span>
                      <span className="text-xs text-emerald-500 font-bold">+{stock.changePercent}%</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Losers */}
            <div>
              <h4 className="text-xs font-bold text-red-500 uppercase tracking-wider mb-2">Top Losers</h4>
              <div className="space-y-2">
                {analytics?.topLosers?.map(stock => (
                  <div key={stock.ticker} className="flex justify-between items-center p-2 rounded-xl hover:bg-slate-100/50 dark:hover:bg-slate-800/40 transition-colors">
                    <div>
                      <span className="font-bold text-sm block">{stock.ticker}</span>
                      <span className="text-[10px] text-slate-400 block truncate max-w-[120px]">{stock.name}</span>
                    </div>
                    <div className="text-right">
                      <span className="font-semibold text-sm block">${stock.price.toFixed(2)}</span>
                      <span className="text-xs text-red-500 font-bold">{stock.changePercent}%</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

      </div>

      {/* Financial News sentiment cards */}
      <div className="p-6 rounded-2xl glass-panel">
        <div className="flex justify-between items-center mb-6">
          <div>
            <h3 className="text-lg font-bold text-slate-800 dark:text-white">AI News Feed Sentiment</h3>
            <p className="text-xs text-slate-400">Scanned market reports and headlines</p>
          </div>
          <button 
            onClick={() => navigate('/dashboard/news')}
            className="flex items-center gap-1.5 text-xs text-brand-primary font-bold hover:underline"
          >
            All news <FiArrowRight />
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {news.map(n => (
            <div key={n.id} className="p-4 rounded-xl border border-slate-100 dark:border-slate-800 flex flex-col justify-between h-44 hover:shadow-md transition-shadow">
              <div>
                <div className="flex justify-between items-center mb-2.5">
                  <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">{n.source}</span>
                  <span className={`text-[9px] font-bold px-2 py-0.5 rounded-full ${
                    n.sentiment === 'POSITIVE' ? 'bg-emerald-500/10 text-emerald-500' : (n.sentiment === 'NEGATIVE' ? 'bg-red-500/10 text-red-500' : 'bg-slate-500/10 text-slate-400')
                  }`}>
                    {n.sentiment}
                  </span>
                </div>
                <h4 className="text-sm font-bold text-slate-800 dark:text-slate-100 line-clamp-2 leading-snug">
                  {n.title}
                </h4>
                <p className="text-xs text-slate-400 mt-2 line-clamp-2 leading-relaxed">
                  {n.summary}
                </p>
              </div>
              <span className="text-[9px] text-slate-500 font-semibold uppercase self-start mt-2">
                {new Date(n.publishDate).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default DashboardHome;
