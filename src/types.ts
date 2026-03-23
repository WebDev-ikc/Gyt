export type MarketType = 'Forex' | 'Metals' | 'Crypto' | 'Indices' | 'Commodities';

export interface Market {
  id: string;
  name: string;
  symbol: string;
  type: MarketType;
  price: number;
  change: number;
}

export interface Strategy {
  id: string;
  name: string;
  description: string;
  bestConditions: string;
  riskLevel: 'Low' | 'Medium' | 'High';
  suggestedTimeframe: string;
}

export interface TradeSignal {
  bias: 'Buy' | 'Sell' | 'Neutral';
  entry: string;
  stopLoss: string;
  takeProfit: string[];
  riskReward: string;
  confidence: number;
  reasoning: string;
  timeframe: string;
  invalidations: string;
}

export interface TradeRecord {
  id: string;
  symbol: string;
  type: 'Buy' | 'Sell';
  entryPrice: number;
  exitPrice?: number;
  status: 'Planned' | 'Open' | 'Closed' | 'Invalidated';
  pnl?: number;
  strategy: string;
  timestamp: number;
  notes?: string;
}
