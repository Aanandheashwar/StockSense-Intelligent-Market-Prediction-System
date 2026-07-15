import React, { useState, useEffect } from 'react';
import api, { mockData } from '../services/api';
import { FiSearch, FiTrendingUp, FiCheck, FiFolder, FiExternalLink } from 'react-icons/fi';

const NewsFeed = () => {
  const [news, setNews] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('ALL');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchNews = async () => {
      setLoading(true);
      try {
        const res = await api.get('/news');
        setNews(res.data);
      } catch (err) {
        console.warn("Backend news failed, reading seeder data.", err);
        setNews(mockData.news);
      } finally {
        setLoading(false);
      }
    };
    fetchNews();
  }, []);

  const categories = ['ALL', 'Technology', 'Financials', 'Biotech'];

  const filteredNews = news.filter(n => {
    const matchesSearch = n.title.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          n.summary.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          n.relatedTickers.toLowerCase().includes(searchQuery.toLowerCase());
    
    let matchesCategory = true;
    if (selectedCategory !== 'ALL') {
      if (selectedCategory === 'Technology') {
        matchesCategory = n.relatedTickers.includes('AAPL') || n.relatedTickers.includes('MSFT') || n.relatedTickers.includes('NVDA');
      } else if (selectedCategory === 'Financials') {
        matchesCategory = n.relatedTickers.includes('JPM') || n.relatedTickers.includes('GS');
      } else if (selectedCategory === 'Biotech') {
        matchesCategory = n.relatedTickers.includes('PFE') || n.relatedTickers.includes('MRNA');
      }
    }

    return matchesSearch && matchesCategory;
  });

  return (
    <div className="space-y-6 pb-12">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-extrabold tracking-tight">Market News</h1>
        <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
          Stay informed on international finance trends scanned with AI sentiment labels.
        </p>
      </div>

      {/* Filter and Search Bar */}
      <div className="flex flex-col md:flex-row gap-4 items-center justify-between">
        {/* Category Pills */}
        <div className="flex gap-2 overflow-x-auto w-full md:w-auto pb-1">
          {categories.map(cat => (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              className={`px-4 py-2 rounded-xl text-xs font-bold transition-all ${
                selectedCategory === cat 
                  ? 'bg-brand-primary text-white shadow-glow-primary' 
                  : 'bg-white dark:bg-brand-cardDark border border-slate-200 dark:border-slate-800 text-slate-500 hover:border-slate-300 dark:hover:border-slate-700'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        {/* Search */}
        <div className="relative w-full md:w-80">
          <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center text-slate-400">
            <FiSearch size={16} />
          </span>
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-10 pr-4 py-2.5 text-xs rounded-xl bg-white dark:bg-brand-cardDark border border-slate-200 dark:border-slate-800 focus:outline-none focus:ring-1 focus:ring-brand-primary focus:border-brand-primary"
            placeholder="Search news title, summary, or ticker..."
          />
        </div>
      </div>

      {/* Grid News List */}
      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {[1, 2, 3, 4].map(i => (
            <div key={i} className="h-44 bg-slate-200 dark:bg-slate-800 rounded-2xl animate-pulse"></div>
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {filteredNews.map(n => (
            <div 
              key={n.id} 
              className="p-6 rounded-2xl glass-panel flex flex-col justify-between h-56 hover:shadow-md hover:border-brand-primary/20 transition-all group"
            >
              <div>
                <div className="flex justify-between items-center mb-3">
                  <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">{n.source}</span>
                  <span className={`text-[10px] font-bold px-2.5 py-0.5 rounded-full ${
                    n.sentiment === 'POSITIVE' ? 'bg-emerald-500/10 text-emerald-500' : (n.sentiment === 'NEGATIVE' ? 'bg-red-500/10 text-red-500' : 'bg-slate-500/10 text-slate-400')
                  }`}>
                    {n.sentiment}
                  </span>
                </div>
                <h3 className="text-base font-extrabold text-slate-800 dark:text-slate-100 group-hover:text-brand-primary transition-colors line-clamp-2 leading-snug">
                  {n.title}
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-2.5 line-clamp-3 leading-relaxed">
                  {n.summary}
                </p>
              </div>

              <div className="pt-4 border-t border-slate-100 dark:border-slate-800/50 mt-4 flex justify-between items-center text-xs">
                <span className="text-[10px] font-semibold text-slate-400">
                  Related Tickers: <strong className="text-brand-primary">{n.relatedTickers}</strong>
                </span>
                <span className="text-[10px] text-slate-400 font-bold uppercase">
                  {new Date(n.publishDate).toLocaleDateString(undefined, {month: 'short', day: 'numeric'})} • {new Date(n.publishDate).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}
                </span>
              </div>
            </div>
          ))}
          {filteredNews.length === 0 && (
            <div className="col-span-2 py-12 text-center text-slate-400 font-bold border border-dashed border-slate-200 dark:border-slate-800 rounded-2xl">
              No financial news matching your criteria.
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default NewsFeed;
