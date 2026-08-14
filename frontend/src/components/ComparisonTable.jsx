import React from "react";
import { Table, Shield, Sparkles } from "lucide-react";

export default function ComparisonTable({ data }) {
  if (!data) return null;

  const { metrics } = data;
  const lstm = metrics.lstm;
  const arima = metrics.arima;

  const formatVal = (val) => val.toLocaleString(undefined, { minimumFractionDigits: 4, maximumFractionDigits: 4 });
  const formatSecs = (val) => `${val.toFixed(3)}s`;

  const rmseWinner = lstm.rmse < arima.rmse ? "lstm" : "arima";
  const maeWinner = lstm.mae < arima.mae ? "lstm" : "arima";
  const timeWinner = lstm.training_time < arima.training_time ? "lstm" : "arima";

  return (
    <div className="terminal-card bg-slate-900/40 p-6 border-white/5 flex flex-col h-full">
      <h2 className="text-sm font-black text-white flex items-center gap-2 mb-6 uppercase tracking-widest">
        <Table className="h-4 w-4 text-emerald-400" />
        Model Evaluation
      </h2>

      <div className="overflow-x-auto rounded-2xl glass-panel border border-white/5">
        <table className="w-full text-left border-collapse font-mono-numbers text-xs">
          <thead>
            <tr className="bg-white/5 border-b border-white/10 text-slate-400 font-black uppercase tracking-widest">
              <th className="py-4 px-5">Architecture</th>
              <th className="py-4 px-5">RMSE</th>
              <th className="py-4 px-5">MAE</th>
              <th className="py-4 px-5">Time</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-white/5 text-slate-300 font-medium">
            <tr className="hover:bg-white/5 transition-colors">
              <td className="py-4 px-5 font-sans font-bold flex items-center gap-2 text-emerald-400 glow-green">
                <Sparkles className="h-3.5 w-3.5" /> LSTM
              </td>
              <td className="py-4 px-5">
                <span className={`px-2 py-1 rounded-md ${rmseWinner === "lstm" ? "bg-emerald-500/20 text-emerald-300 border border-emerald-500/30" : "text-slate-500"}`}>
                  {formatVal(lstm.rmse)}
                </span>
              </td>
              <td className="py-4 px-5">
                <span className={`px-2 py-1 rounded-md ${maeWinner === "lstm" ? "bg-emerald-500/20 text-emerald-300 border border-emerald-500/30" : "text-slate-500"}`}>
                  {formatVal(lstm.mae)}
                </span>
              </td>
              <td className={`py-4 px-5 ${timeWinner === "lstm" ? "text-slate-200 font-bold" : "text-slate-500"}`}>
                {formatSecs(lstm.training_time)}
              </td>
            </tr>

            <tr className="hover:bg-white/5 transition-colors">
              <td className="py-4 px-5 font-sans font-bold flex items-center gap-2 text-purple-400">
                <Shield className="h-3.5 w-3.5" /> ARIMA
              </td>
              <td className="py-4 px-5">
                <span className={`px-2 py-1 rounded-md ${rmseWinner === "arima" ? "bg-emerald-500/20 text-emerald-300 border border-emerald-500/30" : "text-slate-500"}`}>
                  {formatVal(arima.rmse)}
                </span>
              </td>
              <td className="py-4 px-5">
                <span className={`px-2 py-1 rounded-md ${maeWinner === "arima" ? "bg-emerald-500/20 text-emerald-300 border border-emerald-500/30" : "text-slate-500"}`}>
                  {formatVal(arima.mae)}
                </span>
              </td>
              <td className={`py-4 px-5 ${timeWinner === "arima" ? "text-slate-200 font-bold" : "text-slate-500"}`}>
                {formatSecs(arima.training_time)}
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  );
}
