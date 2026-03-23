import { Market, Strategy } from './types';

export const MARKETS: Market[] = [
  { id: '1', name: 'EUR/USD', symbol: 'FX:EURUSD', type: 'Forex', price: 1.0845, change: 0.12 },
  { id: '2', name: 'GBP/USD', symbol: 'FX:GBPUSD', type: 'Forex', price: 1.2634, change: -0.05 },
  { id: '3', name: 'Gold', symbol: 'OANDA:XAUUSD', type: 'Metals', price: 2154.20, change: 0.45 },
  { id: '4', name: 'Bitcoin', symbol: 'BINANCE:BTCUSDT', type: 'Crypto', price: 68420.50, change: 2.15 },
  { id: '5', name: 'Ethereum', symbol: 'BINANCE:ETHUSDT', type: 'Crypto', price: 3845.10, change: 1.85 },
  { id: '6', name: 'US30', symbol: 'CURRENCYCOM:US30', type: 'Indices', price: 39120, change: 0.08 },
  { id: '7', name: 'Oil', symbol: 'TVC:USOIL', type: 'Commodities', price: 81.45, change: -0.25 },
];

export const STRATEGIES: Strategy[] = [
  {
    id: 'smc',
    name: 'Smart Money Concepts (SMC)',
    description: 'Focuses on institutional order blocks, liquidity, and market structure shifts.',
    bestConditions: 'Trending markets with clear structure',
    riskLevel: 'Medium',
    suggestedTimeframe: '15m / 1h / 4h',
  },
  {
    id: 'ict',
    name: 'Inner Circle Trader (ICT)',
    description: 'Utilizes fair value gaps, power of three, and killzones.',
    bestConditions: 'High volatility sessions (London/NY)',
    riskLevel: 'High',
    suggestedTimeframe: '1m / 5m / 15m',
  },
  {
    id: 'price-action',
    name: 'Price Action Trading',
    description: 'Trading based on candlestick patterns, support, and resistance.',
    bestConditions: 'All market conditions',
    riskLevel: 'Medium',
    suggestedTimeframe: 'Any',
  },
  {
    id: 'trend-following',
    name: 'Trend Following',
    description: 'Identifying and riding established market trends.',
    bestConditions: 'Strongly trending markets',
    riskLevel: 'Low',
    suggestedTimeframe: '4h / Daily',
  },
  {
    id: 'scalping',
    name: 'Scalping Strategy',
    description: 'Quick trades capturing small price movements.',
    bestConditions: 'High liquidity, low spread',
    riskLevel: 'High',
    suggestedTimeframe: '1m / 5m',
  },
  {
    id: 'breakout',
    name: 'Breakout Trading',
    description: 'Trading when price moves out of a consolidation zone.',
    bestConditions: 'After low volatility periods',
    riskLevel: 'Medium',
    suggestedTimeframe: '15m / 1h',
  },
  {
    id: 'swing',
    name: 'Swing Trading',
    description: 'Capturing price swings over several days or weeks.',
    bestConditions: 'Trending or wide ranging markets',
    riskLevel: 'Medium',
    suggestedTimeframe: '4h / Daily',
  },
  {
    id: 'day-trading',
    name: 'Day Trading',
    description: 'Opening and closing positions within the same day.',
    bestConditions: 'High daily volatility',
    riskLevel: 'Medium',
    suggestedTimeframe: '5m / 15m / 1h',
  },
  {
    id: 'mean-reversion',
    name: 'Mean Reversion',
    description: 'Trading based on the idea that prices return to their average.',
    bestConditions: 'Overextended markets',
    riskLevel: 'Medium',
    suggestedTimeframe: '1h / 4h',
  },
  {
    id: 'news-trading',
    name: 'News Trading',
    description: 'Trading based on economic data releases and news events.',
    bestConditions: 'High impact news releases',
    riskLevel: 'High',
    suggestedTimeframe: '1m / 5m',
  },
];

export const ALL_STRATEGY_NAMES = [
  "Smart Money Concepts (SMC)", "Inner Circle Trader (ICT)", "Price Action Trading",
  "Fundamental Analysis Trading", "Technical Analysis Trading", "Trend Following Strategy",
  "Breakout Trading", "Scalping Strategy", "Swing Trading", "Day Trading",
  "Position Trading", "Range Trading", "Mean Reversion Strategy", "Momentum Trading",
  "Carry Trade Strategy", "News Trading", "Algorithmic Trading", "Grid Trading",
  "Martingale Strategy", "Hedging Strategy"
];
