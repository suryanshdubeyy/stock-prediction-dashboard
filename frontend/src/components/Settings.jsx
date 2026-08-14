import React, { useState } from "react";
import { motion } from "framer-motion";
import { Bell, Key, Shield, User, Activity } from "lucide-react";

export default function Settings() {
  const [pushNotifs, setPushNotifs] = useState(true);
  const [emailAlerts, setEmailAlerts] = useState(false);
  const [autoRefresh, setAutoRefresh] = useState(true);

  const containerVariants = {
    hidden: { opacity: 0 },
    show: { opacity: 1, transition: { staggerChildren: 0.1 } }
  };
  const itemVariants = {
    hidden: { opacity: 0, y: 10 },
    show: { opacity: 1, y: 0, transition: { type: "spring", stiffness: 350, damping: 25 } }
  };

  const Toggle = ({ enabled, onChange }) => (
    <div 
      className={`w-12 h-6 flex items-center rounded-full p-1 cursor-pointer transition-colors border ${enabled ? 'bg-sky-500/20 border-sky-500/50' : 'bg-white/5 border-white/10'}`}
      onClick={() => onChange(!enabled)}
    >
      <motion.div 
        layout
        className={`w-4 h-4 rounded-full shadow-sm ${enabled ? 'bg-sky-400 glow-blue' : 'bg-slate-500'}`}
        animate={{ x: enabled ? 24 : 0 }}
        transition={{ type: "spring", stiffness: 500, damping: 30 }}
      />
    </div>
  );

  return (
    <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} className="w-full max-w-4xl">
      
      <div className="mb-10">
        <h2 className="text-3xl font-black text-white tracking-tight mb-2">Preferences</h2>
        <p className="text-slate-400 text-sm font-medium">Manage your settings and API integrations.</p>
      </div>

      <motion.div variants={containerVariants} initial="hidden" animate="show" className="space-y-8">
        
        {/* Profile Section */}
        <motion.div variants={itemVariants} className="terminal-card bg-slate-900/40 p-8 border-white/5">
          <h3 className="text-sm font-black text-white flex items-center gap-2 mb-6 border-b border-white/10 pb-4 uppercase tracking-widest">
            <User className="h-4 w-4 text-indigo-400" />
            Profile Information
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
            <div>
              <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2">Display Name</label>
              <input type="text" defaultValue="Pro Trader" className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white font-bold focus:outline-none focus:border-indigo-500/50 focus:bg-indigo-500/5 focus:ring-1 focus:ring-indigo-500/50 transition-all backdrop-blur-md" />
            </div>
            <div>
              <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2">Email Address</label>
              <input type="email" defaultValue="user@example.com" className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white font-bold focus:outline-none focus:border-indigo-500/50 focus:bg-indigo-500/5 focus:ring-1 focus:ring-indigo-500/50 transition-all backdrop-blur-md" />
            </div>
          </div>
        </motion.div>

        {/* Preferences Section */}
        <motion.div variants={itemVariants} className="terminal-card bg-slate-900/40 p-8 border-white/5">
          <h3 className="text-sm font-black text-white flex items-center gap-2 mb-6 border-b border-white/10 pb-4 uppercase tracking-widest">
            <Activity className="h-4 w-4 text-emerald-400" />
            Dashboard Behaviors
          </h3>
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="font-bold text-slate-300 text-sm">Push Notifications</p>
                <p className="text-[11px] text-slate-500 mt-1 font-medium">Receive browser alerts for significant price movements.</p>
              </div>
              <Toggle enabled={pushNotifs} onChange={setPushNotifs} />
            </div>
            <div className="flex items-center justify-between">
              <div>
                <p className="font-bold text-slate-300 text-sm">Email Alerts</p>
                <p className="text-[11px] text-slate-500 mt-1 font-medium">Get daily summaries of your watchlist performance.</p>
              </div>
              <Toggle enabled={emailAlerts} onChange={setEmailAlerts} />
            </div>
            <div className="flex items-center justify-between">
              <div>
                <p className="font-bold text-slate-300 text-sm">Auto-Refresh Market Data</p>
                <p className="text-[11px] text-slate-500 mt-1 font-medium">Automatically poll the FastAPI backend every 60 seconds.</p>
              </div>
              <Toggle enabled={autoRefresh} onChange={setAutoRefresh} />
            </div>
          </div>
        </motion.div>

        {/* Integrations Section */}
        <motion.div variants={itemVariants} className="terminal-card bg-slate-900/40 p-8 border-white/5">
          <h3 className="text-sm font-black text-white flex items-center gap-2 mb-6 border-b border-white/10 pb-4 uppercase tracking-widest">
            <Key className="h-4 w-4 text-amber-400" />
            API Integrations
          </h3>
          <div>
            <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2">Alpha Vantage API Key (Mock)</label>
            <div className="flex gap-4">
              <input type="password" defaultValue="************************" className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white font-mono-numbers focus:outline-none focus:border-amber-500/50 focus:bg-amber-500/5 focus:ring-1 focus:ring-amber-500/50 transition-all backdrop-blur-md" />
              <button className="px-6 py-3 bg-white/10 hover:bg-white/20 border border-white/10 text-white font-black uppercase tracking-widest text-xs rounded-xl transition-colors">Update</button>
            </div>
            <p className="text-[10px] text-slate-500 mt-3 flex items-center gap-1.5 font-bold uppercase tracking-wider">
              <Shield className="h-3 w-3 text-emerald-400" />
              Your keys are encrypted locally and never sent to our servers.
            </p>
          </div>
        </motion.div>

      </motion.div>
    </motion.div>
  );
}
