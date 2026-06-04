import React, { useState } from 'react';
import { Calendar, AlertTriangle, AlertCircle, TrendingUp, Info, HelpCircle } from 'lucide-react';
import { CalendarEvent } from '../types.ts';

export default function EconomicCalendar() {
  const [filterImpact, setFilterImpact] = useState<'all' | 'high'>('all');
  const [events, setEvents] = useState<CalendarEvent[]>([
    { id: '1', time: '12:30 UTC', currency: 'USD', event: 'CPI MoM (Inflation Rate)', impact: 'high', previous: '0.3%', forecast: '0.4%', actual: '0.3%' },
    { id: '2', time: '13:00 UTC', currency: 'USD', event: 'Initial Jobless Claims', impact: 'medium', previous: '215K', forecast: '220K', actual: '218K' },
    { id: '3', time: '14:15 UTC', currency: 'EUR', event: 'ECB President Lagarde Speech', impact: 'high', previous: 'N/A', forecast: 'N/A' },
    { id: '4', time: '15:30 UTC', currency: 'USD', event: 'Natural Gas Storage', impact: 'low', previous: '84B', forecast: '72B', actual: '78B' },
    { id: '5', time: '18:00 UTC', currency: 'GBP', event: 'BOE Governor Bailey Speaks', impact: 'high', previous: 'N/A', forecast: 'N/A' },
    { id: '6', time: '19:30 UTC', currency: 'AUD', event: 'RBA Meeting Minutes', impact: 'medium', previous: '4.35%', forecast: '4.35%' },
  ]);

  const filteredEvents = filterImpact === 'high' 
    ? events.filter(e => e.impact === 'high') 
    : events;

  return (
    <div className="rounded-2xl border border-neutral-800 bg-neutral-950/80 p-5 backdrop-blur-md space-y-4" id="fx-economic-calendar">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-neutral-900">
        <div className="flex items-center space-x-2">
          <div className="p-2 bg-neutral-900 rounded-lg border border-neutral-800">
            <Calendar className="h-4 w-4 text-emerald-400" />
          </div>
          <div>
            <h3 className="text-sm font-bold font-sans text-neutral-200">Economic Catalyst Calendar</h3>
            <p className="text-[10px] text-neutral-500 font-mono">Institutional IPDA timing triggers</p>
          </div>
        </div>

        {/* Filter Impact alerts */}
        <div className="flex items-center space-x-1 bg-neutral-900/60 p-1 rounded-lg border border-neutral-800 self-start sm:self-auto">
          <button
            onClick={() => setFilterImpact('all')}
            className={`px-2.5 py-1 text-[10px] uppercase font-mono rounded ${
              filterImpact === 'all' 
                ? 'bg-neutral-800 text-neutral-100 font-bold' 
                : 'text-neutral-400 hover:text-neutral-200'
            }`}
          >
            All Impacts
          </button>
          <button
            onClick={() => setFilterImpact('high')}
            className={`px-2.5 py-1 text-[10px] uppercase font-mono rounded flex items-center space-x-1 ${
              filterImpact === 'high' 
                ? 'bg-red-950/40 text-red-400 border border-red-900/50 font-bold' 
                : 'text-neutral-400 hover:text-neutral-200'
            }`}
          >
            <AlertTriangle className="h-3 w-3" />
            <span>High Impact Only</span>
          </button>
        </div>
      </div>

      <div className="space-y-2 max-h-[300px] overflow-y-auto pr-1">
        {filteredEvents.map(ev => {
          const isHigh = ev.impact === 'high';
          const isMedium = ev.impact === 'medium';
          
          return (
            <div 
              key={ev.id}
              className={`p-3 rounded-xl border flex items-center justify-between gap-4 transition-all ${
                isHigh 
                  ? 'bg-red-950/5 border-red-950/80 hover:bg-red-950/10' 
                  : 'bg-neutral-900/25 border-neutral-900/70 hover:bg-neutral-900/40'
              }`}
            >
              <div className="flex items-start space-x-3 min-w-0">
                <div className="flex flex-col items-center shrink-0">
                  <span className="text-[10px] font-mono text-neutral-400 font-bold">{ev.time.split(' ')[0]}</span>
                  <span className="text-[8px] font-mono text-cyan-400 font-bold uppercase">{ev.time.split(' ')[1]}</span>
                </div>

                <div className="min-w-0">
                  <div className="flex items-center space-x-2">
                    <span className="text-xs font-black font-mono text-neutral-300 bg-neutral-900 px-1.5 py-0.5 rounded border border-neutral-800/80">
                      {ev.currency}
                    </span>
                    <span className={`text-[9px] uppercase font-bold tracking-widest px-1.5 py-0.5 rounded-full ${
                      isHigh 
                        ? 'bg-red-500/10 text-red-400 border border-red-500/20' 
                        : isMedium 
                        ? 'bg-amber-500/10 text-amber-400 border border-amber-500/20' 
                        : 'bg-neutral-800 text-neutral-400'
                    }`}>
                      {ev.impact} impact
                    </span>
                  </div>
                  <h4 className="text-xs font-semibold text-neutral-200 mt-1 truncate">
                    {ev.event}
                  </h4>
                </div>
              </div>

              {/* Data numbers Columns */}
              <div className="flex items-center space-x-4 shrink-0">
                <div className="flex flex-col items-end">
                  <span className="text-[8px] text-neutral-500 font-mono uppercase tracking-widest">Forecast</span>
                  <span className="text-xs font-mono text-neutral-400">{ev.forecast}</span>
                </div>

                <div className="flex flex-col items-end">
                  <span className="text-[8px] text-neutral-500 font-mono uppercase tracking-widest">Previous</span>
                  <span className="text-xs font-mono text-neutral-400">{ev.previous}</span>
                </div>

                {ev.actual && (
                  <div className="flex flex-col items-end border-l border-neutral-900 pl-3">
                    <span className="text-[8px] text-neutral-500 font-mono uppercase tracking-widest">Actual</span>
                    <span className={`text-xs font-mono font-bold ${
                      ev.actual === ev.forecast 
                        ? 'text-neutral-300' 
                        : parseFloat(ev.actual) >= parseFloat(ev.forecast) 
                        ? 'text-emerald-400' 
                        : 'text-red-400'
                    }`}>
                      {ev.actual}
                    </span>
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>

      <div className="pt-2 flex items-center space-x-2 text-[10px] text-neutral-400 bg-neutral-900/30 border border-neutral-850 p-2.5 rounded-xl">
        <Info className="h-3.5 w-3.5 text-cyan-400 shrink-0" />
        <p className="leading-snug">
          High impact events typically yield erratic algorithmic sweeps. It is advised to avoid opening new ICT positions 15 minutes before or after USD high impact releases.
        </p>
      </div>
    </div>
  );
}
