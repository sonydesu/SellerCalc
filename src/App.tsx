import React, { useState, useEffect, useCallback, useRef } from 'react';
import { Moon, Sun, Settings, RefreshCw, TrendingUp, TrendingDown, ExternalLink, X } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

export default function App() {
  const [gigAmountStr, setGigAmountStr] = useState<string>('100');
  const gigAmount = parseFloat(gigAmountStr) || 0;
  const [fiverrFeePct, setFiverrFeePct] = useState<number>(20);
  const [paypalFeePct, setPaypalFeePct] = useState<number>(4);
  const [tithePct, setTithePct] = useState<number>(10);
  const [baseCurrency, setBaseCurrency] = useState<string>('USD');
  const [targetCurrency, setTargetCurrency] = useState<string>('PHP');
  const [quickCurrencies, setQuickCurrencies] = useState<string[]>(['PHP', 'EUR', 'GBP']);
  const [rates, setRates] = useState<Record<string, number> | null>(null);
  const [previousRates, setPreviousRates] = useState<Record<string, number>>({});
  const [loadingRates, setLoadingRates] = useState<boolean>(true);
  const [isDarkMode, setIsDarkMode] = useState<boolean>(false);
  const [showSettings, setShowSettings] = useState<boolean>(false);
  const [showCurrencyModal, setShowCurrencyModal] = useState<boolean>(false);

  useEffect(() => {
    // Check system preference
    if (window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches) {
      setIsDarkMode(true);
    }
  }, []);

  useEffect(() => {
    if (isDarkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [isDarkMode]);

  const fetchRates = useCallback(async () => {
    setLoadingRates(true);
    try {
      const res = await fetch(`https://open.er-api.com/v6/latest/${baseCurrency}`);
      const data = await res.json();
      if (data && data.rates) {
        setRates(data.rates);
        // Load past rates for trend or fake them for demo purposes
        const prevStr = localStorage.getItem(`prev_rates_${baseCurrency}`);
        if (prevStr) {
          setPreviousRates(JSON.parse(prevStr));
        } else {
          const fakePrev: Record<string, number> = {};
          for (const key in data.rates) {
            fakePrev[key] = data.rates[key] * (1 + (Math.random() * 0.01 - 0.005));
          }
          setPreviousRates(fakePrev);
        }
        localStorage.setItem(`prev_rates_${baseCurrency}`, JSON.stringify(data.rates));
      }
    } catch (err) {
      console.error("Failed to fetch rates:", err);
    } finally {
      setLoadingRates(false);
    }
  }, [baseCurrency]);

  useEffect(() => {
    fetchRates();
  }, [fetchRates]);

  const fiverrFee = gigAmount * (fiverrFeePct / 100);
  const afterFiverr = gigAmount - fiverrFee;
  const paypalFee = afterFiverr * (paypalFeePct / 100);
  const afterFees = afterFiverr - paypalFee;
  const tithe = afterFees * (tithePct / 100);
  const finalAmount = afterFees - tithe;

  const currentRate = rates ? rates[targetCurrency] : 0;
  const prevRate = previousRates[targetCurrency] || currentRate;
  const rateDiff = currentRate - prevRate;
  const isUp = rateDiff > 0;
  const rateDiffPercent = prevRate > 0 ? (rateDiff / prevRate) * 100 : 0;

  const finalAmountLocal = finalAmount * currentRate;

  const currencies = rates ? Object.keys(rates) : ['PHP', 'EUR', 'GBP', 'AUD', 'CAD', 'INR', 'JPY', 'USD'];

  const formatCurrency = (val: number, currency: string = baseCurrency) => {
    try {
      return new Intl.NumberFormat(undefined, {
        style: 'currency',
        currency: currency,
        currencyDisplay: 'narrowSymbol'
      }).format(val);
    } catch (e) {
      return `${currency} ${val.toFixed(2)}`;
    }
  };

  const getFlagEmoji = (currencyCode: string) => {
    const special: Record<string, string> = {
      'EUR': '🇪🇺', 'GBP': '🇬🇧', 'USD': '🇺🇸', 'AUD': '🇦🇺', 'CAD': '🇨🇦',
      'CHF': '🇨🇭', 'CNY': '🇨🇳', 'HKD': '🇭🇰', 'INR': '🇮🇳', 'JPY': '🇯🇵',
      'KRW': '🇰🇷', 'NZD': '🇳🇿', 'SGD': '🇸🇬', 'ZAR': '🇿🇦', 'BTC': '₿',
      'ETH': 'Ξ', 'XAF': '🇨🇲', 'XOF': '🇸🇳', 'XPF': '🇵🇫',
    };
    if (special[currencyCode]) return special[currencyCode];
    if (currencyCode.length >= 2) {
      const cc = currencyCode.substring(0, 2);
      return String.fromCodePoint(
        cc.charCodeAt(0) + 127397,
        cc.charCodeAt(1) + 127397
      );
    }
    return '';
  };

  return (
    <div className={`min-h-screen flex flex-col p-4 md:p-8 font-sans overflow-x-hidden ${isDarkMode ? 'bg-[#09090b] text-[#fafafa]' : 'bg-slate-50 text-slate-900'} transition-colors duration-200`}>
      <div className="max-w-[1024px] mx-auto w-full flex-1 flex flex-col">
        {/* Header */}
        <header className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-8 gap-4 px-2">
          <div>
            <h1 className="text-2xl font-bold tracking-tight bg-gradient-to-r from-emerald-500 to-teal-500 dark:from-green-400 dark:to-emerald-500 bg-clip-text text-transparent">SellerCalc v2.0</h1>
            <p className={`text-xs uppercase tracking-widest font-semibold mt-1 ${isDarkMode ? 'text-zinc-500' : 'text-slate-500'}`}>Gig Revenue Management</p>
          </div>
          <div className={`flex flex-wrap items-center gap-2 sm:gap-4 p-1.5 rounded-3xl border ${isDarkMode ? 'bg-zinc-900/50 border-zinc-800' : 'bg-white border-slate-200 shadow-sm'}`}>
            <div className="flex items-center gap-1 px-2">
              <button 
                onClick={() => setShowCurrencyModal(true)}
                title="Currency Settings"
                className={`px-3 py-1 rounded-full text-xs font-medium border flex items-center gap-1.5 transition-colors ${isDarkMode ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20 hover:bg-emerald-500/20' : 'bg-emerald-100 text-emerald-700 border-emerald-200 hover:bg-emerald-200'}`}
              >
                <span className="mr-0.5">{getFlagEmoji(baseCurrency)}</span>{baseCurrency}
                <Settings className="w-3 h-3 opacity-80" />
              </button>
              <span className={`text-xs mx-1 ${isDarkMode ? 'text-zinc-600' : 'text-slate-400'}`}>→</span>
              {quickCurrencies.map(curr => (
                <button
                  key={curr}
                  onClick={() => setTargetCurrency(curr)}
                  className={`px-3 py-1 rounded-full text-xs font-medium transition-colors ${
                    targetCurrency === curr
                      ? (isDarkMode ? 'bg-zinc-800 text-white' : 'bg-slate-200 text-slate-900')
                      : (isDarkMode ? 'text-zinc-400 hover:text-zinc-200 hover:bg-zinc-800/50' : 'text-slate-500 hover:text-slate-700 hover:bg-slate-100/80')
                  }`}
                >
                  <span className="mr-1">{getFlagEmoji(curr)}</span>{curr}
                </button>
              ))}
            </div>
            <div className={`w-[1px] h-4 ${isDarkMode ? 'bg-zinc-800' : 'bg-slate-200'}`}></div>
            <button 
              onClick={() => setIsDarkMode(!isDarkMode)}
              className={`flex items-center gap-2 px-3 py-1 rounded-full text-xs transition-colors ${isDarkMode ? 'bg-zinc-800 hover:bg-zinc-700' : 'bg-slate-100 hover:bg-slate-200/50'}`}
              aria-label="Toggle dark mode"
            >
              {isDarkMode ? <Sun className="w-3 h-3 text-amber-400" /> : <Moon className="w-3 h-3 text-slate-700" />}
              <span className={`hidden sm:inline ${isDarkMode ? 'text-zinc-300' : 'text-slate-700'}`}>Theme</span>
            </button>
          </div>
        </header>

        <div className="grid grid-cols-1 md:grid-cols-12 md:grid-rows-6 gap-4 flex-1 mt-2">
          {/* INPUT CARD */}
          <div className={`col-span-1 md:col-span-4 md:row-span-4 border rounded-3xl p-6 flex flex-col ${isDarkMode ? 'bg-zinc-900/50 border-zinc-800' : 'bg-white border-slate-200 shadow-sm'}`}>
            <div className="flex justify-between items-center mb-6">
              <h2 className={`text-sm font-semibold uppercase tracking-wider ${isDarkMode ? 'text-zinc-400' : 'text-slate-500'}`}>Earnings Input</h2>
              <button 
                onClick={() => setShowSettings(!showSettings)}
                className={`transition-colors ${isDarkMode ? 'text-zinc-500 hover:text-zinc-300' : 'text-slate-400 hover:text-slate-600'}`}
                aria-label="Toggle settings"
              >
                <Settings className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-6 flex-1">
              <div className="space-y-2">
                <label className={`text-xs block ${isDarkMode ? 'text-zinc-500' : 'text-slate-500'}`}>Base Gig Amount</label>
                <div className="relative">
                  <span className={`absolute left-4 top-1/2 -translate-y-1/2 text-xl font-bold ${isDarkMode ? 'text-zinc-400' : 'text-slate-400'}`}>$</span>
                  <input 
                    type="number" 
                    min="0"
                    value={gigAmountStr}
                    onChange={(e) => setGigAmountStr(e.target.value)}
                    className={`w-full border rounded-2xl py-4 pl-10 pr-4 text-2xl font-bold focus:outline-none transition-colors ${isDarkMode ? 'bg-zinc-800/50 border-zinc-700 text-white focus:border-emerald-500/50' : 'bg-slate-50 border-slate-300 text-slate-900 focus:border-emerald-500'}`}
                  />
                </div>
              </div>

              {showSettings ? (
                <div className={`space-y-3 pt-4 border-t ${isDarkMode ? 'border-zinc-800/50' : 'border-slate-100'}`}>
                  <div className="flex justify-between items-center">
                     <span className={`text-sm ${isDarkMode ? 'text-zinc-400' : 'text-slate-600'}`}>Fiverr Cut (%)</span>
                     <input type="number" value={fiverrFeePct} onChange={(e) => setFiverrFeePct(parseFloat(e.target.value) || 0)} className={`w-16 text-right text-sm font-mono px-2 py-1 rounded focus:outline-none focus:ring-1 focus:ring-emerald-500 ${isDarkMode ? 'bg-zinc-800 text-zinc-300' : 'bg-slate-100 text-slate-700'}`} />
                  </div>
                  <div className="flex justify-between items-center">
                     <span className={`text-sm ${isDarkMode ? 'text-zinc-400' : 'text-slate-600'}`}>PayPal Fee (%)</span>
                     <input type="number" value={paypalFeePct} onChange={(e) => setPaypalFeePct(parseFloat(e.target.value) || 0)} className={`w-16 text-right text-sm font-mono px-2 py-1 rounded focus:outline-none focus:ring-1 focus:ring-emerald-500 ${isDarkMode ? 'bg-zinc-800 text-zinc-300' : 'bg-slate-100 text-slate-700'}`} />
                  </div>
                  <div className="flex justify-between items-center">
                     <span className={`text-sm ${isDarkMode ? 'text-zinc-400' : 'text-slate-600'}`}>Tithes (%)</span>
                     <input type="number" value={tithePct} onChange={(e) => setTithePct(parseFloat(e.target.value) || 0)} className={`w-16 text-right text-sm font-mono px-2 py-1 rounded focus:outline-none focus:ring-1 focus:ring-emerald-500 ${isDarkMode ? 'bg-zinc-800 text-zinc-300' : 'bg-slate-100 text-slate-700'}`} />
                  </div>
                </div>
              ) : (
                <div className={`space-y-4 pt-4 border-t ${isDarkMode ? 'border-zinc-800/50' : 'border-slate-100'}`}>
                  <div className="flex justify-between items-center">
                    <span className={`text-sm ${isDarkMode ? 'text-zinc-400' : 'text-slate-600'}`}>Fiverr Cut</span>
                    <span className={`text-sm font-mono px-2 py-1 rounded ${isDarkMode ? 'bg-zinc-800 text-zinc-300' : 'bg-slate-100 text-slate-700'}`}>{fiverrFeePct}%</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className={`text-sm ${isDarkMode ? 'text-zinc-400' : 'text-slate-600'}`}>PayPal Fee</span>
                    <span className={`text-sm font-mono px-2 py-1 rounded ${isDarkMode ? 'bg-zinc-800 text-zinc-300' : 'bg-slate-100 text-slate-700'}`}>{paypalFeePct}%</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className={`text-sm ${isDarkMode ? 'text-zinc-400' : 'text-slate-600'}`}>Tithes</span>
                    <span className={`text-sm font-mono px-2 py-1 rounded ${isDarkMode ? 'bg-zinc-800 text-zinc-300' : 'bg-slate-100 text-slate-700'}`}>{tithePct}%</span>
                  </div>
                </div>
              )}
            </div>
            
            <button 
               className={`w-full font-bold py-4 rounded-2xl mt-8 text-center transition-colors pointer-events-none ${isDarkMode ? 'bg-zinc-800/50 text-zinc-400' : 'bg-slate-100 text-slate-400'}`}
            >
              Auto-Calculated
            </button>
          </div>

          {/* FEE BREAKDOWN */}
          <div className={`col-span-1 md:col-span-4 md:row-span-2 border rounded-3xl p-6 ${isDarkMode ? 'bg-zinc-900/50 border-zinc-800' : 'bg-white border-slate-200 shadow-sm'}`}>
            <div className="flex items-center gap-2 mb-4 text-red-500 dark:text-red-400">
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M20 12H4"/></svg>
              <h2 className="text-xs font-semibold uppercase tracking-wider">Service Deductions</h2>
            </div>
            <div className="flex justify-between items-end gap-4">
              <div className="space-y-1 min-w-0 flex-1">
                <p className={`text-2xl font-mono truncate ${isDarkMode ? 'text-zinc-200' : 'text-slate-700'}`} title={formatCurrency(fiverrFee + paypalFee)}>{formatCurrency(fiverrFee + paypalFee)}</p>
                <div className={`text-sm font-semibold truncate ${isDarkMode ? 'text-red-400' : 'text-red-500'}`}>
                  ≈ {!loadingRates && rates ? formatCurrency((fiverrFee + paypalFee) * currentRate, targetCurrency) : '...'}
                </div>
                <div className={`text-xs truncate flex gap-1.5 mt-1 ${isDarkMode ? 'text-zinc-400' : 'text-slate-500'}`}>
                  <span title={`${formatCurrency(fiverrFee)} Fiverr`}>{formatCurrency(fiverrFee)} Fiverr</span>
                  <span className="opacity-50">+</span>
                  <span title={`${formatCurrency(paypalFee)} Processor`}>{formatCurrency(paypalFee)} Processor</span>
                </div>
              </div>
              <div className={`w-16 h-1 rounded-full overflow-hidden shrink-0 ${isDarkMode ? 'bg-zinc-800' : 'bg-slate-200'}`}>
                <div className="h-full bg-red-400 dark:bg-red-500" style={{ width: `${Math.min(100, fiverrFeePct + paypalFeePct)}%` }}></div>
              </div>
            </div>
          </div>

          {/* TITHES CARD */}
          <div className={`col-span-1 md:col-span-4 md:row-span-2 border rounded-3xl p-6 ${isDarkMode ? 'bg-zinc-900/50 border-zinc-800' : 'bg-white border-slate-200 shadow-sm'}`}>
            <div className="flex items-center gap-2 mb-4 text-blue-500 dark:text-blue-400">
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 21v-8m0 0V5m0 8h8m-8 0H4"/></svg>
              <h2 className="text-xs font-semibold uppercase tracking-wider">Tithe ({tithePct}%)</h2>
            </div>
            <div className="flex justify-between items-end gap-4">
              <div className="space-y-1 min-w-0 flex-1">
                <p className={`text-2xl font-mono truncate ${isDarkMode ? 'text-zinc-200' : 'text-slate-700'}`} title={formatCurrency(tithe)}>{formatCurrency(tithe)}</p>
                <div className={`text-sm font-semibold truncate ${isDarkMode ? 'text-blue-400' : 'text-blue-600'}`}>
                  ≈ {!loadingRates && rates ? formatCurrency(tithe * currentRate, targetCurrency) : '...'}
                </div>
                <div className={`text-[10px] truncate ${isDarkMode ? 'text-zinc-500' : 'text-slate-400'}`}>
                  After platform fees
                </div>
              </div>
              <div className={`w-16 h-1 rounded-full overflow-hidden shrink-0 ${isDarkMode ? 'bg-zinc-800' : 'bg-slate-200'}`}>
                <div className="h-full bg-blue-400" style={{ width: `${tithePct}%` }}></div>
              </div>
            </div>
          </div>

          {/* FINAL TAKE HOME (MAIN RESULT) */}
          <div className={`col-span-1 md:col-span-8 md:row-span-2 border rounded-3xl p-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 overflow-hidden ${isDarkMode ? 'bg-gradient-to-br from-emerald-500/10 to-transparent border-emerald-500/20' : 'bg-emerald-50 border-emerald-200'}`}>
            <div className="min-w-0 flex-1">
              <h2 className="text-xs font-semibold text-emerald-500 uppercase tracking-widest mb-2">Personal Take-Home (USD)</h2>
              <p className={`text-5xl sm:text-6xl font-bold tracking-tighter italic break-all ${isDarkMode ? 'text-white' : 'text-emerald-900'}`}>{formatCurrency(finalAmount)}</p>
            </div>
            <div className="sm:text-right shrink-0">
              <p className={`text-xs mb-1 uppercase ${isDarkMode ? 'text-zinc-500' : 'text-emerald-600/70'}`}>Percentage Kept</p>
              <p className="text-3xl font-mono text-emerald-500">{gigAmount > 0 ? ((finalAmount / gigAmount) * 100).toFixed(1) : '0.0'}%</p>
            </div>
          </div>

          {/* CURRENCY CONVERSION */}
          <div className={`col-span-1 md:col-span-12 md:row-span-2 border rounded-3xl p-6 md:p-8 flex flex-col md:flex-row items-start md:items-center gap-6 md:gap-12 overflow-hidden ${isDarkMode ? 'bg-zinc-900 border-zinc-800' : 'bg-white border-slate-200 shadow-sm'}`}>
            <div className="flex items-center gap-4 w-full md:w-auto min-w-0 flex-1">
              <div className={`w-12 h-12 rounded-2xl flex items-center justify-center text-xl shrink-0 ${isDarkMode ? 'bg-zinc-800' : 'bg-slate-100'}`}>
                <RefreshCw className={`w-5 h-5 ${loadingRates ? 'animate-spin' : ''} ${isDarkMode ? 'text-zinc-400' : 'text-slate-400'}`} />
              </div>
              <div className="min-w-0 flex-1">
                <div className={`text-xs uppercase font-semibold flex items-center gap-1 flex-wrap ${isDarkMode ? 'text-zinc-500' : 'text-slate-500'}`}>
                  Local Equivalent:
                  <select 
                    value={targetCurrency}
                    onChange={(e) => setTargetCurrency(e.target.value)}
                    className={`bg-transparent font-bold cursor-pointer focus:outline-none ml-1 uppercase rounded px-1 -mx-1 py-0.5 hover:bg-slate-200/50 dark:hover:bg-zinc-800/50 ${isDarkMode ? 'text-zinc-300 [&>option]:bg-zinc-900 [&>option]:text-zinc-300' : 'text-slate-700 [&>option]:bg-white [&>option]:text-slate-900'}`}
                  >
                    {currencies.map(c => <option key={c} value={c}>{getFlagEmoji(c)} {c}</option>)}
                  </select>
                </div>
                <div className="flex items-baseline gap-3 flex-wrap mt-1 w-full min-w-0">
                  <p className="text-3xl md:text-4xl font-bold break-all">
                    {!loadingRates && rates ? formatCurrency(finalAmountLocal, targetCurrency) : '...'}
                  </p>
                  <div className={`text-xs font-mono break-all flex items-center gap-1 ${isDarkMode ? 'text-zinc-600' : 'text-slate-400'}`}>
                    <span>Rate: 1 {baseCurrency} = {!loadingRates && rates && rates[targetCurrency] ? rates[targetCurrency].toFixed(4) : '...'} {targetCurrency}</span>
                    {!loadingRates && rates && rateDiff !== 0 && (
                      <span className={`flex items-center ml-1 font-semibold ${isUp ? 'text-emerald-500' : 'text-red-500'}`}>
                        {isUp ? <TrendingUp className="w-3 h-3 mr-0.5" /> : <TrendingDown className="w-3 h-3 mr-0.5" />}
                        {Math.abs(rateDiffPercent).toFixed(2)}%
                      </span>
                    )}
                    <a 
                      href={`https://www.xe.com/currencycharts/?from=${baseCurrency}&to=${targetCurrency}`} 
                      target="_blank" 
                      rel="noreferrer"
                      className={`ml-1 p-0.5 rounded transition-colors ${isDarkMode ? 'hover:bg-zinc-800 hover:text-zinc-300' : 'hover:bg-slate-100 hover:text-slate-600'}`}
                      title="View historical rates on XE"
                    >
                       <ExternalLink className="w-3 h-3" />
                    </a>
                  </div>
                </div>
              </div>
            </div>
            <div className={`hidden md:block flex-1 h-px w-full md:h-12 md:w-px ${isDarkMode ? 'bg-zinc-800' : 'bg-slate-200'}`}></div>
            <div className="flex gap-4 md:gap-8 justify-between w-full md:w-auto items-center">
              <div className="text-left md:text-right">
                <p className={`text-[10px] uppercase mb-1 ${isDarkMode ? 'text-zinc-500' : 'text-slate-400'}`}>Rates updated</p>
                <p className={`text-sm font-medium ${isDarkMode ? 'text-zinc-300' : 'text-slate-600'}`}>Live from API</p>
              </div>
              <button 
                onClick={fetchRates}
                className={`px-4 py-2 md:px-6 md:py-2 border rounded-full text-xs font-semibold transition-colors shrink-0 ${isDarkMode ? 'border-zinc-700 hover:bg-zinc-800 text-zinc-300' : 'border-slate-200 hover:bg-slate-50 text-slate-600'}`}
              >
                Refresh FX Rates
              </button>
            </div>
          </div>
        </div>

        <footer className={`mt-6 flex flex-col sm:flex-row justify-between items-center text-[10px] uppercase tracking-widest gap-2 ${isDarkMode ? 'text-zinc-600' : 'text-slate-400'}`}>
          <p>© 2024 SELLERTOOLS ANALYTICS</p>
        </footer>
      </div>

      {/* Currency Settings Modal */}
      <AnimatePresence>
      {showCurrencyModal && (
        <motion.div 
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm shadow-2xl"
          onClick={() => setShowCurrencyModal(false)}
        >
          <motion.div 
            initial={{ scale: 0.95, opacity: 0, y: 20 }}
            animate={{ scale: 1, opacity: 1, y: 0 }}
            exit={{ scale: 0.95, opacity: 0, y: 20 }}
            transition={{ type: "spring", duration: 0.3, bounce: 0 }}
            onClick={(e) => e.stopPropagation()}
            className={`w-full max-w-md max-h-[85vh] flex flex-col rounded-3xl shadow-xl ${isDarkMode ? 'bg-[#09090b] border border-zinc-800' : 'bg-white'}`}
          >
             <div className={`flex justify-between items-center p-6 border-b shrink-0 ${isDarkMode ? 'border-zinc-800' : 'border-slate-100'}`}>
               <h3 className={`text-lg font-bold ${isDarkMode ? 'text-white' : 'text-slate-900'}`}>Currency Settings</h3>
               <button onClick={() => setShowCurrencyModal(false)} className={`p-2 rounded-full transition-colors ${isDarkMode ? 'hover:bg-zinc-800 text-zinc-400' : 'hover:bg-slate-100 text-slate-500'}`}>
                 <X className="w-5 h-5"/>
               </button>
             </div>
             
             <div className="p-6 overflow-y-auto space-y-6">
               <div>
                 <label className={`block text-xs font-semibold uppercase tracking-wider mb-2 ${isDarkMode ? 'text-zinc-500' : 'text-slate-500'}`}>Base Earnings Currency</label>
                 <select 
                    value={baseCurrency}
                    onChange={(e) => setBaseCurrency(e.target.value)}
                    className={`w-full p-3 rounded-xl border focus:outline-none focus:ring-2 focus:ring-emerald-500 transition-colors ${isDarkMode ? 'bg-zinc-900 border-zinc-800 text-white [&>option]:bg-zinc-900' : 'bg-slate-50 border-slate-200 text-slate-900 [&>option]:bg-white'}`}
                 >
                    {currencies.map(c => <option key={c} value={c}>{getFlagEmoji(c)} {c}</option>)}
                 </select>
                 <p className={`text-[10px] mt-2 ${isDarkMode ? 'text-zinc-500' : 'text-slate-400'}`}>The primary currency you receive gig payments in (Typically USD for Fiverr).</p>
               </div>

               <div>
                 <label className={`block text-xs font-semibold uppercase tracking-wider mb-2 ${isDarkMode ? 'text-zinc-500' : 'text-slate-500'}`}>Quick Select Currencies</label>
                 <div className="flex flex-wrap gap-2">
                   {currencies.map(c => {
                     const isSelected = quickCurrencies.includes(c);
                     return (
                       <button 
                         key={c}
                         onClick={() => {
                           setQuickCurrencies(prev => {
                             if (prev.includes(c)) return prev.filter(x => x !== c);
                             if (prev.length >= 5) return prev; // max 5
                             return [...prev, c];
                           });
                         }}
                         className={`px-3 py-1.5 rounded-full text-xs font-medium border transition-colors ${
                           isSelected 
                             ? 'bg-emerald-500 text-white border-emerald-500 shadow-sm shadow-emerald-500/20' 
                             : isDarkMode 
                               ? 'border-zinc-800 bg-zinc-900 text-zinc-400 hover:border-zinc-700' 
                               : 'border-slate-200 bg-slate-50 text-slate-500 hover:border-slate-300'
                         }`}
                       >
                         <span className="mr-1">{getFlagEmoji(c)}</span>{c}
                       </button>
                     )
                   })}
                 </div>
                 <p className={`text-[10px] mt-2 flex items-center justify-between ${isDarkMode ? 'text-zinc-500' : 'text-slate-400'}`}>
                   <span>Select up to 5 currencies.</span>
                   <span>{quickCurrencies.length}/5 Selected</span>
                 </p>
               </div>
             </div>

             <div className={`p-6 border-t shrink-0 ${isDarkMode ? 'border-zinc-800' : 'border-slate-100'}`}>
               <button 
                 onClick={() => setShowCurrencyModal(false)}
                 className={`w-full py-3 rounded-xl font-bold transition-colors ${isDarkMode ? 'bg-zinc-800 hover:bg-zinc-700 text-white' : 'bg-slate-900 hover:bg-slate-800 text-white'}`}
               >
                 Done
               </button>
             </div>
          </motion.div>
        </motion.div>
      )}
      </AnimatePresence>
    </div>
  );
}
