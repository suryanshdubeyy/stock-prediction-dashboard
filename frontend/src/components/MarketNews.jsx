import React, { useState } from "react";
import { motion } from "framer-motion";
import { Newspaper, Filter, Clock } from "lucide-react";

export default function MarketNews() {
  const [activeCategory, setActiveCategory] = useState("All");
  
  const categories = ["All", "Earnings", "Macro", "Tech", "Crypto"];

  const newsItems = [
    { id: 1, category: "Tech", title: "AI chips demand skyrockets, propelling semiconductor stocks to all-time highs", source: "Financial Times", time: "10 mins ago", type: "bullish" },
    { id: 2, category: "Macro", title: "Federal Reserve hints at keeping rates steady through the end of the year", source: "Bloomberg", time: "1 hour ago", type: "neutral" },
    { id: 3, category: "Earnings", title: "Major cloud providers report slowing growth in Q3, missing analyst expectations", source: "Wall Street Journal", time: "3 hours ago", type: "bearish" },
    { id: 4, category: "Crypto", title: "Bitcoin surges past technical resistance amidst ETF approval rumors", source: "CoinDesk", time: "4 hours ago", type: "bullish" },
    { id: 5, category: "Macro", title: "Job market cools slightly, easing inflation fears among retail investors", source: "Reuters", time: "5 hours ago", type: "bullish" },
    { id: 6, category: "Tech", title: "New regulatory scrutiny targets big tech data privacy practices in the EU", source: "TechCrunch", time: "7 hours ago", type: "bearish" },
    { id: 7, category: "Earnings", title: "Retail giants warn of cautious consumer spending ahead of holiday season", source: "CNBC", time: "1 day ago", type: "bearish" },
  ];

  const filteredNews = activeCategory === "All" ? newsItems : newsItems.filter(n => n.category === activeCategory);

  const containerVariants = {
    hidden: { opacity: 0 },
    show: { opacity: 1, transition: { staggerChildren: 0.1 } }
  };
  const itemVariants = {
    hidden: { opacity: 0, x: -10 },
    show: { opacity: 1, x: 0, transition: { type: "spring", stiffness: 300, damping: 25 } }
  };

  return (
    <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} className="w-full max-w-5xl">
      
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-8">
        <div>
          <h2 className="text-3xl font-black text-white tracking-tight mb-2">Market News</h2>
          <p className="text-slate-400 text-sm font-medium">Real-time global market sentiment and headlines.</p>
        </div>
      </div>

      {/* Category Filter */}
      <div className="flex items-center gap-2 mb-8 overflow-x-auto pb-2 custom-scrollbar">
        <Filter className="h-4 w-4 text-slate-500 mr-2 shrink-0" />
        {categories.map(cat => (
          <button
            key={cat}
            onClick={() => setActiveCategory(cat)}
            className={`px-5 py-2 rounded-full text-xs font-black uppercase tracking-widest transition-all whitespace-nowrap border ${
              activeCategory === cat
                ? "bg-sky-500/20 text-sky-400 border-sky-400/50 shadow-[0_0_15px_rgba(56,189,248,0.2)]"
                : "bg-white/5 border-white/10 text-slate-400 hover:bg-white/10 hover:text-white"
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      {/* News Feed */}
      <motion.div variants={containerVariants} initial="hidden" animate="show" className="space-y-4">
        {filteredNews.map(news => (
          <motion.div key={news.id} variants={itemVariants} whileHover={{ scale: 1.01, x: 5 }} className="terminal-card bg-slate-900/40 p-6 border-white/5 cursor-pointer group">
            <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
              <div className="flex-1">
                <div className="flex items-center gap-3 mb-2">
                  <span className={`text-[9px] font-black uppercase tracking-widest px-2.5 py-0.5 rounded-md border ${
                    news.type === 'bullish' ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20 glow-green' : 
                    news.type === 'bearish' ? 'bg-red-500/10 text-red-400 border-red-500/20 glow-red' : 
                    'bg-slate-500/10 text-slate-400 border-slate-500/20'
                  }`}>
                    {news.type}
                  </span>
                  <span className="text-[10px] font-bold text-sky-400 uppercase tracking-widest">{news.category}</span>
                </div>
                <h3 className="text-lg font-bold text-slate-200 group-hover:text-white transition-colors leading-tight">
                  {news.title}
                </h3>
              </div>
              
              <div className="flex items-center gap-4 sm:flex-col sm:items-end text-slate-500 text-xs font-bold uppercase tracking-wider shrink-0">
                <span>{news.source}</span>
                <span className="flex items-center gap-1 text-slate-400">
                  <Clock className="h-3 w-3" />
                  {news.time}
                </span>
              </div>
            </div>
          </motion.div>
        ))}
        {filteredNews.length === 0 && (
          <div className="py-20 text-center text-slate-500 font-medium">
            No news found in this category.
          </div>
        )}
      </motion.div>
    </motion.div>
  );
}
