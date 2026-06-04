import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Sparkles, ShieldCheck, UserCheck, LogOut, ChartNoAxesCombined, Newspaper, 
  HelpCircle, Calendar, History, TrendingUp, Cpu, Info, Zap, Layers 
} from 'lucide-react';
import { TradingSignal, User, Timeframe } from './types.ts';

// Feature subcomponents
import TradingDashboard from './components/TradingDashboard.tsx';
import SignalAnalyzer from './components/SignalAnalyzer.tsx';
import SavedSignals from './components/SavedSignals.tsx';
import EconomicCalendar from './components/EconomicCalendar.tsx';
import MarketNews from './components/MarketNews.tsx';
import AuthModal from './components/AuthModal.tsx';

export default function App() {
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [signalsList, setSignalsList] = useState<TradingSignal[]>([]);
  const [selectedPair, setSelectedPair] = useState<string>('EURUSD');
  const [timeframe, setTimeframe] = useState<Timeframe>('H1');
  const [activeTab, setActiveTab] = useState<'terminal' | 'analyzer' | 'saved'>('terminal');

  // Modal control
  const [authModalOpen, setAuthModalOpen] = useState(false);

  // Restore session & fetch data on mount
  useEffect(() => {
    const savedUser = localStorage.getItem('smart_ict_user');
    if (savedUser) {
      try {
        setCurrentUser(JSON.parse(savedUser));
      } catch (err) {
        console.error("Error restoring auth local key:", err);
      }
    }

    // Fetch initial signals log from backend server
    fetchSignals();
  }, []);

  const fetchSignals = async () => {
    try {
      const res = await fetch('/api/signals');
      if (res.ok) {
        const data = await res.json();
        setSignalsList(data);
      }
    } catch (err) {
      console.error("Error fetching signals from API:", err);
    }
  };

  const handleAuthSuccess = (user: User) => {
    setCurrentUser(user);
    localStorage.setItem('smart_ict_user', JSON.stringify(user));
  };

  const handleLogout = () => {
    setCurrentUser(null);
    localStorage.removeItem('smart_ict_user');
  };

  // Trigger when screenshot analyzer engine adds a signal
  const handleNewSignal = (sig: TradingSignal) => {
    setSignalsList(prev => [sig, ...prev]);
    // Switch tab dynamically to analyzer to focus the output!
    setActiveTab('analyzer');
  };

  return (
    <div className="min-h-screen bg-neutral-950 text-neutral-100 flex flex-col selection:bg-cyan-500/30 selection:text-white" id="main-trading-terminal">
      {/* Visual background canvas glow accents */}
      <div className="absolute top-0 left-1/3 h-[500px] w-[500px] rounded-full bg-cyan-700/5 blur-[120px] pointer-events-none" />
      <div className="absolute top-1/2 right-1/4 h-[400px] w-[400px] rounded-full bg-emerald-600/5 blur-[120px] pointer-events-none" />

      {/* Top Premium Navbar */}
      <header className="sticky top-0 z-40 bg-neutral-950/80 border-b border-neutral-900 backdrop-blur-md px-4 py-3 md:px-8">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center space-x-3">
            <div className="p-2 bg-gradient-to-br from-cyan-500 to-emerald-500 rounded-xl shadow-[0_0_15px_rgba(6,182,212,0.25)] flex items-center justify-center">
              <Cpu className="h-5 w-5 text-white animate-pulse" />
            </div>
            
            <div className="flex flex-col text-left">
              <div className="flex items-center space-x-2">
                <span className="text-base font-extrabold font-sans text-neutral-100 tracking-tight">
                  Smart ICT Signal Pro
                </span>
                <span className="text-[9px] bg-emerald-900/40 text-emerald-400 border border-emerald-800 px-1.5 py-0.2 rounded font-mono uppercase font-black tracking-widest mt-0.5">
                  AI Ver 3.5
                </span>
              </div>
              <span className="text-xs text-neutral-400 font-mono">Forex & Crypto Liquidity Vector Core</span>
            </div>
          </div>

          {/* Quick status feed */}
          <div className="hidden lg:flex items-center space-x-6 text-xs text-neutral-500 font-mono">
            <div className="flex items-center space-x-1.5">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-ping" />
              <span>DXY Core: <strong className="text-neutral-300">Active</strong></span>
            </div>
            <div className="flex items-center space-x-1.5">
              <span>IPDA Algorithm: <strong className="text-cyan-400">Triggered</strong></span>
            </div>
          </div>

          {/* Session Account Panel */}
          <div className="flex items-center space-x-3">
            {currentUser ? (
              <div className="flex items-center space-x-3 bg-neutral-900/60 border border-neutral-850 p-1.5 pl-3 rounded-2xl">
                <div className="flex flex-col text-right">
                  <span className="text-xs font-bold text-neutral-200">{currentUser.username}</span>
                  <span className="text-[9px] text-cyan-400 font-mono font-extrabold flex items-center justify-end space-x-1 uppercase">
                    <Zap className="h-2.5 w-2.5 mr-0.5 text-amber-400 animate-bounce" />
                    <span>{currentUser.tier} SUBSCRIPTION</span>
                  </span>
                </div>
                <img 
                  src={currentUser.avatarUrl} 
                  alt="avatar" 
                  className="h-8 w-8 rounded-full border border-neutral-800 bg-neutral-900"
                />
                
                <button
                  onClick={handleLogout}
                  className="p-1.5 text-neutral-400 hover:text-red-400 hover:bg-neutral-800/40 rounded-lg transition-colors cursor-pointer"
                  title="Sign Out"
                >
                  <LogOut className="h-4 w-4" />
                </button>
              </div>
            ) : (
              <div className="flex items-center space-x-2">
                <button
                  onClick={() => setAuthModalOpen(true)}
                  className="px-4 py-1.5 text-xs text-neutral-300 bg-neutral-900 hover:bg-neutral-850 border border-neutral-850 rounded-xl transition-all"
                  id="navbar-login-btn"
                >
                  Sign In / Register
                </button>
                <button
                  onClick={() => {
                    setAuthModalOpen(true);
                    // Open modal set directly to register could also work or just open
                  }}
                  className="px-4 py-1.5 text-xs font-semibold text-white bg-gradient-to-r from-cyan-600 to-emerald-600 hover:from-cyan-500 hover:to-emerald-500 rounded-xl shadow-lg hover:shadow-cyan-500/10 transition-all font-sans"
                  id="navbar-premium-btn"
                >
                  Activate Pro Trial
                </button>
              </div>
            )}
          </div>
        </div>
      </header>

      {/* Main Container */}
      <main className="flex-1 max-w-7xl w-full mx-auto p-4 md:p-8 space-y-6">
        
        {/* Navigation Tabs bar */}
        <div className="flex items-center justify-between border-b border-neutral-900 pb-3" id="navigation-tabs-bar">
          <div className="flex items-center space-x-1.5 bg-neutral-900/60 p-1 rounded-2xl border border-neutral-850">
            <button
              onClick={() => setActiveTab('terminal')}
              className={`px-4 py-2 text-xs font-medium rounded-xl transition-all flex items-center space-x-2 ${
                activeTab === 'terminal' 
                  ? 'bg-neutral-800 text-white shadow-md border border-neutral-800 font-bold' 
                  : 'text-neutral-400 hover:text-neutral-200'
              }`}
              id="tab-btn-terminal"
            >
              <ChartNoAxesCombined className="h-4 w-4" />
              <span>Trading Terminal</span>
            </button>

            <button
              onClick={() => setActiveTab('analyzer')}
              className={`px-4 py-2 text-xs font-medium rounded-xl transition-all flex items-center space-x-2 ${
                activeTab === 'analyzer' 
                  ? 'bg-neutral-800 text-white shadow-md border border-neutral-800 font-bold' 
                  : 'text-neutral-400 hover:text-neutral-200'
              }`}
              id="tab-btn-analyzer"
            >
              <Cpu className="h-4 w-4 text-cyan-400" />
              <span>AI Vision Analyzer</span>
            </button>

            <button
              onClick={() => setActiveTab('saved')}
              className={`px-4 py-2 text-xs font-medium rounded-xl transition-all flex items-center space-x-2 ${
                activeTab === 'saved' 
                  ? 'bg-neutral-800 text-white shadow-md border border-neutral-800 font-bold' 
                  : 'text-neutral-400 hover:text-neutral-200'
              }`}
              id="tab-btn-saved"
            >
              <History className="h-4 w-4" />
              <span>Signals Database</span>
            </button>
          </div>

          <div className="hidden md:flex items-center space-x-2 text-xs text-neutral-500 font-sans">
            <Zap className="h-4 w-4 text-amber-500 animate-pulse" />
            <span>SMC Delineators: <strong className="text-emerald-400">97.4% accuracy</strong></span>
          </div>
        </div>

        {/* Tab view containers */}
        <div className="space-y-6">
          <AnimatePresence mode="wait">
            {activeTab === 'terminal' && (
              <motion.div
                key="tab-terminal"
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -12 }}
                transition={{ duration: 0.25 }}
                className="space-y-6"
              >
                {/* Watchilst and canvas chart */}
                <TradingDashboard 
                  selectedPair={selectedPair} 
                  onSelectPair={setSelectedPair}
                  timeframe={timeframe}
                  onSelectTimeframe={setTimeframe}
                />

                {/* Sub-grid (News Sentiment and Calendar) */}
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                  <EconomicCalendar />
                  <MarketNews />
                </div>
              </motion.div>
            )}

            {activeTab === 'analyzer' && (
              <motion.div
                key="tab-analyzer"
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -12 }}
                transition={{ duration: 0.25 }}
              >
                <SignalAnalyzer 
                  currentUser={currentUser} 
                  onNewSignalGenerated={handleNewSignal}
                />
              </motion.div>
            )}

            {activeTab === 'saved' && (
              <motion.div
                key="tab-saved"
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -12 }}
                transition={{ duration: 0.25 }}
              >
                <SavedSignals 
                  signals={signalsList} 
                  onSelectSavedSignal={(sig) => {
                    // Update state variables to match selected signal
                    setSelectedPair(sig.pairName);
                    setTimeframe(sig.timeframe);
                    setActiveTab('terminal'); // dynamically jump back to view the canvas chart configured with the pair!
                  }}
                  selectedSignalId={null}
                />
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </main>

      {/* Persistent Bottom Info banner */}
      <footer className="mt-12 bg-neutral-950 border-t border-neutral-900 py-6 px-4 text-center text-xs text-neutral-500 font-sans">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4">
          <p className="text-left font-sans">
            © 2026 Smart Money Algorithms Inc. • Smart ICT Signal Pro is an algorithmic technical chart vision interpreter powered by Google Gemini AI.
          </p>
          <p className="text-right text-[11px] text-neutral-600 font-mono">
            Past performance is not indicative of future results. Risk disclosure apply.
          </p>
        </div>
      </footer>

      {/* Authentication Modal */}
      <AuthModal 
        isOpen={authModalOpen} 
        onClose={() => setAuthModalOpen(false)} 
        onAuthSuccess={handleAuthSuccess}
      />
    </div>
  );
}
