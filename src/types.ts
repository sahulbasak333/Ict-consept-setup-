export interface User {
  id: string;
  email: string;
  username: string;
  avatarUrl: string;
  token?: string;
  tier: 'Free' | 'Pro' | 'VIP';
  createdAt: string;
}

export type Timeframe = 'M5' | 'M15' | 'H1' | 'H4' | 'Daily';

export interface SignalParsed {
  pairName: string;
  direction: 'BUY' | 'SELL';
  timeframe: Timeframe;
  entryPrice: number;
  stopLoss: number;
  takeProfit1: number;
  takeProfit2: number;
  riskRewardRatio: number;
  confidenceScore: number;
  smcReason: string;
  ictReason: string;
  marketStructure: {
    bos: boolean;
    choch: boolean;
    orderBlocks: string[];
    fvg: string[];
    liquiditySweeps: string[];
    premiumDiscountZone: 'Premium' | 'Discount' | 'Equilibrium';
    killzoneActive: string;
  };
}

export interface TradingSignal {
  id: string;
  pairName: string;
  timeframe: Timeframe;
  direction: 'BUY' | 'SELL';
  entryPrice: number;
  stopLoss: number;
  takeProfit1: number;
  takeProfit2: number;
  riskRewardRatio: number;
  confidenceScore: number;
  smcReason: string;
  ictReason: string;
  marketStructure: any;
  imageUrl?: string;
  createdBy: string;
  createdAt: string;
}

export interface WatchlistItem {
  pair: string;
  price: number;
  changePercent: number;
  high: number;
  low: number;
  type: 'forex' | 'crypto';
}

export interface CalendarEvent {
  id: string;
  time: string;
  currency: string;
  event: string;
  impact: 'low' | 'medium' | 'high';
  previous: string;
  forecast: string;
  actual?: string;
}

export interface NewsFeedItem {
  id: string;
  time: string;
  title: string;
  source: string;
  category: 'Forex' | 'Crypto' | 'Macroeconomics';
  sentiment: 'bullish' | 'bearish' | 'neutral';
  impactPercent: number;
}
