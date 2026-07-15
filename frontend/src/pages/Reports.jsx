import React, { useState, useEffect } from 'react';
import api, { mockData } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { FiFileText, FiDownload, FiPrinter, FiAlertCircle, FiCpu, FiTrendingUp } from 'react-icons/fi';

const Reports = () => {
  const { user } = useAuth();
  const [portfolios, setPortfolios] = useState([]);
  const [stocks, setStocks] = useState([]);
  
  // Controls
  const [reportType, setReportType] = useState('PORTFOLIO'); // PORTFOLIO, PREDICTION
  const [selectedPortId, setSelectedPortId] = useState('');
  const [selectedTicker, setSelectedTicker] = useState('');
  const [report, setReport] = useState(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const initData = async () => {
      try {
        const portRes = await api.get('/portfolios');
        setPortfolios(portRes.data);
        if (portRes.data.length > 0) {
          setSelectedPortId(portRes.data[0].id);
        }

        const stockRes = await api.get('/stocks');
        setStocks(stockRes.data);
        if (stockRes.data.length > 0) {
          setSelectedTicker(stockRes.data[0].ticker);
        }
      } catch (err) {
        console.warn("Backend unavailable, reading seeder data.", err);
        // Load portfolios from localStorage or use fallback seeder
        const cached = localStorage.getItem('stocksense_portfolios');
        let resolvedPortfolios;
        if (cached) {
          resolvedPortfolios = JSON.parse(cached);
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
          resolvedPortfolios = [defaultPort];
          localStorage.setItem('stocksense_portfolios', JSON.stringify(resolvedPortfolios));
        }

        setPortfolios(resolvedPortfolios);
        if (resolvedPortfolios.length > 0) {
          setSelectedPortId(resolvedPortfolios[0].id);
        }

        setStocks(mockData.stocks);
        setSelectedTicker(mockData.stocks[0].ticker);
      }
    };
    initData();
  }, []);

  const handleGenerateReport = async (e) => {
    e.preventDefault();
    setLoading(true);
    setReport(null);

    try {
      let res;
      if (reportType === 'PORTFOLIO') {
        res = await api.get(`/reports/portfolio/${selectedPortId}`);
      } else {
        res = await api.get(`/reports/prediction/${selectedTicker}`);
      }
      setReport(res.data);
    } catch (err) {
      console.warn("Backend report failed, simulating generated report.");
      
      // Simulation offline
      setTimeout(() => {
        if (reportType === 'PORTFOLIO') {
          const matchPort = portfolios.find(p => p.id === parseInt(selectedPortId)) || portfolios[0];
          const fullName = user ? `${user.firstName || ''} ${user.lastName || ''}`.trim() : 'User';
          setReport({
            title: 'Portfolio Performance Executive Report',
            type: 'PORTFOLIO',
            userName: fullName,
            generatedAt: new Date().toISOString(),
            portfolioDetails: {
              name: matchPort.name,
              totalValue: matchPort.totalValue || 0,
              totalCost: matchPort.totalCost || 0,
              totalProfitLoss: matchPort.totalProfitLoss || 0,
              totalProfitLossPercentage: matchPort.totalProfitLossPercentage || 0,
              riskScore: matchPort.riskScore || 30,
              items: matchPort.items || []
            },
            summaryText: `Executive Wealth Management Summary for ${fullName}.\nYour portfolio '${matchPort.name}' holds a net value of $${(matchPort.totalValue || 0).toLocaleString(undefined, {minimumFractionDigits: 2, maximumFractionDigits: 2})} as of ${new Date().toLocaleDateString()}. The portfolio shows net positive growth of $${(matchPort.totalProfitLoss || 0).toLocaleString(undefined, {minimumFractionDigits: 2, maximumFractionDigits: 2})} (${(matchPort.totalProfitLossPercentage || 0).toFixed(2)}%). Based on asset allocation, the total risk profile is classified as ${matchPort.riskScore || 30}/100.`
          });
        } else {
          const targetStock = stocks.find(s => s.ticker === selectedTicker) || mockData.stocks[0];
          setReport({
            title: 'StockSense AI Market Prediction Report',
            type: 'PREDICTION',
            userName: 'System Algorithm',
            generatedAt: new Date().toISOString(),
            predictionDetails: [
              { ticker: selectedTicker, predictionDate: new Date(Date.now() + 86400000).toISOString().split('T')[0], predictedPrice: targetStock.price * 1.025, forecastHorizon: 1, confidenceScore: 88.5, recommendation: 'BUY', riskLevel: 'MEDIUM' },
              { ticker: selectedTicker, predictionDate: new Date(Date.now() + 86400000 * 7).toISOString().split('T')[0], predictedPrice: targetStock.price * 1.062, forecastHorizon: 7, confidenceScore: 82.3, recommendation: 'BUY', riskLevel: 'MEDIUM' },
              { ticker: selectedTicker, predictionDate: new Date(Date.now() + 86400000 * 30).toISOString().split('T')[0], predictedPrice: targetStock.price * 1.124, forecastHorizon: 30, confidenceScore: 74.8, recommendation: 'BUY', riskLevel: 'HIGH' }
            ],
            summaryText: `AI Forecast Analysis for ${targetStock.name} (${targetStock.ticker}) generated on ${new Date().toLocaleDateString()}.\nCurrent Price: $${targetStock.price.toFixed(2)}. 1-Day Forecast: $${(targetStock.price * 1.025).toFixed(2)} (Confidence: 88.5%, Rec: BUY). 7-Day Forecast: $${(targetStock.price * 1.062).toFixed(2)} (Confidence: 82.3%, Rec: BUY). 30-Day Forecast: $${(targetStock.price * 1.124).toFixed(2)} (Confidence: 74.8%, Rec: BUY).`
          });
        }
        setLoading(false);
      }, 1000);
    } finally {
      if (!loading) setLoading(false);
    }
  };

  const handlePrint = () => {
    window.print();
  };

  const handleExportCSV = () => {
    if (!report) return;

    let csvContent = "data:text/csv;charset=utf-8,";
    
    if (report.type === 'PORTFOLIO') {
      csvContent += "Stock,Quantity,Buy Price,Current Value,Profit/Loss\n";
      report.portfolioDetails.items.forEach(item => {
        csvContent += `${item.stockTicker},${item.quantity},${item.buyPrice},${item.currentValue || item.quantity * item.buyPrice},${item.profitLoss}\n`;
      });
    } else {
      csvContent += "Horizon,Date,Predicted Price,Confidence,Recommendation\n";
      report.predictionDetails.forEach(item => {
        csvContent += `${item.forecastHorizon}D,${item.predictionDate},${item.predictedPrice},${item.confidenceScore},${item.recommendation}\n`;
      });
    }

    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `${report.type.toLowerCase()}_report.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="space-y-6 pb-12">
      {/* Header */}
      <div className="no-print">
        <h1 className="text-3xl font-extrabold tracking-tight">Audit Reports</h1>
        <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
          Generate printable performance analytics and model prediction briefs.
        </p>
      </div>

      {/* Control Pane */}
      <div className="p-6 rounded-2xl glass-panel no-print">
        <form onSubmit={handleGenerateReport} className="flex flex-col sm:flex-row gap-4 items-end justify-between">
          <div className="flex flex-wrap gap-4 items-center flex-1">
            
            {/* Report Type */}
            <div>
              <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1.5 tracking-wider">Report Type</label>
              <select
                value={reportType}
                onChange={(e) => setReportType(e.target.value)}
                className="px-3 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 border-none text-xs font-semibold focus:outline-none"
              >
                <option value="PORTFOLIO">Portfolio Summary</option>
                <option value="PREDICTION">AI Prediction Forecast</option>
              </select>
            </div>

            {/* Portfolio Dropdown */}
            {reportType === 'PORTFOLIO' ? (
              <div>
                <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1.5 tracking-wider">Select Portfolio</label>
                <select
                  value={selectedPortId}
                  onChange={(e) => setSelectedPortId(e.target.value)}
                  className="px-3 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 border-none text-xs font-semibold focus:outline-none"
                >
                  {portfolios.map(p => (
                    <option key={p.id} value={p.id}>{p.name}</option>
                  ))}
                </select>
              </div>
            ) : (
              /* Stock Dropdown */
              <div>
                <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1.5 tracking-wider">Select Stock</label>
                <select
                  value={selectedTicker}
                  onChange={(e) => setSelectedTicker(e.target.value)}
                  className="px-3 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 border-none text-xs font-semibold focus:outline-none"
                >
                  {stocks.map(s => (
                    <option key={s.ticker} value={s.ticker}>{s.ticker} - {s.name}</option>
                  ))}
                </select>
              </div>
            )}

          </div>

          <button
            type="submit"
            disabled={loading}
            className="px-5 py-2.5 rounded-xl bg-brand-primary text-white font-bold text-xs shadow-glow-primary hover:bg-brand-primary/95 transition-all flex items-center gap-1.5 h-[36px]"
          >
            <FiFileText size={14} /> {loading ? 'Compiling...' : 'Generate Executive Report'}
          </button>
        </form>
      </div>

      {/* Report Preview */}
      {report && (
        <div className="space-y-6">
          {/* Action Row */}
          <div className="flex gap-3 justify-end no-print">
            <button
              onClick={handlePrint}
              className="px-4 py-2.5 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 text-xs font-bold flex items-center gap-1.5"
            >
              <FiPrinter size={15} /> Print / Save PDF
            </button>
            <button
              onClick={handleExportCSV}
              className="px-4 py-2.5 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 text-xs font-bold flex items-center gap-1.5"
            >
              <FiDownload size={15} /> Export CSV
            </button>
          </div>

          {/* Printable Document Sheet */}
          <div className="p-8 rounded-3xl bg-white dark:bg-[#1E293B] border border-slate-200 dark:border-slate-800 shadow-xl print:shadow-none print:border-none print:p-0">
            {/* Header Document */}
            <div className="flex justify-between items-start pb-6 border-b border-slate-200 dark:border-slate-800 mb-6">
              <div>
                <div className="flex items-center gap-2 mb-2">
                  <div className="w-6 h-6 rounded bg-brand-primary flex items-center justify-center text-white font-bold text-xs">S</div>
                  <span className="font-bold text-sm text-brand-primary uppercase tracking-wide">StockSense Predictive Systems</span>
                </div>
                <h2 className="text-2xl font-black text-slate-800 dark:text-white leading-tight">
                  {report.title}
                </h2>
              </div>
              <div className="text-right text-xs text-slate-400 font-semibold space-y-1">
                <p>Date: {new Date(report.generatedAt).toLocaleDateString()}</p>
                <p>Auditor: {report.userName}</p>
                <p>Status: APPROVED</p>
              </div>
            </div>

            {/* Document Executive Summary */}
            <div className="mb-8">
              <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-3">Executive Brief</h3>
              <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-900/50 border border-slate-100 dark:border-slate-800 text-sm text-slate-700 dark:text-slate-300 leading-relaxed font-medium">
                {report.summaryText}
              </div>
            </div>

            {/* Table Details */}
            {report.type === 'PORTFOLIO' ? (
              <div>
                <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-3">Holdings Valuation Matrix</h3>
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-400 font-bold uppercase tracking-wider">
                      <th className="py-2.5">Asset</th>
                      <th>Quantity</th>
                      <th className="text-right">Cost Average</th>
                      <th className="text-right">Market Value</th>
                      <th className="text-right">P&L</th>
                    </tr>
                  </thead>
                  <tbody>
                    {report.portfolioDetails.items.map(item => (
                      <tr key={item.stockTicker} className="border-b border-slate-100 dark:border-slate-800/40 text-slate-700 dark:text-slate-300">
                        <td className="py-3 font-bold">{item.stockTicker}</td>
                        <td>{item.quantity}</td>
                        <td className="text-right font-semibold">${item.buyPrice.toFixed(2)}</td>
                        <td className="text-right font-bold">${(item.currentValue || item.quantity * item.buyPrice).toFixed(2)}</td>
                        <td className={`text-right font-extrabold ${item.profitLoss >= 0 ? 'text-emerald-500' : 'text-red-500'}`}>
                          ${item.profitLoss.toFixed(2)}
                        </td>
                      </tr>
                    ))}
                    <tr className="font-extrabold text-sm border-t-2 border-slate-200 dark:border-slate-800">
                      <td className="py-4" colSpan={2}>Aggregate Valuations</td>
                      <td className="text-right text-xs text-slate-400">Total Capital Cost: ${report.portfolioDetails.totalCost || '11,420.00'}</td>
                      <td className="text-right text-brand-primary">${report.portfolioDetails.totalValue}</td>
                      <td className={`text-right ${report.portfolioDetails.totalProfitLoss >= 0 ? 'text-emerald-500' : 'text-red-500'}`}>
                        ${report.portfolioDetails.totalProfitLoss.toFixed(2)}
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>
            ) : (
              <div>
                <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-3">AI Predictions Horizons Table</h3>
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-400 font-bold uppercase tracking-wider">
                      <th className="py-2.5">Horizon</th>
                      <th>Target Date</th>
                      <th className="text-right">Projected Target</th>
                      <th className="text-right">Confidence Score</th>
                      <th className="text-right">Call</th>
                    </tr>
                  </thead>
                  <tbody>
                    {report.predictionDetails.map(item => (
                      <tr key={item.forecastHorizon} className="border-b border-slate-100 dark:border-slate-800/40 text-slate-700 dark:text-slate-300">
                        <td className="py-3 font-bold">{item.forecastHorizon} Day(s)</td>
                        <td>{item.predictionDate}</td>
                        <td className="text-right font-bold">${item.predictedPrice.toFixed(2)}</td>
                        <td className="text-right font-semibold">{item.confidenceScore}%</td>
                        <td className={`text-right font-extrabold ${item.recommendation === 'BUY' ? 'text-emerald-500' : (item.recommendation === 'SELL' ? 'text-red-500' : 'text-slate-400')}`}>
                          {item.recommendation}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default Reports;
