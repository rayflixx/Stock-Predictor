import React, { useEffect, useRef, useState } from 'react';
import { createChart, ColorType } from 'lightweight-charts';
import api, { getStockHistory } from '../../services/api';
import { Bot, TrendingUp, AlertTriangle, Calendar, Loader2 } from 'lucide-react';

export default function FutureForecastChart({ symbol = 'AAPL' }) {
  const chartContainerRef = useRef(null);
  const chartRef = useRef(null);
  const [loading, setLoading] = useState(true);
  const [forecastData, setForecastData] = useState(null);
  const [days, setDays] = useState(30);

  useEffect(() => {
    if (!chartContainerRef.current) return;

    const isDark = document.documentElement.classList.contains('dark');
    const colors = {
      background: 'transparent',
      text: isDark ? '#94a3b8' : '#64748b',
      grid: isDark ? 'rgba(255, 255, 255, 0.03)' : 'rgba(0, 0, 0, 0.03)',
      historical: isDark ? '#94a3b8' : '#64748b',
      forecast: '#2563eb', // primary blue
      upperBound: 'rgba(16, 185, 129, 0.5)', // emerald
      lowerBound: 'rgba(239, 68, 68, 0.5)', // red
    };

    const chart = createChart(chartContainerRef.current, {
      layout: {
        background: { type: ColorType.Solid, color: colors.background },
        textColor: colors.text,
        fontSize: 12,
        fontFamily: 'Inter, sans-serif',
      },
      grid: {
        vertLines: { color: colors.grid },
        horzLines: { color: colors.grid },
      },
      rightPriceScale: {
        borderColor: colors.grid,
      },
      timeScale: {
        borderColor: colors.grid,
        timeVisible: true,
      },
      crosshair: { mode: 0 },
    });
    
    chartRef.current = chart;

    const historicalSeries = chart.addLineSeries({
      color: colors.historical,
      lineWidth: 2,
    });

    const forecastSeries = chart.addLineSeries({
      color: colors.forecast,
      lineWidth: 3,
      lineStyle: 0,
    });

    const upperBoundSeries = chart.addLineSeries({
      color: colors.upperBound,
      lineWidth: 1,
      lineStyle: 2, // dashed
    });

    const lowerBoundSeries = chart.addLineSeries({
      color: colors.lowerBound,
      lineWidth: 1,
      lineStyle: 2, // dashed
    });

    const loadData = async () => {
      setLoading(true);
      try {
        // 1. Fetch History (last 90 days to give context)
        let hist = [];
        try {
          const res = await getStockHistory(symbol, 90);
          hist = res.data?.data || res.data || [];
        } catch (e) {
          console.warn("History fetch failed in forecast, using mock.");
        }
        
        // Ensure we have some historical data
        if (hist.length === 0) {
           // fallback logic if needed
           console.log("No historical data");
        }

        const formattedHist = hist.map(d => ({
          time: typeof d.datetime === 'string' ? d.datetime : d.time,
          value: Number(d.close),
        })).filter(d => d.time && !isNaN(d.value)).sort((a, b) => new Date(a.time) - new Date(b.time));

        historicalSeries.setData(formattedHist);

        // 2. Fetch Forecast
        const { data: forecastRes } = await api.get(`/prediction/forecast/${symbol}?days=${days}`);
        if (forecastRes && forecastRes.predictions) {
          setForecastData(forecastRes);
          
          const predictions = forecastRes.predictions;
          
          // To make the line continuous, add the last historical point to the forecast series
          let lastHistPoint = null;
          if (formattedHist.length > 0) {
            lastHistPoint = formattedHist[formattedHist.length - 1];
          }

          const forecastPoints = [];
          const upperPoints = [];
          const lowerPoints = [];

          if (lastHistPoint) {
            forecastPoints.push(lastHistPoint);
            upperPoints.push(lastHistPoint);
            lowerPoints.push(lastHistPoint);
          }

          predictions.forEach(p => {
            forecastPoints.push({ time: p.date, value: p.predicted_price });
            upperPoints.push({ time: p.date, value: p.upper_bound });
            lowerPoints.push({ time: p.date, value: p.lower_bound });
          });

          forecastSeries.setData(forecastPoints);
          upperBoundSeries.setData(upperPoints);
          lowerBoundSeries.setData(lowerPoints);
        }

        chart.timeScale().fitContent();
      } catch (err) {
        console.error("Forecast chart error:", err);
      } finally {
        setLoading(false);
      }
    };

    loadData();

    const handleResize = () => {
      if (chartContainerRef.current) {
        chart.applyOptions({
          width: chartContainerRef.current.clientWidth,
          height: chartContainerRef.current.clientHeight,
        });
      }
    };

    window.addEventListener('resize', handleResize);
    handleResize();

    return () => {
      window.removeEventListener('resize', handleResize);
      chart.remove();
    };
  }, [symbol, days]);

  return (
    <div className="premium-card p-6 relative group overflow-hidden">
      <div className="flex flex-col md:flex-row justify-between mb-6">
        <div>
          <h2 className="text-xl font-bold flex items-center gap-2">
            <Bot className="w-6 h-6 text-primary-600" />
            AI Future Forecast
          </h2>
          <p className="text-sm text-slate-500 mt-1">ARIMA/SARIMA Model Prediction for {symbol}</p>
        </div>
        
        <div className="mt-4 md:mt-0 flex gap-2">
           {[7, 30, 90].map(d => (
             <button
               key={d}
               onClick={() => setDays(d)}
               className={`px-3 py-1 text-sm font-semibold rounded-lg ${
                 days === d 
                  ? 'bg-primary-600 text-white' 
                  : 'bg-slate-100 text-slate-600 dark:bg-navy-950/50 dark:text-slate-300'
               }`}
             >
               {d} Days
             </button>
           ))}
        </div>
      </div>

      {forecastData && (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
          <div className="p-3 bg-slate-50 dark:bg-navy-950/50 rounded-xl border border-slate-100 dark:border-white/5">
            <div className="text-xs text-slate-500 mb-1">AI Trend</div>
            <div className={`font-bold ${forecastData.trend === 'Bullish' ? 'text-emerald-500' : forecastData.trend === 'Bearish' ? 'text-red-500' : 'text-amber-500'}`}>
              {forecastData.trend}
            </div>
          </div>
          <div className="p-3 bg-slate-50 dark:bg-navy-950/50 rounded-xl border border-slate-100 dark:border-white/5">
            <div className="text-xs text-slate-500 mb-1">Expected Growth</div>
            <div className={`font-bold ${forecastData.expected_growth_pct > 0 ? 'text-emerald-500' : 'text-red-500'}`}>
              {forecastData.expected_growth_pct > 0 ? '+' : ''}{forecastData.expected_growth_pct}%
            </div>
          </div>
          <div className="p-3 bg-slate-50 dark:bg-navy-950/50 rounded-xl border border-slate-100 dark:border-white/5">
            <div className="text-xs text-slate-500 mb-1 flex items-center gap-1">
              <Calendar className="w-3 h-3"/> Target Date
            </div>
            <div className="font-bold text-slate-800 dark:text-white">
              {forecastData.predictions?.[forecastData.predictions.length - 1]?.date || 'N/A'}
            </div>
          </div>
          <div className="p-3 bg-slate-50 dark:bg-navy-950/50 rounded-xl border border-slate-100 dark:border-white/5">
            <div className="text-xs text-slate-500 mb-1">Confidence Interval</div>
            <div className="font-bold text-slate-800 dark:text-white flex items-center gap-1">
              <AlertTriangle className="w-3 h-3 text-amber-500"/>
              95%
            </div>
          </div>
        </div>
      )}

      <div className="relative min-h-[350px]">
        {loading && (
          <div className="absolute inset-0 flex flex-col items-center justify-center bg-white/50 dark:bg-navy-900/50 backdrop-blur-sm z-10 rounded-xl">
            <Loader2 className="w-8 h-8 animate-spin text-primary-600 mb-2" />
            <span className="text-sm font-medium">Running AI Models...</span>
          </div>
        )}
        <div ref={chartContainerRef} className="w-full h-full min-h-[350px]" />
      </div>
    </div>
  );
}
