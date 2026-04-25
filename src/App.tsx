import React, { useState, useEffect } from 'react';
import { Moon, Sun, Settings, RefreshCw } from 'lucide-react';

export default function App() {
  const [gigAmountStr, setGigAmountStr] = useState<string>('100');
  const gigAmount = parseFloat(gigAmountStr) || 0;
  const [fiverrFeePct, setFiverrFeePct] = useState<number>(20);
  const [paypalFeePct, setPaypalFeePct] = useState<number>(4);
  const [tithePct, setTithePct] = useState<number>(10);
  const [targetCurrency, setTargetCurrency] = useState<string>('PHP');
  const [rates, setRates] = useState<Record<string, number> | null>(null);
  const [loadingRates, setLoadingRates] = useState<boolean>(true);
  const [isDarkMode, setIsDarkMode] = useState<boolean>(false);
  const [showSettings, setShowSettings] = useState<boolean>(false);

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

  useEffect(() => {
    fetchRates();
  }, []);

  const fetchRates = async () => {
    setLoadingRates(true);
    try {
      const res = await fetch('https://open.er-api.com/v6/latest/USD');
      const data = await res.json();
      if (data && data.rates) {
        setRates(data.rates);
      }
    } catch (err) {
      console.error("Failed to fetch rates:", err);
    } finally {
      setLoadingRates(false);
    }
  };

  const fiverrFee = gigAmount * (fiverrFeePct / 100);
  const afterFiverr = gigAmount - fiverrFee;
  const paypalFee = afterFiverr * (paypalFeePct / 100);
  const afterFees = afterFiverr - paypalFee;
  const tithe = afterFees * (tithePct / 100);
  const finalAmount = afterFees - tithe;

  const exchangeRate = rates ? rates[targetCurrency] : 0;
  const finalAmountLocal = finalAmount * exchangeRate;

  const currencies = rates ? Object.keys(rates) : ['PHP', 'EUR', 'GBP', 'AUD', 'CAD', 'INR', 'JPY'];

  const formatCurrency = (val: number, currency: string = 'USD') => {
    try {
      return new Intl.NumberFormat('en-US', {
        style: 'currency',
        currency: currency
      }).format(val);
    } catch (e) {
      return `${currency} ${val.toFixed(2)}`;
    }
  };

  return (
    <div className={`min-h-screen flex flex-col p-4 md:p-8 font-sans overflow-x-hidden ${isDarkMode ? 'bg-[#09090b] text-[#fafafa]' : 'bg-slate-50 text-slate-900'} transition-colors duration-200`}>
      <div className="max-w-[1024px] mx-auto w-full flex-1 flex flex-col">
        {/* Header */}
        <header className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-8 gap-4">
          <div>
            <h1 className="text-2xl font-bold tracking-tight bg-gradient-to-r from-emerald-500 to-teal-500 dark:from-green-400 dark:to-emerald-500 bg-clip-text text-transparent">SellerCalc v2.0</h1>
            <p className={`text-xs uppercase tracking-widest font-semibold mt-1 ${isDarkMode ? 'text-zinc-500' : 'text-slate-500'}`}>Gig Revenue Management</p>
          </div>
          <div className={`flex items-center gap-4 p-1.5 rounded-full border ${isDarkMode ? 'bg-zinc-900/50 border-zinc-800' : 'bg-white border-slate-200 shadow-sm'}`}>
            <div className="flex items-center gap-1 px-2">
              <span className={`px-3 py-1 rounded-full text-xs font-medium border ${isDarkMode ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20' : 'bg-emerald-100 text-emerald-700 border-emerald-200'}`}>
                USD
              </span>
              <span className={`text-xs ${isDarkMode ? 'text-zinc-600' : 'text-slate-400'}`}>→</span>
              {['PHP', 'EUR', 'GBP'].map(curr => (
                <button
                  key={curr}
                  onClick={() => setTargetCurrency(curr)}
                  className={`px-3 py-1 rounded-full text-xs font-medium transition-colors ${
                    targetCurrency === curr
                      ? (isDarkMode ? 'bg-zinc-800 text-white' : 'bg-slate-200 text-slate-900')
                      : (isDarkMode ? 'text-zinc-400 hover:text-zinc-200 hover:bg-zinc-800' : 'text-slate-500 hover:text-slate-700 hover:bg-slate-100')
                  }`}
                >
                  {curr}
                </button>
              ))}
            </div>
            <div className={`w-[1px] h-4 ${isDarkMode ? 'bg-zinc-800' : 'bg-slate-200'}`}></div>
            <button 
              onClick={() => setIsDarkMode(!isDarkMode)}
              className={`flex items-center gap-2 px-3 py-1 rounded-full text-xs transition-colors ${isDarkMode ? 'bg-zinc-800 hover:bg-zinc-700' : 'bg-slate-100 hover:bg-slate-100'}`}
              aria-label="Toggle dark mode"
            >
              {isDarkMode ? <Sun className="w-3 h-3 text-amber-400" /> : <Moon className="w-3 h-3 text-slate-700" />}
              <span className={isDarkMode ? 'text-zinc-300' : 'text-slate-700'}>Toggle Theme</span>
            </button>
          </div>
        </header>

        <div className="grid grid-cols-1 md:grid-cols-12 md:grid-rows-6 gap-4 flex-1">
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
            <div className="flex justify-between items-end">
              <div className="space-y-1">
                <p className={`text-2xl font-mono ${isDarkMode ? 'text-zinc-200' : 'text-slate-700'}`}>{formatCurrency(fiverrFee + paypalFee)}</p>
                <p className={`text-[10px] ${isDarkMode ? 'text-zinc-500' : 'text-slate-400'}`}>{formatCurrency(fiverrFee)} Fiverr + {formatCurrency(paypalFee)} Processor</p>
              </div>
              <div className={`w-16 h-1 rounded-full overflow-hidden ${isDarkMode ? 'bg-zinc-800' : 'bg-slate-200'}`}>
                <div className="h-full bg-red-400 dark:bg-red-500" style={{ width: `${Math.min(100, fiverrFeePct + paypalFeePct)}%` }}></div>
              </div>
            </div>
          </div>

          {/* TITHES CARD */}
          <div className={`col-span-1 md:col-span-4 md:row-span-2 border rounded-3xl p-6 ${isDarkMode ? 'bg-zinc-900/50 border-zinc-800' : 'bg-white border-slate-200 shadow-sm'}`}>
            <div className="flex items-center gap-2 mb-4 text-blue-500 dark:text-blue-400">
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 21v-8m0 0V5m0 8h8m-8 0H4"/></svg>
              <h2 className="text-xs font-semibold uppercase tracking-wider">Giving ({tithePct}%)</h2>
            </div>
            <div className="flex justify-between items-end">
              <div className="space-y-1">
                <p className={`text-2xl font-mono ${isDarkMode ? 'text-zinc-200' : 'text-slate-700'}`}>{formatCurrency(tithe)}</p>
                <p className={`text-[10px] ${isDarkMode ? 'text-zinc-500' : 'text-slate-400'}`}>Calculated after platform fees</p>
              </div>
              <div className={`w-16 h-1 rounded-full overflow-hidden ${isDarkMode ? 'bg-zinc-800' : 'bg-slate-200'}`}>
                <div className="h-full bg-blue-400" style={{ width: `${tithePct}%` }}></div>
              </div>
            </div>
          </div>

          {/* FINAL TAKE HOME (MAIN RESULT) */}
          <div className={`col-span-1 md:col-span-8 md:row-span-2 border rounded-3xl p-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 ${isDarkMode ? 'bg-gradient-to-br from-emerald-500/10 to-transparent border-emerald-500/20' : 'bg-emerald-50 border-emerald-200'}`}>
            <div>
              <h2 className="text-xs font-semibold text-emerald-500 uppercase tracking-widest mb-2">Personal Take-Home (USD)</h2>
              <p className={`text-5xl sm:text-6xl font-bold tracking-tighter italic ${isDarkMode ? 'text-white' : 'text-emerald-900'}`}>{formatCurrency(finalAmount)}</p>
            </div>
            <div className="sm:text-right">
              <p className={`text-xs mb-1 uppercase ${isDarkMode ? 'text-zinc-500' : 'text-emerald-600/70'}`}>Percentage Kept</p>
              <p className="text-3xl font-mono text-emerald-500">{gigAmount > 0 ? ((finalAmount / gigAmount) * 100).toFixed(1) : '0.0'}%</p>
            </div>
          </div>

          {/* CURRENCY CONVERSION */}
          <div className={`col-span-1 md:col-span-12 md:row-span-2 border rounded-3xl p-6 md:p-8 flex flex-col md:flex-row items-start md:items-center gap-6 md:gap-12 ${isDarkMode ? 'bg-zinc-900 border-zinc-800' : 'bg-white border-slate-200 shadow-sm'}`}>
            <div className="flex items-center gap-4 w-full md:w-auto">
              <div className={`w-12 h-12 rounded-2xl flex items-center justify-center text-xl shrink-0 ${isDarkMode ? 'bg-zinc-800' : 'bg-slate-100'}`}>
                <RefreshCw className={`w-5 h-5 ${loadingRates ? 'animate-spin' : ''} ${isDarkMode ? 'text-zinc-400' : 'text-slate-400'}`} />
              </div>
              <div>
                <div className={`text-xs uppercase font-semibold flex items-center gap-1 ${isDarkMode ? 'text-zinc-500' : 'text-slate-500'}`}>
                  Local Equivalent:
                  <select 
                    value={targetCurrency}
                    onChange={(e) => setTargetCurrency(e.target.value)}
                    className={`bg-transparent font-bold cursor-pointer focus:outline-none ml-1 uppercase rounded px-1 -mx-1 py-0.5 hover:bg-slate-200/50 dark:hover:bg-zinc-800/50 ${isDarkMode ? 'text-zinc-300 [&>option]:bg-zinc-900 [&>option]:text-zinc-300' : 'text-slate-700 [&>option]:bg-white [&>option]:text-slate-900'}`}
                  >
                    {currencies.map(c => <option key={c} value={c}>{c}</option>)}
                  </select>
                </div>
                <div className="flex items-baseline gap-3 flex-wrap mt-1">
                  <p className="text-3xl md:text-4xl font-bold">
                    {!loadingRates && rates ? formatCurrency(finalAmountLocal, targetCurrency) : '...'}
                  </p>
                  <p className={`text-xs font-mono break-all ${isDarkMode ? 'text-zinc-600' : 'text-slate-400'}`}>
                    Rate: 1 USD = {!loadingRates && rates && rates[targetCurrency] ? rates[targetCurrency].toFixed(4) : '...'} {targetCurrency}
                  </p>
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
    </div>
  );
}
