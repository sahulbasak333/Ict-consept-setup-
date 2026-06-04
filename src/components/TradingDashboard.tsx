import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  TrendingUp, TrendingDown, Eye, Activity, ChartColumnIncreasing, Sparkles, 
  RefreshCw, DollarSign, Wallet, Crosshair, HelpCircle, Layers, CheckCircle2 
} from 'lucide-react';
import { WatchlistItem, Timeframe } from '../types.ts';

interface TradingDashboardProps {
  onSelectPair?: (pair: string) => void;
  selectedPair: string;
  timeframe: Timeframe;
  onSelectTimeframe: (tf: Timeframe) => void;
}

export default function TradingDashboard({ onSelectPair, selectedPair, timeframe, onSelectTimeframe }: TradingDashboardProps) {
  const [watchlist, setWatchlist] = useState<WatchlistItem[]>([
    { pair: 'EURUSD', price: 1.08422, changePercent: 0.12, high: 1.08650, low: 1.08110, type: 'forex' },
    { pair: 'GBPUSD', price: 1.27154, changePercent: -0.05, high: 1.27420, low: 1.26910, type: 'forex' },
    { pair: 'XAUUSD', price: 2320.45, changePercent: 0.64, high: 2335.00, low: 2314.50, type: 'forex' },
    { pair: 'BTCUSD', price: 67452.20, changePercent: -1.34, high: 68620.00, low: 67110.00, type: 'crypto' },
    { pair: 'ETHUSD', price: 3482.15, changePercent: -2.11, high: 3590.00, low: 3455.00, type: 'crypto' },
    { pair: 'SOLUSD', price: 145.65, changePercent: 3.42, high: 148.20, low: 140.50, type: 'crypto' },
  ]);

  const [tickTracker, setTickTracker] = useState<Record<string, 'up' | 'down' | 'steady'>>({});
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [hoveredCandle, setHoveredCandle] = useState<any | null>(null);
  const [showHelpers, setShowHelpers] = useState(true);

  // Live currency price simulator
  useEffect(() => {
    const timer = setInterval(() => {
      setWatchlist(prev => {
        const updatedTrackers: Record<string, 'up' | 'down' | 'steady'> = {};
        const nextList = prev.map(item => {
          const isVolatile = item.pair.includes('BTC') || item.pair.includes('ETH') || item.pair.includes('SOL');
          const tickSize = isVolatile ? (Math.random() * 20 - 10) : (Math.random() * 0.00020 - 0.00010);
          const oldPrice = item.price;
          const nextPrice = Math.max(0.00001, item.price + tickSize);
          
          updatedTrackers[item.pair] = nextPrice > oldPrice ? 'up' : (nextPrice < oldPrice ? 'down' : 'steady');

          const deltaPercent = (tickSize / item.price) * 100;
          return {
            ...item,
            price: Number(nextPrice.toFixed(isVolatile ? 2 : 5)),
            changePercent: Number((item.changePercent + deltaPercent).toFixed(2)),
            high: Number((nextPrice > item.high ? nextPrice : item.high).toFixed(isVolatile ? 2 : 5)),
            low: Number((nextPrice < item.low ? nextPrice : item.low).toFixed(isVolatile ? 2 : 5)),
          };
        });
        setTickTracker(updatedTrackers);
        return nextList;
      });
    }, 3000);

    return () => clearInterval(timer);
  }, []);

  // Custom Candlestick Generator
  const generateMarketCandles = (pair: string, tf: Timeframe) => {
    const candlesCount = 20;
    const list: any[] = [];
    let startVal = 1.0800;
    if (pair === 'GBPUSD') startVal = 1.2700;
    if (pair === 'XAUUSD') startVal = 2315.00;
    if (pair === 'BTCUSD') startVal = 67500.00;
    if (pair === 'ETHUSD') startVal = 3500.00;
    if (pair === 'SOLUSD') startVal = 142.00;

    let currentVal = startVal;
    for (let i = 0; i < candlesCount; i++) {
      const isUp = i % 4 !== 0; // standard mock wave
      const waveOffset = Math.sin(i / 2) * (startVal * 0.003); // wave movement
      const open = currentVal;
      const close = currentVal + (isUp ? 1 : -1) * (startVal * 0.0012) + waveOffset;
      const bodyLow = Math.min(open, close);
      const bodyHigh = Math.max(open, close);
      const high = bodyHigh + (Math.random() * (startVal * 0.001));
      const low = bodyLow - (Math.random() * (startVal * 0.001));
      
      list.push({ open, close, high, low, id: i });
      currentVal = close;
    }
    return list;
  };

  const candles = generateMarketCandles(selectedPair, timeframe);

  // Render Premium TradingView style canvas
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Responsive sizing
    const dpr = window.devicePixelRatio || 1;
    const rect = canvas.getBoundingClientRect();
    canvas.width = rect.width * dpr;
    canvas.height = rect.height * dpr;
    ctx.scale(dpr, dpr);

    const width = rect.width;
    const height = rect.height;

    // Clear background (glass darker tone)
    ctx.fillStyle = '#0a0a0a';
    ctx.fillRect(0, 0, width, height);

    // Draw Gridlines
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.03)';
    ctx.lineWidth = 1;
    // Horizontal lines
    for (let y = 30; y < height; y += 40) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(width, y);
      ctx.stroke();
    }
    // Vertical lines
    for (let x = 40; x < width; x += 60) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, height);
      ctx.stroke();
    }

    // Determine scale values
    const highs = candles.map(c => c.high);
    const lows = candles.map(c => c.low);
    const maxVal = Math.max(...highs);
    const minVal = Math.min(...lows);
    const range = maxVal - minVal;

    const translateValToY = (val: number) => {
      // Keep 15% margin
      const margin = height * 0.15;
      const chartHeight = height - (margin * 2);
      return height - margin - ((val - minVal) / range) * chartHeight;
    };

    const cWidth = 14;
    const cGap = 8;
    const startX = width - (candles.length * (cWidth + cGap)) - 30;

    // Draw Order Blocks (OB) & Fair Value Gap (FVG) background boxes to represent SMC concepts
    // Bullish OB Highlight (near lower ranges)
    const obY1 = translateValToY(minVal + range * 0.22);
    const obY2 = translateValToY(minVal);
    ctx.fillStyle = 'rgba(6, 182, 212, 0.08)'; // Cyan transparent for Bullish OB
    ctx.fillRect(startX - 20, Math.min(obY1, obY2), width * 0.6, Math.abs(obY1 - obY2));
    ctx.strokeStyle = 'rgba(6, 182, 212, 0.3)';
    ctx.setLineDash([4, 4]);
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(startX - 20, obY1);
    ctx.lineTo(width, obY1);
    ctx.stroke();
    ctx.fillStyle = 'rgba(6, 182, 212, 0.7)';
    ctx.font = '10px monospace';
    ctx.fillText('H1 Bullish Order Block (OB)', startX + 10, obY1 - 4);

    // Fair Value Gap (FVG) Highlight (middle range)
    const fvgY1 = translateValToY(minVal + range * 0.60);
    const fvgY2 = translateValToY(minVal + range * 0.52);
    ctx.fillStyle = 'rgba(234, 179, 8, 0.06)'; // Yellow transparent for FVG
    ctx.fillRect(startX + 80, Math.min(fvgY1, fvgY2), width * 0.4, Math.abs(fvgY1 - fvgY2));
    ctx.strokeStyle = 'rgba(234, 179, 8, 0.2)';
    ctx.beginPath();
    ctx.moveTo(startX + 80, fvgY1);
    ctx.lineTo(width, fvgY1);
    ctx.stroke();
    ctx.fillStyle = 'rgba(234, 179, 8, 0.7)';
    ctx.fillText('Unresolved FVG Gap', startX + 90, fvgY1 - 4);

    // Reset line dash
    ctx.setLineDash([]);

    // Draw Candlesticks
    candles.forEach((candle, idx) => {
      const x = startX + idx * (cWidth + cGap);
      const isUp = candle.close >= candle.open;
      const oY = translateValToY(candle.open);
      const cY = translateValToY(candle.close);
      const hY = translateValToY(candle.high);
      const lY = translateValToY(candle.low);
      const bodyHeight = Math.max(1.5, Math.abs(cY - oY));

      // Wick (high/low)
      ctx.strokeStyle = isUp ? '#10b981' : '#ef4444';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(x + cWidth / 2, hY);
      ctx.lineTo(x + cWidth / 2, lY);
      ctx.stroke();

      // Body
      ctx.fillStyle = isUp ? 'rgba(16, 185, 129, 0.85)' : 'rgba(239, 68, 68, 0.85)';
      ctx.strokeStyle = isUp ? '#10b981' : '#ef4444';
      ctx.lineWidth = 1;
      ctx.fillRect(x, Math.min(oY, cY), cWidth, bodyHeight);
      ctx.strokeRect(x, Math.min(oY, cY), cWidth, bodyHeight);
    });

    // Draw Market Structure Annotations: BOS & CHOCH
    // Break of Structure (BOS Line over high candle)
    const swingHighIdx = 12;
    const bosPrice = candles[swingHighIdx].high;
    const bosY = translateValToY(bosPrice);
    ctx.strokeStyle = '#22d3ee'; // Elegant cyan for BOS
    ctx.lineWidth = 1.5;
    ctx.setLineDash([5, 3]);
    ctx.beginPath();
    ctx.moveTo(startX + swingHighIdx * (cWidth + cGap) - 5, bosY);
    ctx.lineTo(startX + (swingHighIdx + 6) * (cWidth + cGap), bosY);
    ctx.stroke();
    
    // Annotate BOS
    ctx.fillStyle = '#22d3ee';
    ctx.font = 'bold 9px system-ui';
    ctx.fillText('BOS ➔', startX + (swingHighIdx + 3) * (cWidth + cGap), bosY - 4);

    // CHOCH (Change of Character over Swing Low)
    const swingLowIdx = 4;
    const chochPrice = candles[swingLowIdx].low;
    const chochY = translateValToY(chochPrice);
    ctx.strokeStyle = '#10b981'; // Emerald/green
    ctx.lineWidth = 1.25;
    ctx.setLineDash([2, 2]);
    ctx.beginPath();
    ctx.moveTo(startX + swingLowIdx * (cWidth + cGap) - 5, chochY);
    ctx.lineTo(startX + (swingLowIdx + 7) * (cWidth + cGap), chochY);
    ctx.stroke();
    
    ctx.fillStyle = '#10b981';
    ctx.fillText('CHOCH 🗲', startX + (swingLowIdx + 2) * (cWidth + cGap), chochY + 11);

    // Reset Line Dash for general labels
    ctx.setLineDash([]);

    // Draw Liquidity Sweeps
    const sweepIdx = 10;
    const sweepX = startX + sweepIdx * (cWidth + cGap) + cWidth / 2;
    const sweepY = translateValToY(candles[sweepIdx].low);
    ctx.fillStyle = '#f43f5e'; // Rose pink for Liquidity Sweeps
    ctx.beginPath();
    ctx.arc(sweepX, sweepY, 4, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 0.5;
    ctx.stroke();
    ctx.fillStyle = '#f43f5e';
    ctx.font = 'bold 8px monospace';
    ctx.fillText('❌ SSL SWEPT', sweepX - 25, sweepY + 12);

    // Draw side price scale axis (TradingView style indicators)
    ctx.fillStyle = 'rgba(255,255,255,0.15)';
    ctx.fillRect(width - 50, 0, 1, height);
    
    ctx.fillStyle = '#8f8f8f';
    ctx.font = '9px monospace';
    const gridPriceSteps = [0.15, 0.5, 0.85];
    gridPriceSteps.forEach((ratio) => {
      const pr = minVal + range * ratio;
      const formattedPrice = selectedPair.includes('USD') && !selectedPair.includes('BTC') && !selectedPair.includes('XAU')
        ? pr.toFixed(5)
        : pr.toFixed(2);
      ctx.fillText(formattedPrice, width - 45, translateValToY(pr) + 3);
    });

  }, [selectedPair, timeframe, candles]);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-4 gap-6" id="trading-dashboard-container">
      {/* Left: Tickers / Watchlist (1 Column) */}
      <div className="lg:col-span-1 rounded-2xl border border-neutral-800 bg-neutral-950/80 p-4 backdrop-blur-md flex flex-col h-full justify-between">
        <div>
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-sm font-bold font-sans tracking-wide text-neutral-300 uppercase flex items-center space-x-2">
              <Activity className="h-4 w-4 text-cyan-400" />
              <span>Watchlist Monitor</span>
            </h3>
            <span className="text-[10px] bg-cyan-950 text-cyan-400 border border-cyan-800 px-1.5 py-0.5 rounded-full font-mono">
              Live Feed
            </span>
          </div>

          <div className="space-y-2 max-h-[320px] lg:max-h-[425px] overflow-y-auto pr-1">
            {watchlist.map(item => {
              const isSelected = selectedPair === item.pair;
              const trendChange = item.changePercent >= 0;
              const tickState = tickTracker[item.pair] || 'steady';

              return (
                <button
                  key={item.pair}
                  onClick={() => onSelectPair && onSelectPair(item.pair)}
                  className={`w-full flex items-center justify-between p-2.5 rounded-xl border text-left transition-all ${
                    isSelected 
                      ? 'bg-cyan-950/30 border-cyan-500/40 shadow-[0_0_12px_rgba(6,182,212,0.1)]' 
                      : 'bg-neutral-900/40 border-neutral-800/60 hover:bg-neutral-900/70 hover:border-neutral-700/60'
                  }`}
                  id={`watchlist-pair-${item.pair}`}
                >
                  <div className="flex flex-col">
                    <span className="text-sm font-bold tracking-tight text-neutral-200">
                      {item.pair}
                    </span>
                    <span className="text-[10px] text-neutral-500 capitalize">
                      {item.type} • Smart Money Zone
                    </span>
                  </div>

                  <div className="flex flex-col items-end">
                    <span className={`text-xs font-mono font-bold transition-all duration-300 ${
                      tickState === 'up' 
                        ? 'text-emerald-400 font-extrabold scale-105' 
                        : tickState === 'down' 
                        ? 'text-red-400 font-extrabold scale-105' 
                        : 'text-neutral-300'
                    }`}>
                      {item.pair.includes('BTC') || item.pair.includes('ETH') || item.pair.includes('SOL') 
                        ? item.price.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })
                        : item.price.toFixed(5)}
                    </span>
                    
                    <span className={`text-[10px] font-mono flex items-center space-x-0.5 ${
                      trendChange ? 'text-emerald-500' : 'text-red-500'
                    }`}>
                      {trendChange ? <TrendingUp className="h-2.5 w-2.5" /> : <TrendingDown className="h-2.5 w-2.5" />}
                      <span>{trendChange ? '+' : ''}{item.changePercent}%</span>
                    </span>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        <div className="bg-neutral-900/40 border border-neutral-800/80 p-3 rounded-xl mt-4">
          <div className="flex items-center space-x-2 text-neutral-400 mb-1">
            <Layers className="h-3.5 w-3.5 text-emerald-400" />
            <span className="text-xs font-semibold uppercase tracking-wider text-neutral-300">ICT Tier Status</span>
          </div>
          <p className="text-[10px] text-neutral-500 leading-normal">
            Your Pro Subscription is activated. Real-time machine learning signals and liquidity triggers are fully enabled.
          </p>
        </div>
      </div>

      {/* Right: TradingView Glassmorphism Chart (3 Columns) */}
      <div className="lg:col-span-3 flex flex-col rounded-2xl border border-neutral-800 bg-neutral-950/80 p-4 backdrop-blur-md">
        {/* Chart Header Settings */}
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-4 pb-4 border-b border-neutral-900">
          <div>
            <div className="flex items-center space-x-2">
              <span className="text-lg font-bold font-sans text-neutral-100 flex items-center">
                {selectedPair}
                <span className="text-xs font-mono ml-2 px-1.5 py-0.5 rounded bg-cyan-950 border border-cyan-800 text-cyan-400">
                  {timeframe} CHART
                </span>
              </span>
              <Sparkles className="h-4 w-4 text-emerald-400 animate-pulse" />
            </div>
            <p className="text-xs text-neutral-500 font-mono mt-0.5">
              Live ICT/SMC Technical Liquidity Flow Overview
            </p>
          </div>

          {/* Timeframe Controls */}
          <div className="flex items-center space-x-1.5 bg-neutral-900/60 p-1 rounded-xl border border-neutral-800">
            {(['M5', 'M15', 'H1', 'H4', 'Daily'] as Timeframe[]).map((tf) => (
              <button
                key={tf}
                onClick={() => onSelectTimeframe(tf)}
                className={`px-3 py-1 text-xs font-mono rounded-lg transition-all ${
                  timeframe === tf 
                    ? 'bg-gradient-to-r from-cyan-600 to-emerald-600 text-white font-bold opacity-100' 
                    : 'text-neutral-400 hover:text-neutral-200 hover:bg-neutral-800/40'
                }`}
                id={`timeframe-btn-${tf}`}
              >
                {tf}
              </button>
            ))}
          </div>
        </div>

        {/* The interactive canvas chart view and dynamic SMC visual flags */}
        <div className="relative flex-1 min-h-[300px] lg:min-h-[350px] w-full rounded-xl overflow-hidden border border-neutral-900 bg-neutral-950">
          <canvas ref={canvasRef} className="w-full h-full block" id="smc-canvas-chart" />

          {/* Floaters */}
          <div className="absolute top-3 left-3 bg-neutral-950/90 border border-neutral-800 px-3 py-2 rounded-lg backdrop-blur-sm shadow-xl flex items-center space-x-2">
            <span className="h-2 w-2 rounded-full bg-emerald-500 animate-ping" />
            <span className="text-[10px] font-mono text-emerald-400 font-bold uppercase tracking-wide">
              IPDA FEED READY
            </span>
          </div>

          <div className="absolute bottom-3 left-3 bg-neutral-950/90 border border-neutral-800 px-3 py-1.5 rounded-lg backdrop-blur-sm shadow-xl flex items-center space-x-3.5">
            <div className="flex items-center space-x-1">
              <div className="h-1.5 w-6 border-b-2 border-dashed border-cyan-400" />
              <span className="text-[9px] text-neutral-400 font-mono">BOS</span>
            </div>
            <div className="flex items-center space-x-1">
              <div className="h-1.5 w-6 border-b-2 border-dotted border-emerald-400" />
              <span className="text-[9px] text-neutral-400 font-mono">CHOCH</span>
            </div>
            <div className="flex items-center space-x-1">
              <div className="h-3 w-4 bg-cyan-500/20 border border-cyan-500/30" />
              <span className="text-[9px] text-neutral-400 font-mono">Bullish OB</span>
            </div>
            <div className="flex items-center space-x-1">
              <div className="h-3 w-4 bg-yellow-500/10 border border-yellow-500/20" />
              <span className="text-[9px] text-neutral-400 font-mono">FVG Gap</span>
            </div>
          </div>
        </div>

        {/* Helper bottom toolbar detailing metrics */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-4 pt-4 border-t border-neutral-900">
          <div className="bg-neutral-900/30 border border-neutral-800/40 p-2.5 rounded-xl flex items-center space-x-3">
            <div className="p-2 rounded-lg bg-cyan-950 border border-cyan-900 text-cyan-400">
              <Crosshair className="h-4 w-4" />
            </div>
            <div className="flex flex-col">
              <span className="text-[10px] text-neutral-500 uppercase tracking-widest font-mono">Algo Phase</span>
              <span className="text-xs font-bold text-neutral-200">Mitigation</span>
            </div>
          </div>

          <div className="bg-neutral-900/30 border border-neutral-800/40 p-2.5 rounded-xl flex items-center space-x-3">
            <div className="p-2 rounded-lg bg-emerald-950 border border-emerald-900 text-emerald-400">
              <TrendingUp className="h-4 w-4" />
            </div>
            <div className="flex flex-col">
              <span className="text-[10px] text-neutral-500 uppercase tracking-widest font-mono">Kill Zone Clock</span>
              <span className="text-xs font-bold text-neutral-200">New York Morning</span>
            </div>
          </div>

          <div className="bg-neutral-900/30 border border-neutral-800/40 p-2.5 rounded-xl flex items-center space-x-3">
            <div className="p-2 rounded-lg bg-purple-950 border border-purple-900 text-purple-400">
              <Layers className="h-4 w-4" />
            </div>
            <div className="flex flex-col">
              <span className="text-[10px] text-neutral-500 uppercase tracking-widest font-mono">Premium/Discount</span>
              <span className="text-xs font-bold text-neutral-200">Discount Segment</span>
            </div>
          </div>

          <div className="bg-neutral-900/30 border border-neutral-800/40 p-2.5 rounded-xl flex items-center space-x-3">
            <div className="p-2 rounded-lg bg-orange-950 border border-orange-900 text-orange-400">
              <ChartColumnIncreasing className="h-4 w-4" />
            </div>
            <div className="flex flex-col">
              <span className="text-[10px] text-neutral-500 uppercase tracking-widest font-mono">Engine Status</span>
              <span className="text-xs font-bold text-emerald-400 flex items-center">
                <CheckCircle2 className="h-3.5 w-3.5 mr-1" /> Ready
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
