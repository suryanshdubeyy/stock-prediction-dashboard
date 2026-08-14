import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import SearchPanel from "./components/SearchPanel";
import MetricCards from "./components/MetricCards";
import MainChart from "./components/MainChart";
import IndicatorsPanel from "./components/IndicatorsPanel";
import ComparisonTable from "./components/ComparisonTable";
import Watchlist from "./components/Watchlist";
import MarketNews from "./components/MarketNews";
import SettingsPage from "./components/Settings";
import { AlertCircle, Terminal, Activity, LayoutDashboard, LineChart as LineChartIcon, Newspaper, Settings, Bell, ChevronRight, Search, TrendingUp, TrendingDown, Globe } from "lucide-react";

export default function App() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [loadingStep, setLoadingStep] = useState(0);
  const [activeTab, setActiveTab] = useState("dashboard");

  const loadingSteps = [
    "Establishing secure connection to market data...",
    "Retrieving highly-granular OHLCV arrays...",
    "Computing moving averages and volatility bands...",
    "Parsing fundamental financial metrics...",
    "Warming up LSTM neural networks...",
    "Normalizing sequential time-series data...",
    "Executing forward pass prediction...",
    "Comparing against ARIMA baseline...",
    "Evaluating confidence intervals...",
    "Aggregating insights and rendering...",
  ];

  const quickTickers = ["AAPL", "NVDA", "TSLA", "MSFT", "AMZN", "META", "GOOGL"];
  
  // Mock Global Indices for Right Pane
  const globalIndices = [
    { name: "S&P 500", value: "5,137.08", change: "+0.80%", isUp: true },
    { name: "NASDAQ", value: "16,274.94", change: "+1.14%", isUp: true },
    { name: "DOW JONES", value: "39,087.38", change: "+0.23%", isUp: true },
    { name: "NIFTY 50", value: "22,338.75", change: "-0.15%", isUp: false },
    { name: "BITCOIN", value: "$62,450", change: "+4.2%", isUp: true },
  ];

  const fetchPrediction = async ({ ticker, startDate, endDate }) => {
    setLoading(true);
    setError(null);
    setLoadingStep(0);

    const interval = setInterval(() => {
      setLoadingStep((prev) => (prev < loadingSteps.length - 1 ? prev + 1 : prev));
    }, 800);

    try {
      const url = `http://localhost:8000/predict/${ticker}?start_date=${startDate}&end_date=${endDate}`;
      const res = await fetch(url);
      
      if (!res.ok) {
        const errorData = await res.json().catch(() => ({}));
        throw new Error(errorData.detail || `Server returned error status ${res.status}`);
      }
      
      const json = await res.json();
      setData(json);
    } catch (err) {
      console.error(err);
      setError(err.message || "Failed to communicate with the prediction backend.");
    } finally {
      clearInterval(interval);
      setLoading(false);
    }
  };

  const loadQuickTicker = (ticker) => {
    const getTodayStr = () => new Date().toISOString().split("T")[0];
    const getYearsAgoStr = (years) => {
      const d = new Date();
      d.setFullYear(d.getFullYear() - years);
      return d.toISOString().split("T")[0];
    };
    fetchPrediction({ ticker, startDate: getYearsAgoStr(2), endDate: getTodayStr() });
  };

  useEffect(() => {
    loadQuickTicker("NVDA");
  }, []);

  const containerVariants = {
    hidden: { opacity: 0 },
    show: { opacity: 1, transition: { staggerChildren: 0.1 } }
  };
  const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    show: { opacity: 1, y: 0, transition: { type: "spring", stiffness: 300, damping: 25 } }
  };

  const navItems = [
    { id: "dashboard", label: "Analytics", icon: LayoutDashboard },
    { id: "watchlist", label: "Watchlist", icon: LineChartIcon },
    { id: "news", label: "News Feed", icon: Newspaper },
    { id: "settings", label: "Preferences", icon: Settings },
  ];

  return (
    <>
      <div className="ambient-bg" />
      <div className="min-h-screen flex text-slate-200 overflow-hidden font-sans relative z-10">
        
        {/* Left Sidebar (Navigation) */}
        <motion.aside 
          initial={{ x: -300 }} 
          animate={{ x: 0 }} 
          transition={{ type: "spring", stiffness: 300, damping: 30 }}
          className="w-20 lg:w-64 glass-panel border-r-0 border-white/5 hidden md:flex flex-col justify-between z-20 m-4 shadow-2xl rounded-3xl"
          style={{ background: 'rgba(15, 23, 42, 0.4)', backdropFilter: 'blur(32px)' }}
        >
          <div>
            <div className="h-24 flex items-center justify-center lg:justify-start lg:px-8 border-b border-white/5">
              <Activity className="h-8 w-8 text-sky-400 glow-blue shrink-0" />
              <div className="ml-3 hidden lg:block">
                <h1 className="text-sm font-black text-white tracking-widest uppercase">StockMind</h1>
                <p className="text-[10px] text-sky-400 font-bold tracking-widest uppercase">Nexus</p>
              </div>
            </div>
            
            <nav className="p-4 space-y-2 mt-4">
              {navItems.map((item) => {
                const Icon = item.icon;
                const isActive = activeTab === item.id;
                return (
                  <button
                    key={item.id}
                    onClick={() => setActiveTab(item.id)}
                    className={`w-full flex items-center justify-center lg:justify-start gap-4 px-4 py-3.5 rounded-2xl text-xs font-bold uppercase tracking-wider transition-all relative overflow-hidden ${
                      isActive 
                        ? "text-white" 
                        : "text-slate-400 hover:text-slate-200 hover:bg-white/5"
                    }`}
                  >
                    {isActive && (
                      <motion.div layoutId="activeNavTab" className="absolute inset-0 bg-sky-500/10 border border-sky-400/20 rounded-2xl" />
                    )}
                    <Icon className={`h-5 w-5 relative z-10 ${isActive ? "text-sky-400 glow-blue" : ""}`} />
                    <span className="hidden lg:block relative z-10">{item.label}</span>
                  </button>
                );
              })}
            </nav>
          </div>

          <div className="p-4 hidden lg:block border-t border-white/5">
            <div className="bg-gradient-to-br from-indigo-500/10 to-sky-500/10 border border-white/10 rounded-2xl p-4 relative overflow-hidden group cursor-pointer hover:border-sky-400/30 transition-colors">
              <div className="absolute top-0 right-0 -mt-2 -mr-2 w-12 h-12 bg-sky-500/20 rounded-full blur-xl group-hover:bg-sky-400/40 transition-colors"></div>
              <p className="text-[10px] font-black text-sky-400 uppercase tracking-widest mb-1">Pro Tier</p>
              <p className="text-xs font-medium text-slate-300">Unlimited API Calls</p>
            </div>
          </div>
        </motion.aside>

        {/* Center Main Content Area */}
        <main className="flex-1 flex flex-col h-screen overflow-y-auto overflow-x-hidden relative py-4 px-4 lg:px-6">
          
          {/* Top Header */}
          <header className="h-16 flex items-center justify-between mb-6 z-10">
            <div className="flex-1 max-w-2xl">
              <SearchPanel onSearch={fetchPrediction} loading={loading} />
            </div>
            
            <div className="flex items-center gap-4 ml-6">
              <button className="h-12 w-12 rounded-2xl glass-panel flex items-center justify-center text-slate-300 hover:text-white transition-colors relative">
                <Bell className="h-5 w-5" />
                <span className="absolute top-3 right-3 h-2 w-2 rounded-full bg-red-500 animate-pulse glow-red"></span>
              </button>
              <div className="h-12 w-12 rounded-2xl bg-gradient-to-tr from-sky-400 to-indigo-500 p-0.5 shadow-lg shadow-sky-500/20">
                <div className="w-full h-full bg-slate-900 rounded-[14px] flex items-center justify-center border border-white/10">
                  <span className="text-sm font-black text-white">PX</span>
                </div>
              </div>
            </div>
          </header>

          <div className="w-full pb-20">
            
            {/* Main Dashboard View */}
            <AnimatePresence mode="wait">
              {activeTab === "dashboard" && (
                <motion.div key="dashboard" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -20 }}>
                  
                  {/* Quick-Switch Tickers */}
                  <div className="flex flex-wrap items-center gap-2 mb-8">
                    <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider mr-2 flex items-center gap-1">
                      <TrendingUp className="h-3 w-3" /> Trending
                    </span>
                    {quickTickers.map(ticker => (
                      <button
                        key={ticker}
                        onClick={() => loadQuickTicker(ticker)}
                        disabled={loading}
                        className="px-4 py-1.5 rounded-full text-[10px] font-bold font-mono-numbers glass-panel border-white/10 text-slate-300 hover:text-white hover:border-sky-400/50 hover:bg-sky-900/20 transition-all disabled:opacity-50"
                      >
                        {ticker}
                      </button>
                    ))}
                  </div>

                  {/* Error State */}
                  <AnimatePresence>
                    {error && (
                      <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.95 }} className="bg-red-500/10 border border-red-500/20 rounded-2xl p-4 mb-8 flex gap-3 text-red-200 backdrop-blur-md">
                        <AlertCircle className="h-5 w-5 text-red-400 shrink-0 mt-0.5 glow-red" />
                        <div>
                          <h3 className="font-bold text-sm text-red-300">Terminal Exception</h3>
                          <p className="text-xs sm:text-sm text-red-200/80 mt-1">{error}</p>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>

                  {/* Loading State */}
                  <AnimatePresence mode="wait">
                    {loading ? (
                      <motion.div key="loader" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="terminal-card min-h-[500px] flex flex-col items-center justify-center text-center p-8">
                        <div className="relative mb-12">
                          <div className="h-24 w-24 border border-sky-500/30 rounded-full animate-[spin_4s_linear_infinite]" />
                          <div className="h-24 w-24 border-t-2 border-sky-400 rounded-full absolute inset-0 animate-spin glow-blue" />
                          <div className="h-16 w-16 border-b-2 border-indigo-400 rounded-full absolute top-4 left-4 animate-[spin_1.5s_linear_infinite_reverse]" />
                          <div className="absolute inset-0 flex items-center justify-center">
                            <Activity className="h-6 w-6 text-sky-300 animate-pulse glow-blue" />
                          </div>
                        </div>
                        
                        <h3 className="text-lg font-black tracking-widest uppercase text-white mb-6">
                          Compiling Neural Matrices
                        </h3>
                        
                        <div className="max-w-lg w-full glass-panel p-6 text-left font-mono-numbers text-xs text-slate-300">
                          <div className="text-[10px] text-sky-400 uppercase tracking-widest font-black border-b border-white/10 pb-3 mb-4 flex justify-between items-center">
                            <span className="flex items-center gap-2"><Terminal className="h-3 w-3" /> System Logs</span>
                            <span className="animate-pulse glow-blue">Running</span>
                          </div>
                          
                          <div className="space-y-3 h-40 overflow-y-auto pr-2 custom-scrollbar">
                            {loadingSteps.slice(0, loadingStep + 1).map((step, idx) => (
                              <motion.div initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} key={idx} className="flex gap-3">
                                <span className={idx === loadingStep ? "text-sky-400 font-black glow-blue" : "text-emerald-400"}>
                                  {idx === loadingStep ? ">>" : "✓"}
                                </span>
                                <span className={idx === loadingStep ? "text-white font-medium" : "text-slate-400"}>
                                  {step}
                                </span>
                              </motion.div>
                            ))}
                          </div>
                        </div>
                      </motion.div>
                    ) : (
                      data && (
                        <motion.div key="results" variants={containerVariants} initial="hidden" animate="show" className="space-y-8">
                          <motion.div variants={itemVariants}><MetricCards data={data} /></motion.div>
                          
                          <motion.div variants={itemVariants}>
                            <MainChart data={data} />
                          </motion.div>

                          <div className="grid grid-cols-1 xl:grid-cols-2 gap-8">
                            <motion.div variants={itemVariants} className="xl:col-span-1">
                              <IndicatorsPanel data={data} />
                            </motion.div>
                            <motion.div variants={itemVariants} className="xl:col-span-1">
                              <ComparisonTable data={data} />
                            </motion.div>
                          </div>
                        </motion.div>
                      )
                    )}
                  </AnimatePresence>
                </motion.div>
              )}

              {/* Secondary Pages */}
              {activeTab === "watchlist" && (
                <motion.div key="watchlist" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -20 }}>
                  <Watchlist />
                </motion.div>
              )}
              
              {activeTab === "news" && (
                <motion.div key="news" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -20 }}>
                  <MarketNews />
                </motion.div>
              )}
              
              {activeTab === "settings" && (
                <motion.div key="settings" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -20 }}>
                  <SettingsPage />
                </motion.div>
              )}
            </AnimatePresence>

          </div>
        </main>

        {/* Right Sidebar (Market Context) */}
        <motion.aside 
          initial={{ x: 300 }} 
          animate={{ x: 0 }} 
          transition={{ type: "spring", stiffness: 300, damping: 30 }}
          className="w-72 hidden 2xl:flex flex-col z-20 m-4 pl-4 border-l border-white/5"
        >
          {/* Global Indices Widget */}
          <div className="terminal-card p-5 mb-6">
            <h3 className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-4 flex items-center gap-2">
              <Globe className="h-3.5 w-3.5 text-sky-400" />
              Global Indices
            </h3>
            <div className="space-y-4">
              {globalIndices.map((idx, i) => (
                <div key={i} className="flex items-center justify-between group cursor-pointer">
                  <span className="text-xs font-bold text-slate-300 group-hover:text-white transition-colors">{idx.name}</span>
                  <div className="text-right">
                    <div className="text-sm font-mono-numbers font-bold text-white">{idx.value}</div>
                    <div className={`text-[10px] font-mono-numbers font-bold ${idx.isUp ? 'text-emerald-400 glow-green' : 'text-red-400 glow-red'}`}>
                      {idx.change}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* AI Insights Widget */}
          <div className="terminal-card p-5 flex-1 relative overflow-hidden">
            <div className="absolute -top-10 -right-10 w-32 h-32 bg-indigo-500/10 rounded-full blur-2xl"></div>
            <h3 className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-4 flex items-center gap-2">
              <Activity className="h-3.5 w-3.5 text-indigo-400" />
              Nexus Insights
            </h3>
            <div className="space-y-4">
              <div className="bg-white/5 border border-white/5 rounded-xl p-3">
                <span className="text-[9px] text-emerald-400 font-black uppercase tracking-widest bg-emerald-400/10 px-2 py-0.5 rounded mb-2 inline-block">Bullish Signal</span>
                <p className="text-xs text-slate-300 leading-relaxed font-medium">LSTM models detect a 72% probability of upward breakout in Tech sector over the next 48 hours.</p>
              </div>
              <div className="bg-white/5 border border-white/5 rounded-xl p-3">
                <span className="text-[9px] text-amber-400 font-black uppercase tracking-widest bg-amber-400/10 px-2 py-0.5 rounded mb-2 inline-block">Volatility Alert</span>
                <p className="text-xs text-slate-300 leading-relaxed font-medium">Macro headwinds suggest elevated VIX. Tighten stop-losses on highly leveraged positions.</p>
              </div>
            </div>
          </div>
        </motion.aside>

      </div>
    </>
  );
}
