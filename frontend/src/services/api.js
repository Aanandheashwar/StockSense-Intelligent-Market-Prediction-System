import axios from 'axios';

const API_BASE_URL = 'http://localhost:8080/api/v1';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Interceptor to inject JWT token
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers['Authorization'] = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Fallback Mock Data Generator for offline client-side support
export const mockData = {
  stocks: [
    { ticker: 'AAPL', name: 'Apple Inc.', sector: 'Technology', price: 189.30, prevClose: 187.50, openPrice: 188.00, highPrice: 190.58, lowPrice: 187.20, volume: 52000000, marketCap: 2950000000000, peRatio: 28.4, dividendYield: 0.51, beta: 1.1, changeValue: 1.80, changePercent: 0.96 },
    { ticker: 'MSFT', name: 'Microsoft Corporation', sector: 'Technology', price: 415.60, prevClose: 412.20, openPrice: 413.00, highPrice: 418.40, lowPrice: 411.50, volume: 24000000, marketCap: 3100000000000, peRatio: 35.2, dividendYield: 0.72, beta: 0.9, changeValue: 3.40, changePercent: 0.82 },
    { ticker: 'NVDA', name: 'NVIDIA Corporation', sector: 'Technology', price: 120.40, prevClose: 117.80, openPrice: 118.00, highPrice: 123.10, lowPrice: 116.50, volume: 180000000, marketCap: 2960000000000, peRatio: 68.5, dividendYield: 0.03, beta: 1.85, changeValue: 2.60, changePercent: 2.21 },
    { ticker: 'TSLA', name: 'Tesla Inc.', sector: 'Consumer Discretionary', price: 177.90, prevClose: 182.10, openPrice: 181.50, highPrice: 183.40, lowPrice: 175.20, volume: 88000000, marketCap: 560000000000, peRatio: 45.1, dividendYield: 0.00, beta: 1.55, changeValue: -4.20, changePercent: -2.31 },
    { ticker: 'AMZN', name: 'Amazon.com Inc.', sector: 'Consumer Discretionary', price: 185.20, prevClose: 183.40, openPrice: 184.10, highPrice: 187.12, lowPrice: 182.80, volume: 38000000, marketCap: 1920000000000, peRatio: 41.3, dividendYield: 0.00, beta: 1.15, changeValue: 1.80, changePercent: 0.98 },
    { ticker: 'GOOGL', name: 'Alphabet Inc.', sector: 'Technology', price: 173.50, prevClose: 174.10, openPrice: 174.50, highPrice: 176.30, lowPrice: 172.10, volume: 29000000, marketCap: 2150000000000, peRatio: 26.2, dividendYield: 0.46, beta: 1.05, changeValue: -0.60, changePercent: -0.34 },
    { ticker: 'JPM', name: 'JPMorgan Chase & Co.', sector: 'Financials', price: 195.40, prevClose: 194.20, openPrice: 194.50, highPrice: 196.80, lowPrice: 193.10, volume: 11000000, marketCap: 560000000000, peRatio: 12.1, dividendYield: 2.35, beta: 1.12, changeValue: 1.20, changePercent: 0.62 },
    { ticker: 'PFE', name: 'Pfizer Inc.', sector: 'Healthcare', price: 28.30, prevClose: 28.50, openPrice: 28.60, highPrice: 28.98, lowPrice: 28.10, volume: 32000000, marketCap: 160000000000, peRatio: 15.4, dividendYield: 5.94, beta: 0.62, changeValue: -0.20, changePercent: -0.70 },
    { ticker: 'XOM', name: 'Exxon Mobil Corp.', sector: 'Energy', price: 115.20, prevClose: 116.80, openPrice: 116.50, highPrice: 117.20, lowPrice: 114.60, volume: 16000000, marketCap: 510000000000, peRatio: 13.4, dividendYield: 3.30, beta: 0.95, changeValue: -1.60, changePercent: -1.37 },
    { ticker: 'NEE', name: 'NextEra Energy Inc.', sector: 'Utilities', price: 72.80, prevClose: 72.10, openPrice: 72.00, highPrice: 73.50, lowPrice: 71.80, volume: 9500000, marketCap: 150000000000, peRatio: 18.2, dividendYield: 2.83, beta: 0.45, changeValue: 0.70, changePercent: 0.97 }
  ],
  history: (ticker, price) => {
    const data = [];
    const base = price || 150;
    const today = new Date();
    for (let i = 40; i >= 0; i--) {
      const d = new Date(today);
      d.setDate(today.getDate() - i);
      const rand = Math.sin(i * 0.1) * 5 + (Math.random() - 0.5) * 3;
      const close = base + rand;
      data.push({
        date: d.toISOString().split('T')[0],
        open: close + (Math.random() - 0.5) * 2,
        high: close + Math.random() * 3,
        low: close - Math.random() * 3,
        close: close,
        volume: Math.floor(Math.random() * 5000000) + 1000000,
        sma20: close * 0.98 + (Math.sin(i * 0.05) * 2),
        rsi: Math.floor(40 + Math.sin(i * 0.2) * 20 + Math.random() * 5),
        macd: Math.sin(i * 0.15) * 2,
        macdSignal: Math.sin(i * 0.15 - 0.2) * 1.8,
        bbandsUpper: close * 1.05,
        bbandsLower: close * 0.95,
      });
    }
    return data;
  },
  predictions: (ticker, price) => [
    { id: 1, ticker, predictionDate: new Date(Date.now() + 86400000).toISOString().split('T')[0], predictedPrice: price * 1.025, forecastHorizon: 1, confidenceScore: 88.5, recommendation: 'BUY', riskLevel: 'MEDIUM', trendAnalysis: `AI detects strong short-term indicators for ${ticker}. EMA breakout predicts positive momentum.` },
    { id: 2, ticker, predictionDate: new Date(Date.now() + 86400000 * 7).toISOString().split('T')[0], predictedPrice: price * 1.062, forecastHorizon: 7, confidenceScore: 82.3, recommendation: 'BUY', riskLevel: 'MEDIUM', trendAnalysis: `Weekly forecast patterns point to continued growth for ${ticker} backed by sector trends.` },
    { id: 3, ticker, predictionDate: new Date(Date.now() + 86400000 * 30).toISOString().split('T')[0], predictedPrice: price * 1.124, forecastHorizon: 30, confidenceScore: 74.8, recommendation: 'BUY', riskLevel: 'HIGH', trendAnalysis: `Long term monthly outlook remains positive, though volatility spikes are expected.` }
  ],
  news: [
    { id: 1, title: 'AI Supercycles Spur Huge Tech Stock Rally', summary: 'Technological investments in artificial intelligence and automation are continuing to propel enterprise capital budgets, establishing solid demand floors for leading microchip designers and cloud providers.', source: 'Bloomberg Terminal', url: '#', publishDate: new Date().toISOString(), sentiment: 'POSITIVE', relatedTickers: 'AAPL,MSFT,NVDA' },
    { id: 2, title: 'Central Banks Project Moderate Rate Shifts as Inflation Eases', summary: 'Monetary policy committees signal readiness to calibrate interest benchmarks in response to stabilized core cost gauges, providing confidence to asset managers.', source: 'Financial Times', url: '#', publishDate: new Date(Date.now() - 3600000).toISOString(), sentiment: 'POSITIVE', relatedTickers: 'JPM,GS,BAC' },
    { id: 3, title: 'Chip Allocation Challenges Slow Cloud Infrastructure Expansion', summary: 'Demand for advanced computational hardware remains constrained by packaging capacities at major foundries, forcing hyperscalers to lease pre-existing infrastructure.', source: 'Reuters Financial', url: '#', publishDate: new Date(Date.now() - 7200000).toISOString(), sentiment: 'NEGATIVE', relatedTickers: 'AAPL,MSFT,NVDA' },
    { id: 4, title: 'SaaS Valuation Metrics Readjust After Cloud Margin Expansions', summary: 'Enterprise SaaS valuations see upward revisions as major platforms report gross margin expansions, driven by optimization of artificial intelligence operational models.', source: 'Bloomberg Terminal', url: '#', publishDate: new Date(Date.now() - 10800000).toISOString(), sentiment: 'POSITIVE', relatedTickers: 'MSFT,AAPL,GOOGL' },
    { id: 5, title: 'Consumer Credit Resilience Supports Retail Holding Stocks', summary: 'Latest consumer credit indicators display stable repayment ratios, easing prior concerns over rising leverage bounds in general retail portfolios.', source: 'Wall Street Journal', url: '#', publishDate: new Date(Date.now() - 12600000).toISOString(), sentiment: 'POSITIVE', relatedTickers: 'JPM,AMZN,TSLA' },
    { id: 6, title: 'Decarbonization Budgets Drive Massive Green Utility Capital Inflows', summary: 'State infrastructure credits trigger multi-billion dollar capital expansions in clean electric grids, lifting renewable asset valuations to historical peaks.', source: 'Reuters Financial', url: '#', publishDate: new Date(Date.now() - 13800000).toISOString(), sentiment: 'POSITIVE', relatedTickers: 'NEE,XOM' },
    { id: 7, title: 'Regional Commercial Banks Report Resilient Loan Metrics for Q2', summary: 'Lending portfolios continue to show positive asset quality metrics despite prior concerns of elevated default frequencies in commercial real estate classes.', source: 'Financial Times', url: '#', publishDate: new Date(Date.now() - 14400000).toISOString(), sentiment: 'NEUTRAL', relatedTickers: 'JPM,GS,BAC' },
    { id: 8, title: 'Quantum Computing Frameworks Exit Lab Validation Phase', summary: 'Research departments at prominent tech entities report successful validation of quantum-assisted cryptographic modules, indicating closer commercial application phases.', source: 'TechCrunch', url: '#', publishDate: new Date(Date.now() - 21600000).toISOString(), sentiment: 'POSITIVE', relatedTickers: 'GOOGL,MSFT' },
    { id: 9, title: 'Breakthrough Gene-Editing Regulatory Clearances Spark Biotech Rally', summary: 'Healthcare authorities approve experimental therapeutic methods utilizing cellular editing frameworks, establishing new precedents for orphan conditions.', source: 'BioWorld Report', url: '#', publishDate: new Date(Date.now() - 28800000).toISOString(), sentiment: 'POSITIVE', relatedTickers: 'PFE,MRNA,JNJ' }
  ]
};

export default api;
