import React, { useState } from "react";
import { ResponsiveContainer, ComposedChart, Line, Area, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend } from "recharts";
import { Maximize2, Minimize2, Settings, Eye } from "lucide-react";

export default function MainChart({ data }) {
  const [mode, setMode] = useState("forecast"); // 'forecast' or 'backtest'
  
  if (!data) return null;
  
  const { dates, actual_prices, next_day_predictions, test_set, current_price, indicators } = data;
  const volumeData = indicators?.volume || [];

  // Reconstruct charting array
  const chartData = [];
  
  // 1. Add historical actual prices
  for (let i = 0; i < dates.length; i++) {
    chartData.push({
      date: dates[i],
      actual: actual_prices[i],
      volume: volumeData[i] || 0,
    });
  }

  if (mode === "backtest" && test_set) {
    const testDates = test_set.dates;
    const testPreds = test_set.lstm_predictions;
    for (let i = 0; i < testDates.length; i++) {
      const existing = chartData.find((d) => d.date === testDates[i]);
      if (existing) {
        existing.backtest_pred = testPreds[i];
      }
    }
  }

  if (mode === "forecast" && next_day_predictions) {
    const lastDate = new Date(dates[dates.length - 1]);
    lastDate.setDate(lastDate.getDate() + 1);
    const nextDateStr = lastDate.toISOString().split("T")[0];

    chartData.push({
      date: nextDateStr,
      forecast_lstm: next_day_predictions.lstm,
      isPrediction: true,
    });

    const lastHistorical = chartData[chartData.length - 2];
    if (lastHistorical) {
      lastHistorical.forecast_lstm = lastHistorical.actual;
    }
  }

  // Calculate Y-axis domain
  const allPrices = chartData.flatMap(d => [d.actual, d.backtest_pred, d.forecast_lstm]).filter(Boolean);
  const minPrice = Math.min(...allPrices);
  const maxPrice = Math.max(...allPrices);
  const yPadding = (maxPrice - minPrice) * 0.1;

  const CustomTooltip = ({ active, payload, label }) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-slate-900/80 backdrop-blur-xl border border-white/10 rounded-2xl p-4 shadow-2xl">
          <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2 border-b border-white/5 pb-2">{label}</p>
          {payload.map((entry, index) => (
            <div key={index} className="flex items-center gap-3 mt-1.5">
              <div className="w-2 h-2 rounded-full" style={{ backgroundColor: entry.color }} />
              <span className="text-xs font-semibold text-slate-300 capitalize">{entry.name}:</span>
              <span className="text-sm font-mono-numbers font-bold text-white drop-shadow-md">
                {entry.name === "Volume" 
                  ? entry.value.toLocaleString()
                  : `$${entry.value.toFixed(2)}`
                }
              </span>
            </div>
          ))}
        </div>
      );
    }
    return null;
  };

  return (
    <div className="terminal-card bg-slate-900/40 p-6 border-white/5 flex flex-col h-[600px] relative overflow-hidden group">
      
      {/* Background Ambient Glow */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[80%] h-[80%] bg-sky-500/5 blur-[120px] rounded-full pointer-events-none" />

      <div className="relative z-10 flex flex-col sm:flex-row sm:items-center justify-between mb-8 gap-4 border-b border-white/5 pb-4">
        <div>
          <h2 className="text-lg font-black text-white flex items-center gap-2 tracking-tight">
            <Eye className="h-5 w-5 text-sky-400 glow-blue" />
            Predictive Price Action
          </h2>
          <p className="text-xs text-slate-400 mt-1 font-medium">Deep Learning LSTM Projection Model</p>
        </div>

        <div className="flex items-center gap-2">
          <div className="flex bg-white/5 border border-white/10 rounded-xl p-1 backdrop-blur-md">
            <button
              onClick={() => setMode("forecast")}
              className={`px-4 py-1.5 rounded-lg text-[10px] font-black uppercase tracking-widest transition-all ${
                mode === "forecast" ? "bg-sky-500 text-white shadow-[0_0_15px_rgba(56,189,248,0.3)] border border-sky-400/50" : "text-slate-400 hover:text-white"
              }`}
            >
              Live Forecast
            </button>
            <button
              onClick={() => setMode("backtest")}
              className={`px-4 py-1.5 rounded-lg text-[10px] font-black uppercase tracking-widest transition-all ${
                mode === "backtest" ? "bg-indigo-500 text-white shadow-[0_0_15px_rgba(99,102,241,0.3)] border border-indigo-400/50" : "text-slate-400 hover:text-white"
              }`}
            >
              Backtest Fit
            </button>
          </div>
          <button className="h-8 w-8 flex items-center justify-center rounded-xl bg-white/5 border border-white/10 text-slate-400 hover:text-white hover:bg-white/10 transition-colors">
            <Maximize2 className="h-4 w-4" />
          </button>
        </div>
      </div>

      <div className="relative z-10 flex-1 min-h-0 w-full">
        {/* SVG Filter for Neon Glow */}
        <svg style={{ height: 0, width: 0, position: 'absolute' }}>
          <defs>
            <filter id="glow-sky">
              <feGaussianBlur stdDeviation="4" result="coloredBlur"/>
              <feMerge>
                <feMergeNode in="coloredBlur"/>
                <feMergeNode in="SourceGraphic"/>
              </feMerge>
            </filter>
            <filter id="glow-emerald">
              <feGaussianBlur stdDeviation="5" result="coloredBlur"/>
              <feMerge>
                <feMergeNode in="coloredBlur"/>
                <feMergeNode in="SourceGraphic"/>
              </feMerge>
            </filter>
            <linearGradient id="areaGradient" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#38bdf8" stopOpacity={0.2}/>
              <stop offset="95%" stopColor="#38bdf8" stopOpacity={0}/>
            </linearGradient>
          </defs>
        </svg>

        <ResponsiveContainer width="100%" height="100%">
          <ComposedChart data={chartData} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" vertical={false} />
            <XAxis 
              dataKey="date" 
              stroke="rgba(255,255,255,0.2)" 
              tick={{ fill: 'rgba(255,255,255,0.4)', fontSize: 10, fontFamily: 'monospace' }}
              tickMargin={10}
              minTickGap={30}
            />
            <YAxis 
              yAxisId="price"
              domain={[Math.max(0, minPrice - yPadding), maxPrice + yPadding]}
              stroke="rgba(255,255,255,0.2)"
              tick={{ fill: 'rgba(255,255,255,0.4)', fontSize: 10, fontFamily: 'monospace' }}
              tickFormatter={(val) => `$${val.toFixed(0)}`}
              width={60}
              orientation="right"
            />
            <YAxis 
              yAxisId="volume" 
              orientation="left" 
              hide={true} 
            />
            
            <Tooltip content={<CustomTooltip />} cursor={{ stroke: 'rgba(255,255,255,0.1)', strokeWidth: 1, strokeDasharray: '4 4' }} />
            
            <Legend 
              verticalAlign="top" 
              height={36} 
              iconType="circle"
              wrapperStyle={{ fontSize: '11px', fontWeight: 'bold', color: 'rgba(255,255,255,0.6)', letterSpacing: '0.1em', textTransform: 'uppercase' }}
            />

            {/* Volume Bar - rendered first so it's in background */}
            <Bar 
              yAxisId="volume"
              dataKey="volume" 
              name="Volume" 
              fill="rgba(255,255,255,0.05)" 
              barSize={10}
            />

            {/* Actual Price Area/Line */}
            <Area 
              yAxisId="price"
              type="monotone" 
              dataKey="actual" 
              name="Actual Price" 
              stroke="#38bdf8" 
              strokeWidth={2}
              fillOpacity={1} 
              fill="url(#areaGradient)" 
              dot={false}
              activeDot={{ r: 6, fill: '#38bdf8', stroke: '#fff', strokeWidth: 2 }}
              style={{ filter: "url(#glow-sky)" }}
            />

            {/* Forecast Prediction (LSTM) */}
            {mode === "forecast" && (
              <Line
                yAxisId="price"
                type="monotone"
                dataKey="forecast_lstm"
                name="AI Prediction (Tomorrow)"
                stroke="#10b981"
                strokeWidth={3}
                strokeDasharray="5 5"
                dot={{ r: 4, fill: '#10b981', strokeWidth: 0 }}
                activeDot={{ r: 8, fill: '#10b981', stroke: '#fff', strokeWidth: 2 }}
                style={{ filter: "url(#glow-emerald)" }}
              />
            )}

            {/* Backtest Prediction */}
            {mode === "backtest" && (
              <Line
                yAxisId="price"
                type="monotone"
                dataKey="backtest_pred"
                name="Backtest (LSTM)"
                stroke="#8b5cf6"
                strokeWidth={2}
                dot={false}
                activeDot={{ r: 4, fill: '#8b5cf6' }}
              />
            )}
          </ComposedChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
