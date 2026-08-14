import React, { useState } from "react";
import { motion } from "framer-motion";
import { Plus, TrendingUp, TrendingDown, Search, Activity } from "lucide-react";

export default function Watchlist() {
  const [watchlist, setWatchlist] = useState([
    { symbol: "AAPL", name: "Apple Inc.", price: 173.50, change: 1.25, isUp: true },
    { symbol: "MSFT", name: "Microsoft Corp.", price: 338.11, change: -0.45, isUp: false },
    { symbol: "NVDA", name: "NVIDIA Corp.", price: 460.18, change: 2.15, isUp: true },
    { symbol: "TSLA", name: "Tesla Inc.", price: 238.45, change: -1.10, isUp: false },
    { symbol: "AMZN", name: "Amazon.com Inc.", price: 135.36, change: 0.85, isUp: true },
    { symbol: "META", name: "Meta Platforms", price: 298.67, change: 1.05, isUp: true },
    { symbol: "GOOGL", name: "Alphabet Inc.", price: 131.83, change: 0.25, isUp: true },
    { symbol: "NFLX", name: "Netflix Inc.", price: 383.50, change: -2.30, isUp: false },
  ]);

  const [searchTerm, setSearchTerm] = useState("");

  const containerVariants = {
    hidden: { opacity: 0 },
    show: { opacity: 1, transition: { staggerChildren: 0.05 } }
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 10 },
    show: { opacity: 1, y: 0, transition: { type: "spring", stiffness: 400, damping: 25 } }
  };

  const filteredList = watchlist.filter(stock => 
    stock.symbol.includes(searchTerm.toUpperCase()) || stock.name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} className="w-full">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-8">
        <div>
          <h2 className="text-3xl font-black text-white tracking-tight mb-2">Watchlist</h2>
          <p className="text-slate-400 text-sm font-medium">Monitor your favorite assets in real-time.</p>
        </div>
        
        <div className="flex flex-col sm:flex-row gap-3 w-full md:w-auto">
          <div className="relative flex-1 sm:w-64 group">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-500 group-focus-within:text-sky-400 transition-colors">
              <Search className="h-4 w-4" />
            </div>
            <input
              type="text"
              placeholder="Search ticker..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2.5 bg-white/5 border border-white/10 rounded-xl text-white text-sm focus:outline-none focus:border-sky-500/50 focus:bg-sky-500/5 focus:ring-1 focus:ring-sky-500/50 transition-all backdrop-blur-md"
            />
          </div>
          <button className="px-5 py-2.5 bg-sky-500 hover:bg-sky-400 text-white rounded-xl text-sm font-black uppercase tracking-widest shadow-[0_0_20px_rgba(56,189,248,0.3)] transition-all flex items-center justify-center gap-2 border border-sky-400/50">
            <Plus className="h-4 w-4" />
            Add Symbol
          </button>
        </div>
      </div>

      <motion.div variants={containerVariants} initial="hidden" animate="show" className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-6">
        {filteredList.map((stock) => (
          <motion.div key={stock.symbol} variants={itemVariants} whileHover={{ scale: 1.02, y: -5 }} className="terminal-card bg-slate-900/40 p-6 border-white/5 cursor-pointer flex flex-col justify-between group overflow-hidden relative">
            <div className={`absolute -right-10 -top-10 w-32 h-32 rounded-full blur-3xl opacity-30 transition-all duration-500 group-hover:scale-150 ${stock.isUp ? 'bg-emerald-500/30' : 'bg-red-500/30'}`} />
            
            <div className="relative z-10 flex justify-between items-start mb-4">
              <div>
                <h3 className="text-lg font-black text-white tracking-tight">{stock.symbol}</h3>
                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest truncate w-32">{stock.name}</p>
              </div>
              <div className={`h-8 w-8 rounded-full flex items-center justify-center bg-white/5 border border-white/10 backdrop-blur-md ${stock.isUp ? 'text-emerald-400 glow-green' : 'text-red-400 glow-red'}`}>
                <Activity className="h-4 w-4" />
              </div>
            </div>
            
            <div className="relative z-10">
              <span className="text-2xl font-black font-mono-numbers tracking-tight text-white drop-shadow-md">
                ${stock.price.toFixed(2)}
              </span>
              <div className="flex items-center gap-2 mt-1">
                <div className={`flex items-center gap-0.5 text-[10px] font-black font-mono-numbers px-2 py-0.5 rounded border ${stock.isUp ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20' : 'bg-red-500/10 text-red-400 border-red-500/20'}`}>
                  {stock.isUp ? <TrendingUp className="h-3 w-3" /> : <TrendingDown className="h-3 w-3" />}
                  {stock.isUp ? "+" : ""}{stock.change.toFixed(2)}%
                </div>
                <span className="text-[10px] text-slate-500 font-bold uppercase tracking-widest">Today</span>
              </div>
            </div>
          </motion.div>
        ))}
        {filteredList.length === 0 && (
          <div className="col-span-full py-20 text-center text-slate-500 font-medium">
            No symbols found matching "{searchTerm}"
          </div>
        )}
      </motion.div>
    </motion.div>
  );
}
