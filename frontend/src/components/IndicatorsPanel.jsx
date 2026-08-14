import React from "react";
import { ResponsiveContainer, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend } from "recharts";
import { Activity } from "lucide-react";

export default function IndicatorsPanel({ data }) {
  if (!data || !data.indicators) return null;

  const { dates, indicators } = data;
  const { rsi = [], macd = [], macd_signal = [] } = indicators;

  // Construct chart data
  const chartData = [];
  for (let i = 0; i < dates.length; i++) {
    chartData.push({
      date: dates[i],
      rsi: rsi[i] !== null ? rsi[i] : undefined,
      macd: macd[i] !== null ? macd[i] : undefined,
      signal: macd_signal[i] !== null ? macd_signal[i] : undefined,
    });
  }

  const CustomTooltip = ({ active, payload, label }) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-slate-900/80 backdrop-blur-xl border border-white/10 rounded-xl p-3 shadow-2xl">
          <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2">{label}</p>
          {payload.map((entry, index) => (
            <div key={index} className="flex items-center gap-2 mt-1">
              <div className="w-1.5 h-1.5 rounded-full" style={{ backgroundColor: entry.color }} />
              <span className="text-[11px] font-bold text-slate-300">{entry.name}:</span>
              <span className="text-[11px] font-mono-numbers font-bold text-white">{entry.value.toFixed(2)}</span>
            </div>
          ))}
        </div>
      );
    }
    return null;
  };

  return (
    <div className="terminal-card bg-slate-900/40 p-6 border-white/5 flex flex-col h-full">
      <h2 className="text-sm font-black text-white flex items-center gap-2 mb-6 uppercase tracking-widest">
        <Activity className="h-4 w-4 text-purple-400" />
        Technical Momentum
      </h2>

      <div className="flex-1 min-h-[250px] relative">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={chartData} margin={{ top: 5, right: 0, left: -20, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" vertical={false} />
            <XAxis dataKey="date" hide={true} />
            <YAxis yAxisId="rsi" domain={[0, 100]} stroke="rgba(255,255,255,0.1)" tick={{ fill: 'rgba(255,255,255,0.3)', fontSize: 10, fontFamily: 'monospace' }} />
            <YAxis yAxisId="macd" orientation="right" hide={true} />
            
            <Tooltip content={<CustomTooltip />} cursor={{ stroke: 'rgba(255,255,255,0.1)' }} />
            <Legend wrapperStyle={{ fontSize: '10px', fontWeight: 'bold', color: 'rgba(255,255,255,0.5)', textTransform: 'uppercase' }} />

            {/* Overbought/Oversold reference lines for RSI */}
            <CartesianGrid yAxisId="rsi" horizontal={true} vertical={false} stroke="rgba(239, 68, 68, 0.2)" strokeDasharray="5 5" horizontalPoints={[30, 70]} />

            <Line yAxisId="rsi" type="monotone" dataKey="rsi" name="RSI (14)" stroke="#38bdf8" strokeWidth={2} dot={false} activeDot={{ r: 4, fill: '#38bdf8' }} />
            <Line yAxisId="macd" type="monotone" dataKey="macd" name="MACD" stroke="#c084fc" strokeWidth={2} dot={false} activeDot={{ r: 4, fill: '#c084fc' }} />
            <Line yAxisId="macd" type="monotone" dataKey="signal" name="Signal" stroke="#f472b6" strokeWidth={1} strokeDasharray="3 3" dot={false} />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
