import React, { useState } from "react";
import { Search, Calendar, Play, Crosshair } from "lucide-react";

export default function SearchPanel({ onSearch, loading }) {
  const [ticker, setTicker] = useState("");
  
  const getTodayStr = () => new Date().toISOString().split("T")[0];
  const getYearsAgoStr = (years) => {
    const d = new Date();
    d.setFullYear(d.getFullYear() - years);
    return d.toISOString().split("T")[0];
  };

  const [startDate, setStartDate] = useState(getYearsAgoStr(2));
  const [endDate, setEndDate] = useState(getTodayStr());

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!ticker.trim()) return;
    onSearch({
      ticker: ticker.trim().toUpperCase(),
      startDate,
      endDate,
    });
  };

  const setPresetRange = (years) => {
    setStartDate(getYearsAgoStr(years));
    setEndDate(getTodayStr());
  };

  return (
    <div className="terminal-card bg-slate-900/40 p-4 border-white/5">
      <form onSubmit={handleSubmit} className="flex flex-col md:flex-row md:items-end gap-4">
        
        {/* Ticker Search */}
        <div className="flex-1 relative group">
          <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2 pl-1 group-hover:text-sky-400 transition-colors">
            Target Asset
          </label>
          <div className="relative">
            <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-slate-500 group-focus-within:text-sky-400 transition-colors">
              <Crosshair className="h-4 w-4" />
            </div>
            <input
              type="text"
              value={ticker}
              onChange={(e) => setTicker(e.target.value)}
              placeholder="e.g. AAPL, NVDA, TSLA..."
              disabled={loading}
              className="w-full pl-12 pr-4 py-3 bg-white/5 border border-white/10 rounded-2xl text-white font-bold font-mono-numbers placeholder-slate-600 focus:outline-none focus:border-sky-500/50 focus:bg-sky-500/5 focus:ring-1 focus:ring-sky-500/50 disabled:opacity-50 transition-all uppercase backdrop-blur-md shadow-inner"
            />
          </div>
        </div>

        {/* Start Date */}
        <div className="w-full md:w-40 relative group">
          <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2 pl-1 group-hover:text-slate-300 transition-colors">
            Time Horizon
          </label>
          <div className="relative">
            <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-500 group-focus-within:text-slate-300 transition-colors">
              <Calendar className="h-4 w-4" />
            </div>
            <input
              type="date"
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
              disabled={loading}
              className="w-full pl-10 pr-3 py-3 bg-white/5 border border-white/10 rounded-2xl text-slate-300 font-semibold font-mono-numbers focus:outline-none focus:border-white/20 focus:bg-white/10 transition-all text-xs backdrop-blur-md"
            />
          </div>
        </div>

        {/* End Date */}
        <div className="w-full md:w-40 relative group">
          <label className="block text-[10px] font-black text-transparent select-none mb-2">
            End
          </label>
          <div className="relative">
            <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-500 group-focus-within:text-slate-300 transition-colors">
              <Calendar className="h-4 w-4" />
            </div>
            <input
              type="date"
              value={endDate}
              onChange={(e) => setEndDate(e.target.value)}
              disabled={loading}
              className="w-full pl-10 pr-3 py-3 bg-white/5 border border-white/10 rounded-2xl text-slate-300 font-semibold font-mono-numbers focus:outline-none focus:border-white/20 focus:bg-white/10 transition-all text-xs backdrop-blur-md"
            />
          </div>
        </div>

        {/* Submit */}
        <div className="flex items-center gap-2 mt-4 md:mt-0">
          <button
            type="submit"
            disabled={loading}
            className="w-full md:w-auto px-8 py-3 bg-sky-500 hover:bg-sky-400 text-white rounded-2xl text-xs font-black uppercase tracking-widest shadow-[0_0_20px_rgba(56,189,248,0.4)] disabled:opacity-50 transition-all flex items-center justify-center gap-2 hover:scale-[1.02] active:scale-[0.98] border border-sky-400/50"
          >
            {loading ? (
              <div className="h-4 w-4 border-2 border-white/40 border-t-white rounded-full animate-spin" />
            ) : (
              <Play className="h-4 w-4 fill-current" />
            )}
            {loading ? "Computing" : "Analyze"}
          </button>
        </div>

      </form>
    </div>
  );
}
