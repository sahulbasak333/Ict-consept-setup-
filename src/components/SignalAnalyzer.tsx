import React, { useState, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Upload, Image as ImageIcon, Sparkles, RefreshCw, AlertTriangle, Copy, 
  Check, ArrowRight, ShieldCheck, Share2, HelpCircle, Layers, Flame, Gauge, Info 
} from 'lucide-react';
import { TradingSignal, Timeframe } from '../types.ts';

interface SignalAnalyzerProps {
  onNewSignalGenerated?: (sig: TradingSignal) => void;
  currentUser: any;
}

const ANALYZING_MESSAGES = [
  "Decrypting candlestick geometries...",
  "Sweeping price action boundaries for Liquidity (BSL / SSL)...",
  "Analyzing market displacement vectors for BOS shift...",
  "Probing internal structure for Change of Character (CHOCH)...",
  "Evaluating volume candles for unmitigated Order Blocks (OB)...",
  "Scanning price gaps for Fair Value Gap (FVG) imbalances...",
  "Asembling SMC premium & discount equilibrium coordinates...",
  "Confirming active ICT Kill Zones and session timings..."
];

export default function SignalAnalyzer({ onNewSignalGenerated, currentUser }: SignalAnalyzerProps) {
  const [dragActive, setDragActive] = useState(false);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [rawBase64, setRawBase64] = useState<string | null>(null);
  const [fileMime, setFileMime] = useState<string>("image/png");

  // User prompts hints
  const [pairHint, setPairHint] = useState<string>("EURUSD");
  const [timeframeHint, setTimeframeHint] = useState<Timeframe>("H1");

  // Loading & Outputs
  const [analyzing, setAnalyzing] = useState(false);
  const [stepMessageIdx, setStepMessageIdx] = useState(0);
  const [signalOutput, setSignalOutput] = useState<TradingSignal | null>(null);
  const [copiedText, setCopiedText] = useState<string | null>(null);
  const [analyzerError, setAnalyzerError] = useState<string | null>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);

  // Interval for changing reassurance loading messages
  const runLoadingPrompts = () => {
    let index = 0;
    const interval = setInterval(() => {
      index = (index + 1) % ANALYZING_MESSAGES.length;
      setStepMessageIdx(index);
    }, 1800);
    return interval;
  };

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const processFile = (file: File) => {
    if (!file.type.startsWith('image/')) {
      setAnalyzerError("Invalid file type. Please upload a standard chart PNG or JPG image.");
      return;
    }
    
    setSelectedFile(file);
    setFileMime(file.type);
    setAnalyzerError(null);

    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = () => {
      const base64Data = reader.result as string;
      setImagePreview(base64Data);
      setRawBase64(base64Data);
    };
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);

    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      processFile(e.dataTransfer.files[0]);
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    e.preventDefault();
    if (e.target.files && e.target.files[0]) {
      processFile(e.target.files[0]);
    }
  };

  const handleAnalyze = async () => {
    if (!rawBase64) return;
    setAnalyzing(true);
    setStepMessageIdx(0);
    setAnalyzerError(null);
    setSignalOutput(null);

    const intervalId = runLoadingPrompts();

    try {
      const payload = {
        image: rawBase64,
        mimeType: fileMime,
        pairHint: pairHint,
        timeframeHint: timeframeHint,
        userId: currentUser?.id || 'guest',
        username: currentUser?.username || 'Guest_Analyst'
      };

      const res = await fetch('/api/signals/analyze', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Analysis failed on server. Make sure Gemini API Key is configured.");
      }

      setSignalOutput(data);
      if (onNewSignalGenerated) {
        onNewSignalGenerated(data);
      }
    } catch (err: any) {
      console.error(err);
      setAnalyzerError(err.message || "Algorithmic interpretation session failed. Please ensure chart is well-lit.");
    } finally {
      clearInterval(intervalId);
      setAnalyzing(false);
    }
  };

  const handleReset = () => {
    setSelectedFile(null);
    setImagePreview(null);
    setRawBase64(null);
    setSignalOutput(null);
    setAnalyzerError(null);
  };

  const copyToClipboard = (text: string, label: string) => {
    navigator.clipboard.writeText(text);
    setCopiedText(label);
    setTimeout(() => setCopiedText(null), 1500);
  };

  // Helper pricing rounding
  const formatPrice = (price: number) => {
    const pair = signalOutput?.pairName || pairHint;
    if (pair.includes('USD') && !pair.includes('BTC') && !pair.includes('XAU')) {
      return price.toFixed(5);
    }
    return price.toFixed(2);
  };

  return (
    <div className="space-y-6" id="signal-analyzer-section">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-bold tracking-tight text-neutral-100 flex items-center space-x-2">
            <Sparkles className="h-5 w-5 text-cyan-400" />
            <span>AI Chart Analyzer Engine</span>
          </h2>
          <p className="text-xs text-neutral-500 font-sans mt-1">
            Upload trading screenshots (EURUSD, GBPUSD, XAUUSD, BTCUSD, etc.) to extract structure and pricing metrics.
          </p>
        </div>

        {imagePreview && (
          <button
            onClick={handleReset}
            className="text-xs text-neutral-400 hover:text-white bg-neutral-900 border border-neutral-800 px-3 py-1.5 rounded-lg font-mono transition-all"
            id="clear-upload-btn"
          >
            Clear Upload
          </button>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left: Input Selection (Dropzone or Configuration) */}
        <div className="lg:col-span-5 space-y-4">
          <div className="rounded-2xl border border-neutral-800 bg-neutral-950/80 p-5 backdrop-blur-md space-y-4">
            <h3 className="text-xs font-bold font-mono tracking-wide text-cyan-400 uppercase">
              1. Upload screenshot
            </h3>

            {/* Standard DropZone */}
            {!imagePreview ? (
              <div
                onDragEnter={handleDrag}
                onDragOver={handleDrag}
                onDragLeave={handleDrag}
                onDrop={handleDrop}
                onClick={() => fileInputRef.current?.click()}
                className={`relative border-2 border-dashed rounded-xl p-8 text-center cursor-pointer transition-all flex flex-col items-center justify-center min-h-[220px] ${
                  dragActive 
                    ? 'border-cyan-500 bg-cyan-950/20 shadow-[0_0_15px_rgba(6,182,212,0.15)]' 
                    : 'border-neutral-800 hover:border-neutral-700 bg-neutral-900/10 hover:bg-neutral-900/30'
                }`}
                id="dropzone-area"
              >
                <input
                  ref={fileInputRef}
                  type="file"
                  className="hidden"
                  accept="image/*"
                  onChange={handleChange}
                />
                
                <div className="p-3 bg-neutral-900 rounded-xl border border-neutral-800/80 mb-3">
                  <Upload className="h-6 w-6 text-cyan-400" />
                </div>
                
                <p className="text-sm font-bold text-neutral-300">
                  Drag & Drop Chart Screenshot
                </p>
                <p className="text-xs text-neutral-500 mt-1 max-w-[240px]">
                  Supports PNG, JPG, or JPEG file format (TradingView or Metatrader layouts)
                </p>
                
                <button
                  type="button"
                  className="mt-4 bg-neutral-900 border border-neutral-850 hover:bg-neutral-800 text-xs px-3 py-1.5 rounded-lg text-neutral-300 font-mono transition-all"
                >
                  Browse Files
                </button>
              </div>
            ) : (
              <div className="relative rounded-xl overflow-hidden border border-neutral-800 aspect-video bg-neutral-900/40">
                <img 
                  src={imagePreview} 
                  alt="Trading Chart Preview" 
                  className="w-full h-full object-contain"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent flex items-end p-3">
                  <div className="flex items-center space-x-2 bg-neutral-950/70 border border-neutral-800 px-2 py-1 rounded">
                    <ImageIcon className="h-3 w-3 text-cyan-400" />
                    <span className="text-[10px] font-mono text-neutral-400">{selectedFile?.name || 'Uploaded Chart'}</span>
                  </div>
                </div>
              </div>
            )}

            {/* Manual user helper tags (hints to correct OCR mapping) */}
            <div className="space-y-3.5 pt-2">
              <h3 className="text-xs font-bold font-mono tracking-wide text-cyan-400 uppercase">
                2. Setup hints (Optional)
              </h3>
              
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[10px] font-semibold text-neutral-500 uppercase tracking-widest mb-1 font-mono">Pairs Asset</label>
                  <select
                    value={pairHint}
                    onChange={(e) => setPairHint(e.target.value)}
                    className="w-full text-xs bg-neutral-900 border border-neutral-800 text-neutral-300 rounded-lg p-2.5 font-sans outline-none focus:border-cyan-500/50"
                  >
                    <option value="EURUSD">EURUSD (Euro / US Dollar)</option>
                    <option value="GBPUSD">GBPUSD (British Pound / US Dollar)</option>
                    <option value="XAUUSD">XAUUSD (Gold / US Dollar)</option>
                    <option value="BTCUSD">BTCUSD (Bitcoin / US Dollar)</option>
                    <option value="ETHUSD">ETHUSD (Ethereum / US Dollar)</option>
                    <option value="SOLUSD">SOLUSD (Solana / US Dollar)</option>
                  </select>
                </div>

                <div>
                  <label className="block text-[10px] font-semibold text-neutral-500 uppercase tracking-widest mb-1 font-mono">Timeframe Segment</label>
                  <select
                    value={timeframeHint}
                    onChange={(e) => setTimeframeHint(e.target.value as Timeframe)}
                    className="w-full text-xs bg-neutral-900 border border-neutral-800 text-neutral-300 rounded-lg p-2.5 font-sans outline-none focus:border-cyan-500/50"
                  >
                    <option value="M5">M5 (5 Minutes)</option>
                    <option value="M15">M15 (15 Minutes)</option>
                    <option value="H1">H1 (1 Hour)</option>
                    <option value="H4">H4 (4 Hours)</option>
                    <option value="Daily">Daily (1 Day)</option>
                  </select>
                </div>
              </div>
            </div>

            {/* Execute Analysis Action */}
            <button
              onClick={handleAnalyze}
              disabled={analyzing || !rawBase64}
              className="w-full transition-all bg-gradient-to-r from-cyan-600 to-emerald-600 hover:from-cyan-500 hover:to-emerald-500 disabled:from-neutral-800 disabled:to-neutral-900 disabled:text-neutral-500 text-sm font-semibold py-2.5 rounded-lg text-white font-sans flex items-center justify-center space-x-2"
              id="start-analysis-btn"
            >
              {analyzing ? (
                <>
                  <RefreshCw className="h-4 w-4 animate-spin text-cyan-200" />
                  <span>Synthesizing Coordinates...</span>
                </>
              ) : (
                <>
                  <Sparkles className="h-4 w-4 text-cyan-200" />
                  <span>Analyze Market Structure</span>
                </>
              )}
            </button>
          </div>

          {/* Loading States */}
          <AnimatePresence>
            {analyzing && (
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 10 }}
                className="rounded-2xl border border-cyan-900/40 bg-cyan-950/20 p-4 font-mono text-xs text-cyan-400 space-y-3 shadow-[0_0_15px_rgba(6,182,212,0.05)]"
              >
                <div className="flex items-center space-x-2">
                  <RefreshCw className="h-4 w-4 animate-spin text-cyan-400" />
                  <span className="font-bold">SMART ENGINE ONLINE</span>
                </div>
                <div className="h-1.5 w-full bg-cyan-950 rounded-full overflow-hidden">
                  <motion.div 
                    className="h-full bg-cyan-400"
                    initial={{ width: "3%" }}
                    animate={{ width: "95%" }}
                    transition={{ duration: 15, ease: "easeOut" }}
                  />
                </div>
                <p className="text-[11px] text-neutral-400 animate-pulse capitalize">
                  ➔ {ANALYZING_MESSAGES[stepMessageIdx]}
                </p>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Warnings and Errors */}
          {analyzerError && (
            <div className="rounded-2xl border border-red-950 bg-red-950/40 p-4 text-xs text-red-300 space-y-2 flex items-start space-x-2.5">
              <AlertTriangle className="h-4 w-4 shrink-0 mt-0.5" />
              <div>
                <p className="font-bold uppercase font-sans">Analysis Limit Detected</p>
                <p className="text-[11px] text-red-400 mt-1 leading-normal">
                  {analyzerError}
                </p>
              </div>
            </div>
          )}
        </div>

        {/* Right: Premium Trading Signal Output Card (7 Columns) */}
        <div className="lg:col-span-7">
          <AnimatePresence mode="wait">
            {signalOutput ? (
              <motion.div
                initial={{ opacity: 0, scale: 0.97 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0 }}
                className="rounded-2xl border border-neutral-850 bg-gradient-to-b from-neutral-950 to-neutral-950/95 overflow-hidden shadow-2xl relative"
                id="signal-result-panel"
              >
                {/* Glow banners based on signal direction */}
                <div className={`absolute top-0 left-0 right-0 h-1.5 ${
                  signalOutput.direction === 'BUY' ? 'bg-emerald-500' : 'bg-red-500'
                }`} />

                {/* Card Header Title */}
                <div className="p-5 md:p-6 pb-4 border-b border-neutral-900 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                  <div className="flex items-center space-x-3">
                    <div className={`px-3.5 py-1 rounded-lg text-sm font-bold font-mono tracking-wider ${
                      signalOutput.direction === 'BUY' 
                        ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 shadow-[0_0_15px_rgba(16,185,129,0.15)]' 
                        : 'bg-red-500/10 text-red-400 border border-red-500/20 shadow-[0_0_15px_rgba(239,68,68,0.15)]'
                    }`}>
                      {signalOutput.direction}
                    </div>

                    <div>
                      <h4 className="text-base font-extrabold text-white flex items-center">
                        {signalOutput.pairName}
                        <span className="text-[11px] text-neutral-500 font-mono ml-2">
                          {signalOutput.timeframe} Signal Detected
                        </span>
                      </h4>
                      <p className="text-[10px] text-neutral-500 font-mono mt-0.5">
                        Generated {new Date(signalOutput.createdAt).toLocaleTimeString()} • Powered by Gemini Vision
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center space-x-2">
                    <div className="flex flex-col items-end">
                      <span className="text-[10px] text-neutral-500 uppercase tracking-widest font-mono">Confidence</span>
                      <span className="text-sm font-bold text-neutral-200">{signalOutput.confidenceScore}%</span>
                    </div>
                    <div className="h-9 w-9 rounded-xl border border-neutral-800 bg-neutral-900/40 p-2 flex items-center justify-center">
                      <Gauge className={`h-5 w-5 ${signalOutput.confidenceScore > 85 ? 'text-emerald-400' : 'text-cyan-400'}`} />
                    </div>
                  </div>
                </div>

                {/* Sub-body: Coordinate grids */}
                <div className="p-5 md:p-6 grid grid-cols-2 md:grid-cols-4 gap-4 bg-neutral-900/20 border-b border-neutral-900">
                  <div className="bg-neutral-900/40 border border-neutral-800 p-3 rounded-xl flex flex-col justify-between">
                    <span className="text-[9px] text-neutral-500 font-mono uppercase tracking-widest">Entry Limit</span>
                    <span className="text-sm font-mono font-bold text-neutral-200 mt-1">
                      {formatPrice(signalOutput.entryPrice)}
                    </span>
                  </div>

                  <div className="bg-neutral-900/40 border border-neutral-800 p-3 rounded-xl flex flex-col justify-between">
                    <span className="text-[9px] text-neutral-500 font-mono uppercase tracking-widest">Stop Loss</span>
                    <span className="text-sm font-mono font-bold text-red-400 mt-1">
                      {formatPrice(signalOutput.stopLoss)}
                    </span>
                  </div>

                  <div className="bg-neutral-900/40 border border-neutral-800 p-3 rounded-xl flex flex-col justify-between">
                    <span className="text-[9px] text-neutral-500 font-mono uppercase tracking-widest px-1 py-0.5 self-start rounded bg-neutral-900 border border-neutral-800">TP Target 1</span>
                    <span className="text-sm font-mono font-bold text-emerald-400 mt-1">
                      {formatPrice(signalOutput.takeProfit1)}
                    </span>
                  </div>

                  <div className="bg-neutral-900/40 border border-neutral-900 p-3 rounded-xl flex flex-col justify-between">
                    <span className="text-[9px] text-neutral-500 font-mono uppercase tracking-widest px-1 py-0.5 self-start rounded bg-neutral-900 border border-neutral-800">TP Target 2</span>
                    <span className="text-sm font-mono font-bold text-teal-400 mt-1">
                      {formatPrice(signalOutput.takeProfit2)}
                    </span>
                  </div>
                </div>

                {/* SMC / ICT Parameters section */}
                <div className="p-5 md:p-6 space-y-4">
                  <div>
                    <h5 className="text-xs font-bold font-mono text-cyan-400 uppercase tracking-widest mb-2 flex items-center space-x-1.5">
                      <Layers className="h-3.5 w-3.5" />
                      <span>Market structure signals</span>
                    </h5>
                    
                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                      <div className="bg-neutral-900/30 border border-neutral-800/80 p-2.5 rounded-lg text-xs font-mono flex items-center justify-between">
                        <span className="text-neutral-500">BOS Outbreak</span>
                        <span className={signalOutput.marketStructure?.bos ? "text-emerald-400 font-bold" : "text-neutral-500"}>
                          {signalOutput.marketStructure?.bos ? "DETECTED ✓" : "NONE 🞬"}
                        </span>
                      </div>

                      <div className="bg-neutral-900/30 border border-neutral-800/80 p-2.5 rounded-lg text-xs font-mono flex items-center justify-between">
                        <span className="text-neutral-500">CHOCH Shift</span>
                        <span className={signalOutput.marketStructure?.choch ? "text-emerald-400 font-bold" : "text-neutral-500"}>
                          {signalOutput.marketStructure?.choch ? "DETECTED ✓" : "NONE 🞬"}
                        </span>
                      </div>

                      <div className="bg-neutral-900/30 border border-neutral-800/80 p-2.5 rounded-lg text-xs font-mono flex items-center justify-between">
                        <span className="text-neutral-500">Pricing Level</span>
                        <span className="text-cyan-400 font-bold">
                          {signalOutput.marketStructure?.premiumDiscountZone || "Discount"}
                        </span>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3 mt-3">
                      <div className="bg-neutral-900/30 border border-neutral-800/80 p-2.5 rounded-lg text-xs font-mono">
                        <span className="text-neutral-500 block mb-1 uppercase tracking-wider text-[10px]">Identified Order Blocks</span>
                        {signalOutput.marketStructure?.orderBlocks?.length > 0 ? (
                          <div className="flex flex-wrap gap-1 mt-1.5">
                            {signalOutput.marketStructure.orderBlocks.map((ob: string, i: number) => (
                              <span key={i} className="bg-cyan-950/40 border border-cyan-900 text-cyan-400 text-[10px] px-1.5 py-0.5 rounded">
                                {ob}
                              </span>
                            ))}
                          </div>
                        ) : (
                          <span className="text-neutral-500">No unmitigated Order Blocks found</span>
                        )}
                      </div>

                      <div className="bg-neutral-900/30 border border-neutral-800/80 p-2.5 rounded-lg text-xs font-mono">
                        <span className="text-neutral-500 block mb-1 uppercase tracking-wider text-[10px]">Active Fair Value Gaps</span>
                        {signalOutput.marketStructure?.fvg?.length > 0 ? (
                          <div className="flex flex-wrap gap-1 mt-1.5">
                            {signalOutput.marketStructure.fvg.map((fvgItem: string, i: number) => (
                              <span key={i} className="bg-amber-950/40 border border-amber-900 text-amber-400 text-[10px] px-1.5 py-0.5 rounded">
                                {fvgItem}
                              </span>
                            ))}
                          </div>
                        ) : (
                          <span className="text-neutral-500">No major FVG segments detected</span>
                        )}
                      </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3 mt-3">
                      <div className="bg-neutral-900/30 border border-neutral-800/80 p-2.5 rounded-lg text-xs font-mono">
                        <span className="text-neutral-500 block mb-1 uppercase tracking-wider text-[10px]">Swept Liquidity Pools</span>
                        <div className="flex items-center space-x-1.5 text-neutral-300 font-sans text-xs mt-1">
                          <Flame className="h-3.5 w-3.5 text-rose-500" />
                          <span>{signalOutput.marketStructure?.liquiditySweeps?.[0] || "Major High/Low Liquidity Sweeps"}</span>
                        </div>
                      </div>

                      <div className="bg-neutral-900/30 border border-neutral-800/80 p-2.5 rounded-lg text-xs font-mono">
                        <span className="text-neutral-500 block mb-1 uppercase tracking-wider text-[10px]">IPDA Session Time</span>
                        <span className="text-neutral-300 font-sans text-xs mt-1 block">
                          ⚡ {signalOutput.marketStructure?.killzoneActive || "Standard Trading Session"}
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Reasons Narration */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
                    <div className="p-3 bg-neutral-900/40 border border-neutral-850 rounded-xl space-y-1">
                      <h6 className="text-[10px] font-extrabold uppercase font-mono tracking-widest text-emerald-400">
                        SMC Market Reasoning
                      </h6>
                      <p className="text-xs text-neutral-400 leading-normal font-sans">
                        {signalOutput.smcReason}
                      </p>
                    </div>

                    <div className="p-3 bg-neutral-900/40 border border-neutral-850 rounded-xl space-y-1">
                      <h6 className="text-[10px] font-extrabold uppercase font-mono tracking-widest text-cyan-400">
                        ICT Core Implementation
                      </h6>
                      <p className="text-xs text-neutral-400 leading-normal font-sans">
                        {signalOutput.ictReason}
                      </p>
                    </div>
                  </div>
                </div>

                {/* Footer Controls */}
                <div className="px-5 py-4 bg-neutral-900/40 border-t border-neutral-900 flex items-center justify-between gap-4">
                  <div className="flex items-center space-x-1.5 text-xs font-mono text-neutral-400">
                    <ShieldCheck className="h-4 w-4 text-emerald-400" />
                    <span>Risk-Reward Ratio: <span className="text-neutral-100 font-bold font-mono">1 : {signalOutput.riskRewardRatio}</span></span>
                  </div>

                  <div className="flex items-center space-x-2">
                    <button
                      onClick={() => {
                        const copyString = `SMART ICT SIGNAL PRO SETUP:\nAsset: ${signalOutput.pairName}\nTimeframe: ${signalOutput.timeframe}\nDirection: ${signalOutput.direction}\nEntry: ${formatPrice(signalOutput.entryPrice)}\nStopLoss: ${formatPrice(signalOutput.stopLoss)}\nTP1: ${formatPrice(signalOutput.takeProfit1)}\nTP2: ${formatPrice(signalOutput.takeProfit2)}`;
                        copyToClipboard(copyString, 'Signal coordinates copied!');
                      }}
                      className="rounded-lg px-3.5 py-1.5 bg-neutral-900 hover:bg-neutral-850 border border-neutral-800 text-xs text-neutral-300 font-sans font-bold flex items-center space-x-1.5 transition-all"
                    >
                      {copiedText === 'Signal coordinates copied!' ? <Check className="h-3.5 w-3.5 text-emerald-400" /> : <Copy className="h-3.5 w-3.5" />}
                      <span>{copiedText === 'Signal coordinates copied!' ? 'Copied!' : 'Copy Levels'}</span>
                    </button>
                    
                    <button
                      onClick={() => alert("Market signal report ready to download as PDF. Feature fully configured for Pro VIP tier.")}
                      className="rounded-lg p-1.5 bg-neutral-900 border border-neutral-800 text-neutral-400 hover:text-neutral-200"
                    >
                      <Share2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              </motion.div>
            ) : (
              <div 
                className="rounded-2xl border border-neutral-800 bg-neutral-950/40 p-12 text-center flex flex-col items-center justify-center h-full min-h-[380px] backdrop-blur-sm"
                id="empty-signal-panel"
              >
                <div className="p-4 bg-neutral-900/60 rounded-full border border-neutral-800 mb-4 animate-pulse">
                  <ImageIcon className="h-8 w-8 text-neutral-500" />
                </div>
                <h4 className="text-base font-bold text-neutral-300">
                  Awaiting Analytical Setup
                </h4>
                <p className="text-xs text-neutral-500 mt-1 max-w-sm">
                  Drag and drop a technical chart image on the left panel, add hints, and trigger "Analyze Market Structure" to execute Gemini's SMC vision scans.
                </p>
                
                <div className="mt-8 flex flex-wrap gap-2 justify-center">
                  <span className="text-[10px] bg-neutral-900 border border-neutral-800 text-neutral-400 px-2.5 py-1 rounded-full font-mono">
                    ✓ BOS Scans
                  </span>
                  <span className="text-[10px] bg-neutral-900 border border-neutral-800 text-neutral-400 px-2.5 py-1 rounded-full font-mono">
                    ✓ FVG Delineations
                  </span>
                  <span className="text-[10px] bg-neutral-900 border border-neutral-800 text-neutral-400 px-2.5 py-1 rounded-full font-mono">
                    ✓ Order Block Triggers
                  </span>
                </div>
              </div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}
