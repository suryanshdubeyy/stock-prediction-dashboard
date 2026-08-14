import React from "react";
import { motion } from "framer-motion";
import { TrendingUp, TrendingDown, DollarSign, Activity, Target, Zap, Clock, Shield } from "lucide-react";

export default function MetricCards({ data }) {
  if (!data) return null;

  const { current_price, next_day_predictions, company_info, ticker } = data;
  const lstmPred = next_day_predictions.lstm;
  const arimaPred = next_day_predictions.arima;

  // Determine sentiment
  const expectedChange = ((lstmPred - current_price) / current_price) * 100;
  const isPositive = expectedChange >= 0;
  
  // Format numbers safely
  const formatMoney = (val) => val != null ? `$${val.toFixed(2)}` : "N/A";
  const formatPercent = (val) => val != null ? `${val.toFixed(2)}%` : "N/A";
  const formatBigNumber = (val) => {
    if (val == null) return "N/A";
    if (val >= 1e12) return `$${(val / 1e12).toFixed(2)}T`;
    if (val >= 1e9) return `$${(val / 1e9).toFixed(2)}B`;
    if (val >= 1e6) return `$${(val / 1e6).toFixed(2)}M`;
    return formatMoney(val);
  };

  const cards = [
    {
      title: "Current Price",
      value: formatMoney(current_price),
      subtitle: ticker,
      icon: DollarSign,
      color: "text-sky-400",
      bgGlow: "bg-sky-500/10",
      borderGlow: "border-sky-500/20"
    },
    {
      title: "LSTM AI Target (1D)",
      value: formatMoney(lstmPred),
      subtitle: `Predicted Change: ${isPositive ? '+' : ''}${formatPercent(expectedChange)}`,
      icon: Target,
      color: isPositive ? "text-emerald-400 glow-green" : "text-red-400 glow-red",
      bgGlow: isPositive ? "bg-emerald-500/10" : "bg-red-500/10",
      borderGlow: isPositive ? "border-emerald-500/20" : "border-red-500/20",
      trendIcon: isPositive ? TrendingUp : TrendingDown
    },
    {
      title: "Market Capitalization",
      value: formatBigNumber(company_info?.market_cap),
      subtitle: company_info?.sector || "General Market",
      icon: Activity,
      color: "text-indigo-400",
      bgGlow: "bg-indigo-500/10",
      borderGlow: "border-indigo-500/20"
    },
    {
      title: "ARIMA Baseline (1D)",
      value: formatMoney(arimaPred),
      subtitle: "Statistical Forecast",
      icon: Shield,
      color: "text-purple-400",
      bgGlow: "bg-purple-500/10",
      borderGlow: "border-purple-500/20"
    }
  ];

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
      {cards.map((card, index) => {
        const Icon = card.icon;
        const TrendIcon = card.trendIcon;
        return (
          <motion.div
            key={index}
            whileHover={{ y: -5, scale: 1.02 }}
            transition={{ type: "spring", stiffness: 400, damping: 25 }}
            className={`terminal-card flex flex-col justify-between group overflow-hidden ${card.borderGlow}`}
          >
            {/* Ambient Background Glow */}
            <div className={`absolute -right-10 -top-10 w-32 h-32 rounded-full blur-3xl opacity-50 transition-all duration-500 group-hover:scale-150 ${card.bgGlow}`} />
            
            <div className="relative z-10 flex justify-between items-start mb-4">
              <div className="p-2 rounded-xl bg-white/5 border border-white/5 backdrop-blur-md">
                <Icon className={`h-5 w-5 ${card.color}`} />
              </div>
              {TrendIcon && (
                <div className={`flex items-center gap-1 text-[10px] font-black uppercase tracking-widest px-2 py-1 rounded bg-white/5 border border-white/5 ${card.color}`}>
                  <TrendIcon className="h-3 w-3" />
                  {isPositive ? 'BULL' : 'BEAR'}
                </div>
              )}
            </div>

            <div className="relative z-10">
              <h3 className="text-[11px] font-black text-slate-400 uppercase tracking-widest mb-1">{card.title}</h3>
              <div className="text-3xl font-black font-mono-numbers text-white tracking-tight drop-shadow-lg">
                {card.value}
              </div>
              <p className="text-xs text-slate-400 mt-2 font-medium flex items-center gap-1.5">
                {card.subtitle}
              </p>
            </div>
          </motion.div>
        );
      })}
    </div>
  );
}
