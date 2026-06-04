import fs from 'fs';
import path from 'path';
import { User, TradingSignal } from '../src/types.ts';

// Simple database store file to persist across server edits and restarts.
const DB_DIR = path.join(process.cwd(), 'data');
const USERS_FILE = path.join(DB_DIR, 'users.json');
const SIGNALS_FILE = path.join(DB_DIR, 'signals.json');

// Ensure database directory exists
if (!fs.existsSync(DB_DIR)) {
  fs.mkdirSync(DB_DIR, { recursive: true });
}

// In-Memory Fallbacks if file-writes fail
let usersMemory: User[] = [];
let signalsMemory: TradingSignal[] = [];

// Helper password encoder (mock of simple secure string, no external bcrypt needed for lightweight setup)
function hashPassword(password: string): string {
  return `hashed_${password.split('').reverse().join('')}`;
}

const initialSignals: TradingSignal[] = [
  {
    id: "sig_1",
    pairName: "EURUSD",
    timeframe: "H1",
    direction: "BUY",
    entryPrice: 1.08450,
    stopLoss: 1.08200,
    takeProfit1: 1.08850,
    takeProfit2: 1.09200,
    riskRewardRatio: 3.1,
    confidenceScore: 88,
    createdBy: "AI_Engine",
    createdAt: new Date(Date.now() - 3600000 * 2).toISOString(),
    smcReason: "Price swept sell-side liquidity (SSL) from London session low, followed by a strong bullish displacement leaving a high-quality Fair Value Gap (FVG). Market structure break (BOS) confirmed on M15.",
    ictReason: "ICT Kill Zone overlap (New York Morning session). Price reacted perfectly from the 4-hour bullish Order Block (OB) within the discount zone (< 50% retracement level).",
    marketStructure: {
      bos: true,
      choch: true,
      orderBlocks: ["1.08320 - 1.08440 (Bullish OB)"],
      fvg: ["1.08480 - 1.08560 (Bullish FVG)"],
      liquiditySweeps: ["Asian Low swept during London Open"],
      premiumDiscountZone: "Discount",
      killzoneActive: "New York Morning Session"
    }
  },
  {
    id: "sig_2",
    pairName: "BTCUSD",
    timeframe: "H4",
    direction: "SELL",
    entryPrice: 67350,
    stopLoss: 68100,
    takeProfit1: 65800,
    takeProfit2: 64200,
    riskRewardRatio: 4.2,
    confidenceScore: 92,
    createdBy: "AI_Engine",
    createdAt: new Date(Date.now() - 3600000 * 6).toISOString(),
    smcReason: "Liquidity sweep of the premium equal highs (Buy-side Liquidity). Price reversed aggressively down leading to Change of Character (CHOCH) below intermediate lows.",
    ictReason: "Killzone: London Lunch/New York Open overlap. Price returned to mitigate the bearish Mitigation Block in the Premium equilibrium zone.",
    marketStructure: {
      bos: true,
      choch: true,
      orderBlocks: ["67550 - 67900 (Bearish Mitigation)"],
      fvg: ["67200 - 67450 (Bearish FVG)"],
      liquiditySweeps: ["Premium Equi-highs swept"],
      premiumDiscountZone: "Premium",
      killzoneActive: "London Lunch"
    }
  },
  {
    id: "sig_3",
    pairName: "XAUUSD",
    timeframe: "M15",
    direction: "BUY",
    entryPrice: 2328.50,
    stopLoss: 2322.00,
    takeProfit1: 2338.00,
    takeProfit2: 2346.00,
    riskRewardRatio: 2.7,
    confidenceScore: 84,
    createdBy: "AI_Engine",
    createdAt: new Date(Date.now() - 3600000 * 12).toISOString(),
    smcReason: "Internal structure shifted to bullish. Re-accumulation observed. A 15-minute bullish Order Block was reinforced by consecutive FVG formations.",
    ictReason: "Formed in London Kill Zone. Market Maker Buy Model (MMBM) in Phase 2 of re-accumulation.",
    marketStructure: {
      bos: false,
      choch: true,
      orderBlocks: ["2324.00 - 2327.50 (Bullish OB)"],
      fvg: ["2329.00 - 2331.00"],
      liquiditySweeps: ["Previous Day Low swept"],
      premiumDiscountZone: "Discount",
      killzoneActive: "London Open"
    }
  }
];

// Read from files or fallback
export function getSavedUsers(): any[] {
  try {
    if (fs.existsSync(USERS_FILE)) {
      const data = fs.readFileSync(USERS_FILE, 'utf8');
      return JSON.parse(data);
    }
  } catch (err) {
    console.error("Error reading users:", err);
  }
  return usersMemory;
}

export function saveUsers(users: any[]): void {
  usersMemory = users;
  try {
    fs.writeFileSync(USERS_FILE, JSON.stringify(users, null, 2), 'utf8');
  } catch (err) {
    console.error("Error writing users file:", err);
  }
}

export function getSavedSignals(): TradingSignal[] {
  try {
    if (fs.existsSync(SIGNALS_FILE)) {
      const data = fs.readFileSync(SIGNALS_FILE, 'utf8');
      return JSON.parse(data);
    } else {
      // Seed initial signals
      saveSignals(initialSignals);
      return initialSignals;
    }
  } catch (err) {
    console.error("Error reading signals:", err);
  }
  return signalsMemory.length > 0 ? signalsMemory : initialSignals;
}

export function saveSignals(signals: TradingSignal[]): void {
  signalsMemory = signals;
  try {
    fs.writeFileSync(SIGNALS_FILE, JSON.stringify(signals, null, 2), 'utf8');
  } catch (err) {
    console.error("Error writing signals file:", err);
  }
}

// User credentials and actions
export function registerUser(email: string, username: string, pass: string): { success: boolean; user?: User; error?: string } {
  const users = getSavedUsers();
  const existingByEmail = users.find(u => u.email.toLowerCase() === email.toLowerCase());
  if (existingByEmail) {
    return { success: false, error: "Email already registered" };
  }
  const existingByUsername = users.find(u => u.username.toLowerCase() === username.toLowerCase());
  if (existingByUsername) {
    return { success: false, error: "Username already taken" };
  }

  const newUser: any = {
    id: `usr_${Date.now()}_${Math.floor(Math.random() * 1000)}`,
    email: email.toLowerCase(),
    username,
    passwordHash: hashPassword(pass),
    avatarUrl: `https://api.dicebear.com/7.x/bottts/svg?seed=${encodeURIComponent(username)}`,
    tier: 'Pro', // Provide 'Pro' tier automatically as a premium gesture
    createdAt: new Date().toISOString()
  };

  users.push(newUser);
  saveUsers(users);

  // Return user object without sensitive hash
  const { passwordHash, ...userSession } = newUser;
  return { success: true, user: userSession };
}

export function loginUser(emailOrUsername: string, pass: string): { success: boolean; user?: User; error?: string } {
  const users = getSavedUsers();
  const target = users.find(
    u => u.email.toLowerCase() === emailOrUsername.toLowerCase() || u.username.toLowerCase() === emailOrUsername.toLowerCase()
  );

  if (!target) {
    return { success: false, error: "User not found" };
  }

  const match = hashPassword(pass) === target.passwordHash;
  if (!match) {
    // Check if simple comparison works too or just return fail
    return { success: false, error: "Incorrect password" };
  }

  const { passwordHash, ...userSession } = target;
  return { success: true, user: userSession };
}

export function createSignalDB(signal: Omit<TradingSignal, 'id' | 'createdAt'>): TradingSignal {
  const signals = getSavedSignals();
  const newSignal: TradingSignal = {
    ...signal,
    id: `sig_${Date.now()}_${Math.floor(Math.random() * 1000)}`,
    createdAt: new Date().toISOString()
  };

  signals.unshift(newSignal);
  saveSignals(signals);
  return newSignal;
}
