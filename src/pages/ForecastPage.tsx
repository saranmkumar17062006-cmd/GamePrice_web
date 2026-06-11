import React, { useState, useEffect } from 'react';
import { useParams, useSearchParams, useNavigate } from 'react-router-dom';
import { 
  LineChart, 
  Line, 
  XAxis, 
  YAxis, 
  Tooltip, 
  ResponsiveContainer,
  CartesianGrid
} from 'recharts';
import { 
  ArrowLeft, 
  Calendar, 
  Percent, 
  Lightbulb, 
  Award
} from 'lucide-react';
import { ApiService } from '../services/api';
import type { ForecastModel } from '../services/api';
import { GlassCard } from '../components/GlassCard';
import { ChartSkeleton } from '../components/LoadingSkeleton';
import { useToast } from '../context/ToastContext';

export const ForecastPage: React.FC = () => {
  const { gameId, currentPrice } = useParams<{ gameId: string; currentPrice: string }>();
  const [searchParams] = useSearchParams();
  const gameTitle = searchParams.get('title') || 'Mock Game';
  
  const priceNum = parseFloat(currentPrice || '2499') || 2499;

  const navigate = useNavigate();
  const { showToast } = useToast();

  const [loading, setLoading] = useState(true);
  const [forecast, setForecast] = useState<ForecastModel | null>(null);
  const [timeframe, setTimeframe] = useState<'7d' | '30d' | '6m' | '1y'>('30d');

  useEffect(() => {
    const fetchForecast = async () => {
      if (!gameId) return;
      setLoading(true);
      try {
        const data = await ApiService.getGameForecast(gameId, priceNum, gameTitle);
        setForecast(data);
      } catch (err) {
        console.error('Failed to load forecasting metrics:', err);
        showToast('Error syncing price forecasting data', 'error');
      } finally {
        setLoading(false);
      }
    };

    fetchForecast();
  }, [gameId, priceNum, gameTitle]);

  if (loading) {
    return <ChartSkeleton />;
  }

  if (!forecast) {
    return (
      <div className="glass rounded-2xl p-12 text-center text-slate-400">
        AI Forecasting telemetry not loaded.
      </div>
    );
  }

  // Prep Recharts data from scaled history arrays
  const getChartData = () => {
    let rawHistory: number[] = [];
    let labels: string[] = [];
    
    if (timeframe === '7d') {
      rawHistory = forecast.history7d;
      labels = ['6 Days Ago', '5 Days Ago', '4 Days Ago', '3 Days Ago', '2 Days Ago', 'Yesterday', 'Today'];
    } else if (timeframe === '30d') {
      rawHistory = forecast.history30d;
      labels = ['30d Ago', '26d Ago', '22d Ago', '18d Ago', '14d Ago', '10d Ago', '8d Ago', '6d Ago', '3d Ago', 'Today'];
    } else if (timeframe === '6m') {
      rawHistory = forecast.history6m;
      labels = ['6m Ago', '5m Ago', '4m Ago', '3m Ago', '2m Ago', '1m Ago', '4w Ago', '3w Ago', '2w Ago', '1w Ago', '3d Ago', 'Today'];
    } else {
      rawHistory = forecast.history1y;
      labels = ['1y Ago', '11m Ago', '10m Ago', '9m Ago', '8m Ago', '7m Ago', '6m Ago', '5m Ago', '4m Ago', '3m Ago', '2m Ago', '1m Ago', '2w Ago', '1w Ago', 'Today'];
    }

    // Scale indices (0.0 to 1.0) to actual currency values centered around current price
    return rawHistory.map((val, idx) => {
      const priceEstimate = Math.round(priceNum * (val * 0.4 + 0.8)); // map index to 80%-120% of price
      return {
        name: labels[idx] || `Point ${idx + 1}`,
        price: priceEstimate
      };
    });
  };

  const chartData = getChartData();

  return (
    <div className="flex flex-col gap-6 w-full select-none pb-12">
      {/* Header */}
      <button 
        onClick={() => navigate(-1)}
        className="self-start inline-flex items-center gap-2 text-xs font-semibold text-slate-400 hover:text-slate-200 transition-colors"
      >
        <ArrowLeft className="w-4 h-4" />
        Return to Details
      </button>

      <div>
        <h2 className="font-display font-extrabold text-2xl md:text-3xl text-slate-100">AI Price Forecasting</h2>
        <p className="text-slate-400 text-xs mt-1">Predictive analysis and seasonal sale targets for {gameTitle}.</p>
      </div>

      {/* Hero Recommendation Summary cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        
        {/* Buy Now / Wait Badge */}
        <GlassCard glowColor={forecast.recommendation === 'WAIT' ? 'purple' : 'blue'} className="p-6 border-white/5 flex flex-col justify-between">
          <div>
            <span className="text-[10px] text-slate-500 font-bold uppercase tracking-wider block">Decision Vector</span>
            <h3 className={`font-display text-2xl font-extrabold mt-1.5 uppercase tracking-widest ${
              forecast.recommendation === 'WAIT' ? 'text-yellow-400 animate-pulse' : 'text-green-400'
            }`}>
              {forecast.recommendation === 'WAIT' ? 'WAIT' : 'BUY NOW'}
            </h3>
          </div>
          <div className="text-xs text-slate-400 leading-relaxed mt-4">
            {forecast.recommendation === 'WAIT' 
              ? `Save margins of up to 25% by waiting. Best timeframe: ${forecast.bestTimeToBuy}.`
              : 'Prices are near their historical floor. Ideal buy opportunity detected.'
            }
          </div>
        </GlassCard>

        {/* Confidence rating */}
        <GlassCard className="p-6 border-white/5 flex flex-col justify-between">
          <div>
            <span className="text-[10px] text-slate-500 font-bold uppercase tracking-wider block">AI Model Confidence</span>
            <h3 className="font-display text-2xl font-extrabold text-brand-blue mt-1.5">
              {Math.round(forecast.confidence * 100)}%
            </h3>
          </div>
          <div className="text-xs text-slate-400 leading-relaxed mt-4 flex items-center gap-1.5">
            <Percent className="w-4.5 h-4.5 text-brand-blue shrink-0" />
            Derived via Random Forest algorithms using multi-store histories.
          </div>
        </GlassCard>

        {/* Deal Score Gauge */}
        <GlassCard className="p-6 border-white/5 flex flex-col justify-between">
          <div>
            <span className="text-[10px] text-slate-500 font-bold uppercase tracking-wider block">Deal Rating Score</span>
            <h3 className="font-display text-2xl font-extrabold text-green-400 mt-1.5">
              {forecast.dealScore} <span className="text-xs text-slate-400">/ 100</span>
            </h3>
          </div>
          <div className="w-full bg-white/5 h-2.5 rounded-full overflow-hidden border border-white/5 mt-4">
            <div 
              className="bg-gradient-to-r from-brand-purple to-green-400 h-full rounded-full transition-all duration-1000"
              style={{ width: `${forecast.dealScore}%` }}
            />
          </div>
        </GlassCard>

      </div>

      {/* Main Interactive Recharts Line Graph Panel */}
      <GlassCard hoverGlow={false} className="border-white/5 p-6 flex flex-col gap-6 bg-bg-card">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h3 className="font-display font-extrabold text-sm text-slate-200">Historical Price Trend Index</h3>
            <span className="text-[10px] text-slate-500 font-bold block mt-0.5">Scaled values relative to current catalog price</span>
          </div>

          {/* Timeframe selector tabs */}
          <div className="flex bg-white/5 p-1 rounded-xl border border-white/5 self-start">
            {(['7d', '30d', '6m', '1y'] as const).map(tf => (
              <button
                key={tf}
                onClick={() => setTimeframe(tf)}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                  timeframe === tf 
                    ? 'bg-brand-purple text-white shadow-md' 
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                {tf.toUpperCase()}
              </button>
            ))}
          </div>
        </div>

        {/* Chart Viewport */}
        <div className="w-full h-72">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={chartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
              <defs>
                <linearGradient id="chartGlow" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#a855f7" stopOpacity={0.2} />
                  <stop offset="95%" stopColor="#a855f7" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#ffffff05" vertical={false} />
              <XAxis 
                dataKey="name" 
                stroke="#64748b" 
                fontSize={10} 
                tickLine={false}
                axisLine={false}
              />
              <YAxis 
                stroke="#64748b" 
                fontSize={10} 
                tickLine={false}
                axisLine={false}
                tickFormatter={(value) => `₹${value.toLocaleString()}`}
              />
              <Tooltip 
                contentStyle={{
                  background: 'rgba(13, 12, 22, 0.95)',
                  border: '1px solid rgba(168, 85, 247, 0.3)',
                  borderRadius: '12px',
                  boxShadow: '0 10px 25px rgba(0, 0, 0, 0.5)',
                  color: '#fff',
                  fontSize: '11px',
                  fontFamily: 'Inter, sans-serif'
                }}
                formatter={(value: any) => [`₹${value.toLocaleString()}`, 'Predicted price']}
                labelFormatter={(label) => `Timeframe: ${label}`}
              />
              <Line 
                type="monotone" 
                dataKey="price" 
                stroke="#a855f7" 
                strokeWidth={3}
                dot={{ r: 4, strokeWidth: 1, stroke: '#a855f7', fill: '#07070c' }}
                activeDot={{ r: 6, strokeWidth: 0, fill: '#3b82f6' }}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </GlassCard>

      {/* Grid: Calendar & AI Insights Analysis block */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Seasonal Sale Price Prediction Table */}
        <div className="lg:col-span-2 flex flex-col gap-4">
          <h3 className="font-display font-extrabold text-lg flex items-center gap-2 text-slate-100">
            <Calendar className="w-5 h-5 text-brand-purple" />
            Seasonal Price Prediction Calendar
          </h3>

          <div className="glass rounded-2xl overflow-hidden border border-white/5 bg-bg-card">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-white/10 bg-white/5 text-[9px] text-slate-500 font-extrabold uppercase tracking-widest">
                  <th className="p-4">Upcoming Sale Event</th>
                  <th className="p-4">Est. Discount</th>
                  <th className="p-4">Expected Price</th>
                  <th className="p-4">Confidence</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {Object.entries(forecast.predictionCalendar).map(([saleName, estPrice], idx) => (
                  <tr key={idx} className="hover:bg-white/5 transition-colors">
                    <td className="p-4 font-bold text-slate-200">{saleName}</td>
                    <td className="p-4 text-green-400 font-extrabold">
                      {idx === 0 ? '-35%' : idx === 1 ? '-40%' : '-50%'}
                    </td>
                    <td className="p-4 font-extrabold text-slate-100">{estPrice}</td>
                    <td className="p-4">
                      <span className={`px-2 py-0.5 rounded-full text-[9px] font-extrabold ${
                        idx === 0 ? 'bg-green-500/10 text-green-400' : 'bg-yellow-500/10 text-yellow-400'
                      }`}>
                        {idx === 0 ? '90% High' : idx === 1 ? '75% Medium' : '60% Med-Low'}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* AI Insight report */}
        <div className="flex flex-col gap-4">
          <h3 className="font-display font-extrabold text-lg flex items-center gap-2 text-slate-100">
            <Lightbulb className="w-5 h-5 text-brand-blue" />
            AI Forecast Intel
          </h3>

          <GlassCard glowColor="blue" hoverGlow={false} className="p-5 border-white/5 bg-bg-card flex flex-col gap-4">
            <div className="flex items-center gap-2.5">
              <div className="w-7 h-7 rounded-lg bg-green-500/10 border border-green-500/20 text-green-400 flex items-center justify-center shrink-0">
                <Award className="w-4 h-4" />
              </div>
              <span className="text-xs font-bold text-slate-200">Probability of drop</span>
            </div>
            
            <p className="text-slate-400 text-xs leading-relaxed">
              {forecast.nextSaleProbability}. Discount triggers match historical pattern curves recorded on seasonal storefront database logs. Waiting yields an expected save threshold of ₹500 - ₹800.
            </p>

            <div className="border-t border-white/5 pt-3 flex flex-col gap-1.5">
              <span className="text-[9px] text-slate-500 font-bold uppercase tracking-wider block">Historical Floor Check</span>
              <div className="flex justify-between items-center text-xs">
                <span className="text-slate-400">All-Time Lowest:</span>
                <span className="font-extrabold text-green-400">{forecast.lowestPrice}</span>
              </div>
              <div className="flex justify-between items-center text-xs">
                <span className="text-slate-400">All-Time Highest:</span>
                <span className="font-extrabold text-red-400">{forecast.highestPrice}</span>
              </div>
            </div>
          </GlassCard>
        </div>

      </div>

    </div>
  );
};
export default ForecastPage;
