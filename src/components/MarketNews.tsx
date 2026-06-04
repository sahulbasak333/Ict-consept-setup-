import React, { useState } from 'react';
import { Newspaper, ArrowUpRight, ArrowDownRight, Minus, Flame, TrendingUp } from 'lucide-react';
import { NewsFeedItem } from '../types.ts';

export default function MarketNews() {
  const [news, setNews] = useState<NewsFeedItem[]>([
    { id: '1', time: '10m ago', title: 'US Treasury Yields surge as inflation fears ignite aggressive DXY buying', source: 'Reuters', category: 'Macroeconomics', sentiment: 'bearish', impactPercent: 82 },
    { id: '2', time: '42m ago', title: 'Bitcoin re-accumulates at $67K key support level as institutional spot-inflows continue', source: 'CoinDesk', category: 'Crypto', sentiment: 'bullish', impactPercent: 74 },
    { id: '3', time: '1h ago', title: 'Gold hits fresh session highs following escalation of geopolitical trade negotiations', source: 'Bloomberg', category: 'Forex', sentiment: 'bullish', impactPercent: 68 },
    { id: '4', time: '3h ago', title: 'ECB expresses hawkish tone regarding Euro Sovereign yield spreads', source: 'FinancialTimes', category: 'Macroeconomics', sentiment: 'bullish', impactPercent: 45 },
    { id: '5', time: '5h ago', title: 'Ethereum Gas fees hit record lows amid Layer-2 aggregation expansion', source: 'Cointelegraph', category: 'Crypto', sentiment: 'neutral', impactPercent: 20 },
    { id: '6', time: '8h ago', title: 'FOMC members reiterate patience as interest rate swap pricing balances', source: 'Reuters', category: 'Macroeconomics', sentiment: 'neutral', impactPercent: 55 }
  ]);

  return (
    <div className="rounded-2xl border border-neutral-800 bg-neutral-950/80 p-5 backdrop-blur-md space-y-4" id="market-news-feed">
      <div className="flex items-center justify-between pb-3 border-b border-neutral-900">
        <div className="flex items-center space-x-2">
          <div className="p-2 bg-neutral-900 rounded-lg border border-neutral-800">
            <Newspaper className="h-4 w-4 text-cyan-400" />
          </div>
          <div>
            <h3 className="text-sm font-bold font-sans text-neutral-200">Catalyst News & Sentiment Feed</h3>
            <p className="text-[10px] text-neutral-500 font-mono">Algorithmic sentiment indexes</p>
          </div>
        </div>

        <span className="text-[10px] bg-cyan-950 text-cyan-400 border border-cyan-900 px-2 py-0.5 rounded-full font-mono flex items-center space-x-1">
          <Flame className="h-3 w-3 animate-pulse text-amber-400" />
          <span>Macro Catalysts Live</span>
        </span>
      </div>

      <div className="space-y-3 max-h-[300px] overflow-y-auto pr-1">
        {news.map(item => {
          const isBullish = item.sentiment === 'bullish';
          const isBearish = item.sentiment === 'bearish';

          return (
            <div 
              key={item.id}
              className="p-3 bg-neutral-900/30 border border-neutral-850 hover:bg-neutral-900/50 rounded-xl transition-all flex flex-col justify-between space-y-2"
            >
              <div className="flex items-start justify-between gap-3">
                <span className="text-[9px] bg-neutral-800 text-neutral-400 border border-neutral-850 px-1.5 py-0.5 rounded font-mono">
                  {item.category}
                </span>

                <span className="text-[10px] text-neutral-500 font-mono">
                  {item.time}
                </span>
              </div>

              <a 
                href="#news-expanded" 
                onClick={(e) => { e.preventDefault(); alert(`Full market intelligence reports for "${item.title}" require a VIP account. Upgrade now at settings.`); }}
                className="text-xs font-bold text-neutral-200 hover:text-cyan-400 transition-colors leading-snug"
              >
                {item.title}
              </a>

              <div className="flex items-center justify-between pt-1 border-t border-neutral-900/60">
                <span className="text-[9px] text-neutral-500 font-sans">
                  Via {item.source}
                </span>

                <div className="flex items-center space-x-3">
                  {/* Impact percentage bar */}
                  <div className="flex items-center space-x-1.5">
                    <span className="text-[8px] text-neutral-600 font-mono uppercase">Impact</span>
                    <span className="text-[10px] font-mono text-neutral-400 font-bold">{item.impactPercent}%</span>
                  </div>

                  {/* Sentiment tag */}
                  <span className={`text-[10px] uppercase font-bold font-mono px-1.5 py-0.5 rounded flex items-center space-x-0.5 ${
                    isBullish 
                      ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' 
                      : isBearish 
                      ? 'bg-red-500/10 text-red-500 border border-red-500/20' 
                      : 'bg-neutral-800 text-neutral-400'
                  }`}>
                    {isBullish ? <ArrowUpRight className="h-3 w-3" /> : isBearish ? <ArrowDownRight className="h-3 w-3" /> : <Minus className="h-3 w-3" />}
                    <span>{item.sentiment}</span>
                  </span>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      <div className="bg-gradient-to-r from-neutral-900 to-neutral-900/60 border border-neutral-800/80 p-3 rounded-xl flex items-center justify-between">
        <div className="flex items-center space-x-2.5">
          <TrendingUp className="h-4 w-4 text-cyan-400" />
          <div className="flex flex-col text-left">
            <span className="text-[9px] uppercase font-mono tracking-widest text-neutral-500">Market Risk Bias</span>
            <span className="text-xs font-bold text-emerald-400 font-sans">Risk-On Accumulation State</span>
          </div>
        </div>
        <span className="text-[10px] font-mono font-bold text-neutral-400 pr-1">DXY: 104.22</span>
      </div>
    </div>
  );
}
