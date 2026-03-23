import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  BarChart3, 
  LayoutDashboard, 
  Calculator, 
  History, 
  BookOpen, 
  Settings, 
  Search, 
  Bell, 
  User,
  ChevronRight,
  TrendingUp,
  TrendingDown,
  Target,
  ShieldAlert,
  Zap,
  RefreshCw,
  Plus,
  Trash2,
  Save,
  MessageSquare,
  Send
} from 'lucide-react';
import { cn } from '../../lib/utils';
import { MARKETS, STRATEGIES, ALL_STRATEGY_NAMES } from '../../constants';
import { Market, Strategy, TradeSignal, TradeRecord } from '../../types';
import TradingViewWidget from './TradingViewWidget';
import { generateTradeAnalysis, chatWithAi } from '../../services/aiService';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, AreaChart, Area } from 'recharts';

const Dashboard: React.FC = () => {
  const [activeTab, setActiveTab] = useState('analysis');
  const [selectedMarket, setSelectedMarket] = useState<Market>(MARKETS[0]);
  const [selectedStrategy, setSelectedStrategy] = useState<Strategy>(STRATEGIES[0]);
  const [aiSignal, setAiSignal] = useState<TradeSignal | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [tradeHistory, setTradeHistory] = useState<TradeRecord[]>([]);
  
  // Chat State
  const [chatMessages, setChatMessages] = useState<{ role: 'user' | 'model', text: string }[]>([
    { role: 'model', text: 'Hello! I am your AI Trading Assistant. Select a market and strategy, and ask me anything about the current setup.' }
  ]);
  const [chatInput, setChatInput] = useState('');
  const [isChatLoading, setIsChatLoading] = useState(false);
  
  // Calculator State
  const [calcData, setCalcData] = useState({
    balance: 10000,
    risk: 1,
    entry: 0,
    stopLoss: 0,
  });

  useEffect(() => {
    try {
      const saved = localStorage.getItem('trade_history');
      if (saved) setTradeHistory(JSON.parse(saved));
    } catch (e) {
      console.error("Failed to load trade history from localStorage:", e);
    }
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem('trade_history', JSON.stringify(tradeHistory));
    } catch (e) {
      console.error("Failed to save trade history to localStorage:", e);
    }
  }, [tradeHistory]);

  const handleAnalyze = async () => {
    setIsAnalyzing(true);
    const signal = await generateTradeAnalysis(selectedMarket.name, selectedStrategy.name, '1h');
    setAiSignal(signal);
    setIsAnalyzing(false);
  };

  const addTradeToJournal = (type: 'Buy' | 'Sell') => {
    if (!aiSignal) return;
    const newTrade: TradeRecord = {
      id: Math.random().toString(36).substr(2, 9),
      symbol: selectedMarket.name,
      type,
      entryPrice: parseFloat(aiSignal.entry) || selectedMarket.price,
      status: 'Planned',
      strategy: selectedStrategy.name,
      timestamp: Date.now(),
      notes: aiSignal.reasoning
    };
    setTradeHistory([newTrade, ...tradeHistory]);
  };

  const deleteTrade = (id: string) => {
    setTradeHistory(tradeHistory.filter(t => t.id !== id));
  };

  const handleSendMessage = async () => {
    if (!chatInput.trim() || isChatLoading) return;
    
    const userMessage = { role: 'user' as const, text: chatInput };
    setChatMessages(prev => [...prev, userMessage]);
    setChatInput('');
    setIsChatLoading(true);
    
    try {
      const response = await chatWithAi(
        selectedMarket.name, 
        selectedStrategy.name, 
        [...chatMessages, userMessage]
      );
      setChatMessages(prev => [...prev, { role: 'model', text: response }]);
    } catch (error) {
      console.error("Chat error:", error);
      setChatMessages(prev => [...prev, { role: 'model', text: "Sorry, I encountered an error. Please try again." }]);
    } finally {
      setIsChatLoading(false);
    }
  };

  const pnlData = tradeHistory
    .filter(t => t.status === 'Closed')
    .map((t, i) => ({ name: i, pnl: t.pnl || 0 }))
    .reduce((acc: any[], curr) => {
      const prev = acc.length > 0 ? acc[acc.length - 1].total : 0;
      acc.push({ name: curr.name, total: prev + curr.pnl });
      return acc;
    }, [{ name: 'Start', total: 0 }]);

  const navItems = [
    { id: 'analysis', icon: LayoutDashboard, label: 'Analysis' },
    { id: 'chat', icon: MessageSquare, label: 'AI Chat' },
    { id: 'markets', icon: BarChart3, label: 'Markets' },
    { id: 'calculator', icon: Calculator, label: 'Calculator' },
    { id: 'journal', icon: BookOpen, label: 'Journal' },
    { id: 'history', icon: History, label: 'History' },
  ];

  return (
    <div className="flex flex-col md:flex-row h-screen bg-[#050505] text-white overflow-hidden">
      {/* Sidebar - Desktop Only */}
      <aside className="hidden md:flex w-20 lg:w-64 border-r border-white/5 bg-[#0a0a0a] flex-col">
        <div className="p-6 flex items-center gap-3">
          <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center shrink-0">
            <TrendingUp className="w-5 h-5" />
          </div>
          <span className="font-bold hidden lg:block tracking-tight">DERIV ANALYZER</span>
        </div>

        <nav className="flex-1 px-4 space-y-2 mt-4">
          {navItems.map((item) => (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id)}
              className={cn(
                "w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all",
                activeTab === item.id 
                  ? "bg-blue-600 text-white shadow-lg shadow-blue-600/20" 
                  : "text-gray-500 hover:text-white hover:bg-white/5"
              )}
            >
              <item.icon className="w-5 h-5" />
              <span className="font-medium hidden lg:block">{item.label}</span>
            </button>
          ))}
        </nav>

        <div className="p-4 border-t border-white/5">
          <button className="w-full flex items-center gap-3 px-4 py-3 text-gray-500 hover:text-white transition-colors">
            <Settings className="w-5 h-5" />
            <span className="font-medium hidden lg:block">Settings</span>
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col overflow-hidden pb-20 md:pb-0">
        {/* Topbar */}
        <header className="h-16 border-b border-white/5 bg-[#0a0a0a] flex items-center justify-between px-4 md:px-8 shrink-0">
          <div className="flex items-center gap-4 bg-white/5 px-4 py-2 rounded-full border border-white/10 w-full max-w-[200px] md:max-w-96">
            <Search className="w-4 h-4 text-gray-500 shrink-0" />
            <input 
              type="text" 
              placeholder="Search..." 
              className="bg-transparent border-none outline-none text-sm w-full"
            />
          </div>
          <div className="flex items-center gap-3 md:gap-6">
            <div className="hidden sm:flex items-center gap-2">
              <span className="w-2 h-2 bg-emerald-500 rounded-full animate-pulse" />
              <span className="text-[10px] font-medium text-gray-400 uppercase tracking-widest">Live</span>
            </div>
            <button className="p-2 text-gray-500 hover:text-white transition-colors">
              <Bell className="w-5 h-5" />
            </button>
            <div className="w-8 h-8 bg-white/10 rounded-full flex items-center justify-center">
              <User className="w-4 h-4" />
            </div>
          </div>
        </header>

        {/* Dashboard Area */}
        <div className="flex-1 overflow-y-auto p-4 md:p-8">
          <AnimatePresence mode="wait">
            {activeTab === 'chat' && (
              <motion.div 
                key="chat"
                initial={{ opacity: 0, scale: 0.98 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.98 }}
                className="h-full flex flex-col max-w-4xl mx-auto w-full bg-[#0a0a0a] border border-white/5 rounded-2xl overflow-hidden"
              >
                <div className="p-4 border-b border-white/5 bg-white/5 flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-blue-600 rounded-full flex items-center justify-center">
                      <Zap className="w-5 h-5 text-white" />
                    </div>
                    <div>
                      <h3 className="font-bold text-sm">AI Market Assistant</h3>
                      <p className="text-[10px] text-gray-400 uppercase tracking-wider">Analyzing {selectedMarket.name} • {selectedStrategy.name}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="w-2 h-2 bg-emerald-500 rounded-full" />
                    <span className="text-[10px] font-medium text-gray-400 uppercase">Online</span>
                  </div>
                </div>

                <div className="flex-1 overflow-y-auto p-4 space-y-4 no-scrollbar">
                  {chatMessages.map((msg, i) => (
                    <div 
                      key={i} 
                      className={cn(
                        "flex",
                        msg.role === 'user' ? "justify-end" : "justify-start"
                      )}
                    >
                      <div className={cn(
                        "max-w-[80%] p-3 rounded-2xl text-sm",
                        msg.role === 'user' 
                          ? "bg-blue-600 text-white rounded-tr-none" 
                          : "bg-white/5 border border-white/10 text-gray-200 rounded-tl-none"
                      )}>
                        {msg.text}
                      </div>
                    </div>
                  ))}
                  {isChatLoading && (
                    <div className="flex justify-start">
                      <div className="bg-white/5 border border-white/10 p-3 rounded-2xl rounded-tl-none flex items-center gap-2">
                        <div className="w-1 h-1 bg-gray-400 rounded-full animate-bounce" />
                        <div className="w-1 h-1 bg-gray-400 rounded-full animate-bounce [animation-delay:0.2s]" />
                        <div className="w-1 h-1 bg-gray-400 rounded-full animate-bounce [animation-delay:0.4s]" />
                      </div>
                    </div>
                  )}
                </div>

                <div className="p-4 border-t border-white/5 bg-white/5">
                  <div className="flex gap-2">
                    <input 
                      type="text" 
                      value={chatInput}
                      onChange={(e) => setChatInput(e.target.value)}
                      onKeyPress={(e) => e.key === 'Enter' && handleSendMessage()}
                      placeholder="Ask about market structure, entry zones, or strategy details..."
                      className="flex-1 bg-black/40 border border-white/10 rounded-xl px-4 py-3 text-sm outline-none focus:border-blue-500 transition-all"
                    />
                    <button 
                      onClick={handleSendMessage}
                      disabled={isChatLoading || !chatInput.trim()}
                      className="w-12 h-12 bg-blue-600 hover:bg-blue-500 disabled:opacity-50 disabled:hover:bg-blue-600 rounded-xl flex items-center justify-center transition-all shrink-0"
                    >
                      <Send className="w-5 h-5" />
                    </button>
                  </div>
                </div>
              </motion.div>
            )}
            {activeTab === 'analysis' && (
              <motion.div 
                key="analysis"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="grid grid-cols-12 gap-4 md:gap-6 h-full"
              >
                {/* Left: Chart & Market Selector */}
                <div className="col-span-12 lg:col-span-8 space-y-4 md:space-y-6">
                  {/* Market Selector Tabs */}
                  <div className="flex gap-1 p-1 bg-white/5 rounded-xl border border-white/10 w-full overflow-x-auto no-scrollbar">
                    {['Forex', 'Metals', 'Crypto', 'Indices', 'Commodities'].map((type) => (
                      <button
                        key={type}
                        className="px-3 md:px-4 py-2 rounded-lg text-xs md:text-sm font-medium hover:bg-white/5 transition-colors whitespace-nowrap"
                      >
                        {type}
                      </button>
                    ))}
                  </div>

                  {/* Chart Panel */}
                  <div className="bg-[#0a0a0a] border border-white/5 rounded-2xl overflow-hidden h-[350px] md:h-[500px] relative">
                    <div className="absolute top-4 left-4 z-10 flex items-center gap-3 bg-black/60 backdrop-blur-md p-2 rounded-lg border border-white/10">
                      <span className="font-bold text-xs md:text-sm">{selectedMarket.name}</span>
                      <span className={cn("text-[10px] md:text-xs font-medium", selectedMarket.change > 0 ? "text-emerald-400" : "text-red-400")}>
                        {selectedMarket.change > 0 ? '+' : ''}{selectedMarket.change}%
                      </span>
                    </div>
                    <TradingViewWidget symbol={selectedMarket.symbol} />
                  </div>

                  {/* Strategy Selector */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3 md:gap-4">
                    {STRATEGIES.map((strat) => (
                      <button
                        key={strat.id}
                        onClick={() => setSelectedStrategy(strat)}
                        className={cn(
                          "p-3 md:p-4 rounded-xl border text-left transition-all",
                          selectedStrategy.id === strat.id 
                            ? "bg-blue-600/10 border-blue-600" 
                            : "bg-white/5 border-white/10 hover:border-white/20"
                        )}
                      >
                        <h4 className="font-bold text-xs md:text-sm mb-1">{strat.name}</h4>
                        <p className="text-[10px] md:text-xs text-gray-400 line-clamp-1">{strat.description}</p>
                      </button>
                    ))}
                  </div>
                </div>

                {/* Right: AI Analysis & Calculator */}
                <div className="col-span-12 lg:col-span-4 space-y-4 md:space-y-6">
                  {/* AI Signal Box */}
                  <div className="bg-gradient-to-br from-blue-600/20 to-emerald-600/20 border border-blue-500/30 rounded-2xl p-4 md:p-6 relative overflow-hidden">
                    <div className="absolute top-0 right-0 p-4">
                      <Zap className="w-6 h-6 text-blue-400 opacity-50" />
                    </div>
                    <h3 className="text-lg font-bold mb-4 flex items-center gap-2">
                      AI Trade Setup
                      {isAnalyzing && <RefreshCw className="w-4 h-4 animate-spin text-blue-400" />}
                    </h3>

                    {!aiSignal && !isAnalyzing ? (
                      <div className="text-center py-8">
                        <p className="text-gray-400 text-sm mb-4">Select a strategy and run analysis to get AI trade ideas.</p>
                        <button 
                          onClick={handleAnalyze}
                          className="w-full py-3 bg-blue-600 hover:bg-blue-500 rounded-xl font-bold transition-all"
                        >
                          Run AI Analysis
                        </button>
                      </div>
                    ) : aiSignal ? (
                      <div className="space-y-4">
                        <div className="flex items-center justify-between">
                          <span className="text-sm text-gray-400">Market Bias</span>
                          <span className={cn(
                            "px-3 py-1 rounded-full text-xs font-bold uppercase",
                            aiSignal.bias === 'Buy' ? "bg-emerald-500/20 text-emerald-400" : 
                            aiSignal.bias === 'Sell' ? "bg-red-500/20 text-red-400" : "bg-gray-500/20 text-gray-400"
                          )}>
                            {aiSignal.bias}
                          </span>
                        </div>
                        <div className="grid grid-cols-2 gap-4">
                          <div className="bg-white/5 p-3 rounded-lg border border-white/5">
                            <span className="text-[10px] text-gray-500 uppercase block mb-1">Entry Zone</span>
                            <span className="font-mono text-sm">{aiSignal.entry}</span>
                          </div>
                          <div className="bg-white/5 p-3 rounded-lg border border-white/5">
                            <span className="text-[10px] text-gray-500 uppercase block mb-1">Stop Loss</span>
                            <span className="font-mono text-sm text-red-400">{aiSignal.stopLoss}</span>
                          </div>
                        </div>
                        <div className="bg-white/5 p-3 rounded-lg border border-white/5">
                          <span className="text-[10px] text-gray-500 uppercase block mb-1">Take Profit Targets</span>
                          <div className="flex flex-wrap gap-2">
                            {aiSignal.takeProfit.map((tp, i) => (
                              <span key={i} className="font-mono text-sm text-emerald-400">TP{i+1}: {tp}</span>
                            ))}
                          </div>
                        </div>
                        <div className="flex items-center justify-between text-sm">
                          <span className="text-gray-400">Risk/Reward</span>
                          <span className="font-bold text-blue-400">{aiSignal.riskReward}</span>
                        </div>
                        <div className="flex items-center justify-between text-sm">
                          <span className="text-gray-400">Confidence</span>
                          <div className="flex items-center gap-2">
                            <div className="w-24 h-1.5 bg-white/10 rounded-full overflow-hidden">
                              <div className="h-full bg-blue-500" style={{ width: `${aiSignal.confidence}%` }} />
                            </div>
                            <span className="font-bold">{aiSignal.confidence}%</span>
                          </div>
                        </div>
                        <p className="text-xs text-gray-400 leading-relaxed italic">
                          "{aiSignal.reasoning}"
                        </p>
                        <div className="flex gap-2 pt-2">
                          <button 
                            onClick={() => addTradeToJournal(aiSignal.bias === 'Sell' ? 'Sell' : 'Buy')}
                            className="flex-1 py-2 bg-white/10 hover:bg-white/20 rounded-lg text-xs font-bold transition-all flex items-center justify-center gap-2"
                          >
                            <Save className="w-3 h-3" /> Save Plan
                          </button>
                          <button 
                            onClick={() => setActiveTab('chat')}
                            className="flex-1 py-2 bg-blue-600/20 hover:bg-blue-600/30 text-blue-400 rounded-lg text-xs font-bold transition-all flex items-center justify-center gap-2"
                          >
                            <MessageSquare className="w-3 h-3" /> Chat Analysis
                          </button>
                          <button 
                            onClick={handleAnalyze}
                            className="p-2 bg-white/10 hover:bg-white/20 rounded-lg transition-all"
                          >
                            <RefreshCw className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    ) : (
                      <div className="flex flex-col items-center justify-center py-12 space-y-4">
                        <RefreshCw className="w-8 h-8 animate-spin text-blue-500" />
                        <p className="text-sm text-gray-400">AI is scanning market structure...</p>
                      </div>
                    )}
                  </div>

                  {/* Quick Calculator */}
                  <div className="bg-[#0a0a0a] border border-white/5 rounded-2xl p-6">
                    <h3 className="text-sm font-bold mb-4 flex items-center gap-2">
                      <Calculator className="w-4 h-4 text-gray-400" />
                      Position Calculator
                    </h3>
                    <div className="space-y-4">
                      <div>
                        <label className="text-[10px] text-gray-500 uppercase block mb-1">Account Balance ($)</label>
                        <input 
                          type="number" 
                          value={isNaN(calcData.balance) ? '' : calcData.balance}
                          onChange={(e) => {
                            const val = e.target.value === '' ? NaN : parseFloat(e.target.value);
                            setCalcData({...calcData, balance: val});
                          }}
                          className="w-full bg-white/5 border border-white/10 rounded-lg px-3 py-2 text-sm outline-none focus:border-blue-500"
                        />
                      </div>
                      <div className="grid grid-cols-2 gap-4">
                        <div>
                          <label className="text-[10px] text-gray-500 uppercase block mb-1">Risk (%)</label>
                          <input 
                            type="number" 
                            value={isNaN(calcData.risk) ? '' : calcData.risk}
                            onChange={(e) => {
                              const val = e.target.value === '' ? NaN : parseFloat(e.target.value);
                              setCalcData({...calcData, risk: val});
                            }}
                            className="w-full bg-white/5 border border-white/10 rounded-lg px-3 py-2 text-sm outline-none focus:border-blue-500"
                          />
                        </div>
                        <div>
                          <label className="text-[10px] text-gray-500 uppercase block mb-1">Stop Loss (Pips)</label>
                          <input 
                            type="number" 
                            value={isNaN(calcData.stopLoss) ? '' : calcData.stopLoss}
                            onChange={(e) => {
                              const val = e.target.value === '' ? NaN : parseFloat(e.target.value);
                              setCalcData({...calcData, stopLoss: val});
                            }}
                            placeholder="20"
                            className="w-full bg-white/5 border border-white/10 rounded-lg px-3 py-2 text-sm outline-none focus:border-blue-500"
                          />
                        </div>
                      </div>
                      <div className="pt-4 border-t border-white/5">
                        <div className="flex justify-between items-center mb-2">
                          <span className="text-xs text-gray-400">Risk Amount</span>
                          <span className="text-sm font-bold text-red-400">
                            ${((isNaN(calcData.balance) ? 0 : calcData.balance) * ((isNaN(calcData.risk) ? 0 : calcData.risk) / 100)).toFixed(2)}
                          </span>
                        </div>
                        <div className="flex justify-between items-center">
                          <span className="text-xs text-gray-400">Suggested Lot Size</span>
                          <span className="text-sm font-bold text-emerald-400">0.15 Lots</span>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </motion.div>
            )}

            {activeTab === 'journal' && (
              <motion.div 
                key="journal"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className="space-y-6"
              >
                <div className="flex items-center justify-between">
                  <h2 className="text-2xl font-bold">Trade Journal</h2>
                  <button className="px-4 py-2 bg-blue-600 rounded-lg text-sm font-bold flex items-center gap-2">
                    <Plus className="w-4 h-4" /> New Entry
                  </button>
                </div>

                <div className="grid grid-cols-1 gap-4">
                  {tradeHistory.length === 0 ? (
                    <div className="bg-white/5 border border-dashed border-white/10 rounded-2xl p-12 text-center">
                      <BookOpen className="w-12 h-12 text-gray-600 mx-auto mb-4" />
                      <p className="text-gray-400">No trade plans saved yet. Start by analyzing a market.</p>
                    </div>
                  ) : (
                    tradeHistory.map((trade) => (
                      <div key={trade.id} className="bg-[#0a0a0a] border border-white/5 rounded-2xl p-6 flex items-center justify-between group">
                        <div className="flex items-center gap-6">
                          <div className={cn(
                            "w-12 h-12 rounded-xl flex items-center justify-center",
                            trade.type === 'Buy' ? "bg-emerald-500/10 text-emerald-400" : "bg-red-500/10 text-red-400"
                          )}>
                            {trade.type === 'Buy' ? <TrendingUp className="w-6 h-6" /> : <TrendingDown className="w-6 h-6" />}
                          </div>
                          <div>
                            <div className="flex items-center gap-3 mb-1">
                              <h4 className="font-bold">{trade.symbol}</h4>
                              <span className="text-[10px] px-2 py-0.5 bg-white/5 rounded text-gray-400 uppercase tracking-wider">{trade.strategy}</span>
                            </div>
                            <p className="text-xs text-gray-500">{new Date(trade.timestamp).toLocaleString()}</p>
                          </div>
                        </div>
                        <div className="flex items-center gap-8">
                          <div className="text-right">
                            <span className="text-[10px] text-gray-500 uppercase block mb-1">Status</span>
                            <span className={cn(
                              "text-xs font-bold px-2 py-1 rounded",
                              trade.status === 'Planned' ? "bg-blue-500/10 text-blue-400" : 
                              trade.status === 'Open' ? "bg-emerald-500/10 text-emerald-400" : "bg-gray-500/10 text-gray-400"
                            )}>{trade.status}</span>
                          </div>
                          <button 
                            onClick={() => deleteTrade(trade.id)}
                            className="p-2 text-gray-600 hover:text-red-400 transition-colors opacity-0 group-hover:opacity-100"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                          <ChevronRight className="w-5 h-5 text-gray-700" />
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </motion.div>
            )}

            {activeTab === 'history' && (
              <motion.div 
                key="history"
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                className="space-y-6"
              >
                <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                  {[
                    { label: 'Total PnL', value: '$2,450.00', color: 'text-emerald-400' },
                    { label: 'Win Rate', value: '68%', color: 'text-blue-400' },
                    { label: 'Avg RR', value: '1:2.4', color: 'text-white' },
                    { label: 'Total Trades', value: '42', color: 'text-gray-400' },
                  ].map((stat, i) => (
                    <div key={i} className="bg-[#0a0a0a] border border-white/5 rounded-2xl p-6">
                      <span className="text-xs text-gray-500 uppercase block mb-2">{stat.label}</span>
                      <span className={cn("text-2xl font-bold", stat.color)}>{stat.value}</span>
                    </div>
                  ))}
                </div>

                <div className="bg-[#0a0a0a] border border-white/5 rounded-2xl p-8">
                  <h3 className="text-lg font-bold mb-8">Equity Curve</h3>
                  <div className="h-[300px] w-full">
                    <ResponsiveContainer width="100%" height="100%">
                      <AreaChart data={pnlData}>
                        <defs>
                          <linearGradient id="colorTotal" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.3}/>
                            <stop offset="95%" stopColor="#3b82f6" stopOpacity={0}/>
                          </linearGradient>
                        </defs>
                        <CartesianGrid strokeDasharray="3 3" stroke="#ffffff05" vertical={false} />
                        <XAxis dataKey="name" hide />
                        <YAxis stroke="#ffffff20" fontSize={12} />
                        <Tooltip 
                          contentStyle={{ backgroundColor: '#0a0a0a', border: '1px solid #ffffff10', borderRadius: '8px' }}
                          itemStyle={{ color: '#3b82f6' }}
                        />
                        <Area type="monotone" dataKey="total" stroke="#3b82f6" fillOpacity={1} fill="url(#colorTotal)" strokeWidth={2} />
                      </AreaChart>
                    </ResponsiveContainer>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </main>

      {/* Watchlist Sidebar (Right) - Desktop Only */}
      <aside className="w-80 border-l border-white/5 bg-[#0a0a0a] hidden xl:flex flex-col">
        <div className="p-6 border-b border-white/5">
          <h3 className="font-bold flex items-center gap-2">
            <BarChart3 className="w-4 h-4 text-blue-500" />
            Market Watchlist
          </h3>
        </div>
        <div className="flex-1 overflow-y-auto">
          {MARKETS.map((market) => (
            <button
              key={market.id}
              onClick={() => setSelectedMarket(market)}
              className={cn(
                "w-full p-4 flex items-center justify-between hover:bg-white/5 transition-colors border-b border-white/5",
                selectedMarket.id === market.id && "bg-white/5"
              )}
            >
              <div className="text-left">
                <span className="font-bold text-sm block">{market.name}</span>
                <span className="text-[10px] text-gray-500 uppercase">{market.type}</span>
              </div>
              <div className="text-right">
                <span className="font-mono text-sm block">{market.price.toLocaleString()}</span>
                <span className={cn("text-[10px] font-medium", market.change > 0 ? "text-emerald-400" : "text-red-400")}>
                  {market.change > 0 ? '+' : ''}{market.change}%
                </span>
              </div>
            </button>
          ))}
        </div>
        <div className="p-6 bg-blue-600/5 border-t border-white/5">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-8 h-8 bg-blue-500/20 rounded-lg flex items-center justify-center">
              <ShieldAlert className="w-4 h-4 text-blue-400" />
            </div>
            <span className="text-xs font-bold text-blue-400">Risk Warning</span>
          </div>
          <p className="text-[10px] text-gray-500 leading-relaxed">
            Trading involves significant risk. AI analysis is for educational purposes only and does not constitute financial advice.
          </p>
        </div>
      </aside>

      {/* Mobile Bottom Navigation */}
      <div className="md:hidden fixed bottom-0 left-0 right-0 h-16 bg-[#0a0a0a] border-t border-white/5 flex items-center justify-around px-2 z-50">
        {navItems.map((item) => (
          <button
            key={item.id}
            onClick={() => setActiveTab(item.id)}
            className={cn(
              "flex flex-col items-center gap-1 transition-all",
              activeTab === item.id ? "text-blue-500" : "text-gray-500"
            )}
          >
            <item.icon className="w-5 h-5" />
            <span className="text-[10px] font-medium">{item.label}</span>
          </button>
        ))}
      </div>
    </div>
  );
};

export default Dashboard;
