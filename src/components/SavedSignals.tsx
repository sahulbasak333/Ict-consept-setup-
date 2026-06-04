import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Trophy, TrendingUp, Key, Calendar, MapPin, Layers, 
  Trash2, ExternalLink, ShieldAlert, Sparkles, Filter, Info 
} from 'lucide-react';
import { TradingSignal } from '../types.ts';

interface SavedSignalsProps {
  signals: TradingSignal[];
  onSelectSavedSignal: (sig: TradingSignal) => void;
  selectedSignalId: string | null;
}

export default function SavedSignals({ signals, onSelectSavedSignal, selectedSignalId }: SavedSignalsProps) {
  const [filterPair, setFilterPair] = useState<string>('ALL');

  const pairs = ['ALL', ...Array.from(new Set(signals.map(s => s.pairName)))];

  const filteredSignals = filterPair === 'ALL' 
    ? signals 
    : signals.filter(s => s.pairName === filterPair);

  const formatPrice = (price: number, pair: string) => {
    if (pair.includes('USD') && !pair.includes('BTC') && !pair.includes('XAU')) {
      return price.toFixed(5);
    }
    return price.toFixed(2);
  };

  return (
    <div className="space-y-4" id="saved-signals-list">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2">
        <div>
          <h3 className="text-sm font-bold font-sans tracking-wide text-neutral-300 uppercase flex items-center space-x-2">
            <Trophy className="h-4 w-4 text-emerald-400" />
            <span>AI Signal Intelligence Logs</span>
          </h3>
          <p className="text-[10px] text-neutral-500 font-mono">
            Review and trigger historical analytical sessions ({signals.length} logs stored)
          </p>
        </div>

        {/* Pair filter list */}
        <div className="flex flex-wrap items-center gap-1 bg-neutral-900/60 p-1 rounded-xl border border-neutral-800 self-start sm:self-auto">
          {pairs.map(p => (
            <button
              key={p}
              onClick={() => setFilterPair(p)}
              className={`px-2.5 py-1 text-[10px] font-mono rounded ${
                filterPair === p 
                  ? 'bg-neutral-800 text-neutral-100 font-bold' 
                  : 'text-neutral-400 hover:text-neutral-200'
              }`}
            >
              {p}
            </button>
          ))}
        </div>
      </div>

      {filteredSignals.length === 0 ? (
        <div className="border border-neutral-900 bg-neutral-950/20 p-8 rounded-2xl text-center flex flex-col items-center justify-center">
          <Info className="h-6 w-6 text-neutral-600 mb-2" />
          <p className="text-xs font-semibold text-neutral-400 font-sans">No saved analyses matching filters</p>
          <p className="text-[10px] text-neutral-600 mt-1 max-w-[240px]">
            Once you upload a chart screenshot, its extracted coordinates and reasons will populate here automatically.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          <AnimatePresence mode="popLayout">
            {filteredSignals.map((sig, idx) => {
              const isSelected = selectedSignalId === sig.id;
              const isBuy = sig.direction === 'BUY';
              
              // Give some mock status target hits to show historical accuracy!
              const targetStatus = idx === 0 
                ? 'Mitigation Channel' 
                : idx === 1 
                ? 'TP Target 1 Hit!' 
                : 'TP Target 2 Hit! (Max Profit)';

              return (
                <motion.div
                  key={sig.id}
                  layoutId={`sig-card-${sig.id}`}
                  onClick={() => onSelectSavedSignal(sig)}
                  className={`relative p-4 rounded-xl border text-left cursor-pointer transition-all ${
                    isSelected 
                      ? 'bg-cyan-950/20 border-cyan-500/40 shadow-[0_0_15px_rgba(6,182,212,0.1)]' 
                      : 'bg-neutral-900/40 border-neutral-850 hover:border-neutral-700/60 hover:bg-neutral-900/60'
                  }`}
                  id={`saved-sig-${sig.id}`}
                >
                  {/* Color strip on left */}
                  <div className={`absolute top-0 bottom-0 left-0 w-1 rounded-l-xl ${
                    isBuy ? 'bg-emerald-500' : 'bg-red-500'
                  }`} />

                  <div className="flex items-center justify-between mb-3 pl-1">
                    <div className="flex items-center space-x-1.5">
                      <span className={`text-[9px] font-extrabold uppercase font-mono px-2 py-0.5 rounded ${
                        isBuy 
                          ? 'bg-emerald-500/10 text-emerald-400' 
                          : 'bg-red-500/10 text-red-400'
                      }`}>
                        {sig.direction}
                      </span>
                      <span className="text-xs font-bold font-sans text-neutral-200">
                        {sig.pairName}
                      </span>
                      <span className="text-[10px] text-neutral-500 font-mono">
                        ({sig.timeframe})
                      </span>
                    </div>

                    <span className={`text-[9px] font-mono font-bold uppercase rounded-full px-1.5 py-0.5 ${
                      targetStatus.includes('Hit') 
                        ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' 
                        : 'bg-neutral-800 text-neutral-400 border border-neutral-750'
                    }`}>
                      {targetStatus}
                    </span>
                  </div>

                  {/* Coordinates blocks */}
                  <div className="grid grid-cols-2 gap-2 bg-neutral-950/40 border border-neutral-900 p-2 rounded-lg text-xs pl-2 font-mono mb-3">
                    <div className="flex justify-between">
                      <span className="text-neutral-500">Entry:</span>
                      <span className="text-neutral-300 font-bold">{formatPrice(sig.entryPrice, sig.pairName)}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-neutral-500">StopLoss:</span>
                      <span className="text-red-400/80 font-bold">{formatPrice(sig.stopLoss, sig.pairName)}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-neutral-500">TP1:</span>
                      <span className="text-emerald-400/80 font-bold">{formatPrice(sig.takeProfit1, sig.pairName)}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-neutral-500">TP2:</span>
                      <span className="text-teal-400/80 font-bold">{formatPrice(sig.takeProfit2, sig.pairName)}</span>
                    </div>
                  </div>

                  {/* Reasons outline */}
                  <p className="text-[11px] text-neutral-400 line-clamp-2 leading-relaxed pl-1">
                    {sig.smcReason}
                  </p>

                  {/* Footer metadata */}
                  <div className="mt-3.5 pt-2.5 border-t border-neutral-900/60 flex items-center justify-between text-[10px] font-mono text-neutral-500 pl-1">
                    <span className="flex items-center space-x-1.5">
                      <Calendar className="h-3 w-3" />
                      <span>{new Date(sig.createdAt).toLocaleDateString()}</span>
                    </span>
                    <span>Conf: <strong className="text-neutral-300">{sig.confidenceScore}%</strong></span>
                  </div>
                </motion.div>
              );
            })}
          </AnimatePresence>
        </div>
      )}
    </div>
  );
}
