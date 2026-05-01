import { useState, useEffect, useMemo } from 'react';
import { db } from '../lib/firebase';
import { collection, query, getDocs } from 'firebase/firestore';
import type { MockRecord } from '../types';
import { BrainCircuit, TrendingUp, AlertTriangle, Crosshair, Zap, Target } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell, ReferenceLine } from 'recharts';

export default function Strategy() {
  const [allMocks, setAllMocks] = useState<MockRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [examId] = useState('ssc-cgl-tier-1');

  useEffect(() => {
    const fetchMocks = async () => {
      try {
        const q = query(collection(db, 'mocks'));
        const snap = await getDocs(q);
        const mocks: MockRecord[] = [];
        snap.forEach(d => mocks.push({ id: d.id, ...d.data() } as MockRecord));
        setAllMocks(mocks.filter(m => m.exam_config_id === examId));
      } catch (e) {
        console.error(e);
      } finally {
        setLoading(false);
      }
    };
    fetchMocks();
  }, [examId]);

  const strategyData = useMemo(() => {
    if (allMocks.length === 0) return null;

    const sections: Record<string, { name: string; totalScore: number; totalTime: number }> = {};
    let grandTotalScore = 0;
    let grandTotalTime = 0;

    allMocks.forEach(mock => {
      mock.sections.forEach(sec => {
        if (!sections[sec.section_key]) {
          sections[sec.section_key] = { name: sec.section_name, totalScore: 0, totalTime: 0 };
        }
        const score = sec.net_score || 0;
        const time = sec.time_spent_minutes || 0;
        
        sections[sec.section_key].totalScore += score;
        sections[sec.section_key].totalTime += time;
        grandTotalScore += score;
        grandTotalTime += time;
      });
    });

    const mpmData = Object.values(sections).map(s => {
      const mpm = s.totalTime > 0 ? s.totalScore / s.totalTime : 0;
      const timePercent = grandTotalTime > 0 ? (s.totalTime / grandTotalTime) * 100 : 0;
      const scorePercent = grandTotalScore > 0 ? (s.totalScore / grandTotalScore) * 100 : 0;
      return {
        ...s,
        mpm: parseFloat(mpm.toFixed(2)),
        timePercent,
        scorePercent,
        isBleeding: timePercent > 30 && scorePercent < 20 // Arbitrary threshold for time bleed
      };
    }).sort((a, b) => b.mpm - a.mpm);

    const overallMpm = grandTotalTime > 0 ? grandTotalScore / grandTotalTime : 0;

    const bestSection = mpmData[0];
    const worstSection = mpmData[mpmData.length - 1];

    let optimalShift = null;
    if (bestSection && worstSection && bestSection.mpm > worstSection.mpm * 1.5) {
       // Suggest shifting 10% of worst section's average time
       const avgTimeWorst = worstSection.totalTime / allMocks.length;
       const shiftMinutes = Math.max(1, Math.round(avgTimeWorst * 0.15));
       const expectedGain = (shiftMinutes * bestSection.mpm) - (shiftMinutes * worstSection.mpm);
       
       if (expectedGain > 1) {
         optimalShift = {
           from: worstSection.name,
           to: bestSection.name,
           minutes: shiftMinutes,
           gain: expectedGain.toFixed(1)
         };
       }
    }

    return {
      mpmData,
      overallMpm: overallMpm.toFixed(2),
      optimalShift
    };
  }, [allMocks]);



  if (loading) {
    return <div className="flex items-center justify-center h-64"><div className="animate-pulse text-indigo-400">Analyzing your temporal strategy...</div></div>;
  }

  return (
    <div className="max-w-6xl mx-auto space-y-8 animate-in fade-in duration-500 pb-12">
      <header>
        <h2 className="text-3xl font-bold text-white tracking-tight flex items-center">
          <Zap className="w-8 h-8 mr-3 text-amber-400" />
          The Strategy Engine
        </h2>
        <p className="text-slate-400 mt-1">Optimize your exam time. Maximize your Marks Per Minute (MPM).</p>
      </header>

      {allMocks.length === 0 || !strategyData ? (
        <div className="bg-[#1e293b] p-12 rounded-xl border border-slate-700 text-center">
          <Target className="w-16 h-16 text-slate-600 mx-auto mb-4" />
          <h3 className="text-xl font-bold text-white mb-2">Insufficient Data</h3>
          <p className="text-slate-400">Log at least one mock with "Time Spent" filled in to unlock the Strategy Engine.</p>
        </div>
      ) : (
        <div className="space-y-8">
          
          {/* Top Recommendations */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
             
             {/* Optimal Split Card */}
             <div className="bg-gradient-to-br from-[#1e293b] to-indigo-900/40 p-6 rounded-xl border border-indigo-500/30 shadow-lg relative overflow-hidden">
                <BrainCircuit className="absolute -right-4 -bottom-4 w-32 h-32 text-indigo-500/10" />
                <h3 className="text-sm font-bold text-indigo-400 uppercase tracking-widest mb-4 flex items-center">
                  <Crosshair className="w-4 h-4 mr-2" />
                  The Optimal Shift
                </h3>
                {strategyData.optimalShift ? (
                  <div className="space-y-4">
                    <p className="text-xl text-white font-medium leading-relaxed">
                      Shift <span className="font-bold text-indigo-400">{strategyData.optimalShift.minutes} minutes</span> away from <span className="text-rose-400">{strategyData.optimalShift.from}</span> and allocate them to <span className="text-emerald-400">{strategyData.optimalShift.to}</span>.
                    </p>
                    <div className="inline-block bg-emerald-500/20 border border-emerald-500/30 rounded-lg px-4 py-2">
                       <span className="text-sm font-bold text-emerald-400 block uppercase">Expected Net Gain</span>
                       <span className="text-2xl font-black text-white">+{strategyData.optimalShift.gain} Marks</span>
                    </div>
                  </div>
                ) : (
                  <p className="text-white font-medium">Your time allocation is highly balanced. Focus on increasing accuracy across all sections rather than shifting time.</p>
                )}
             </div>

             {/* Time Bleed Card */}
             <div className="bg-[#1e293b] p-6 rounded-xl border border-slate-700 shadow-sm flex flex-col justify-between">
                <div>
                  <h3 className="text-sm font-bold text-rose-400 uppercase tracking-widest mb-4 flex items-center">
                    <AlertTriangle className="w-4 h-4 mr-2" />
                    Time Bleeds
                  </h3>
                  <div className="space-y-3">
                    {strategyData.mpmData.filter(s => s.isBleeding).length > 0 ? (
                      strategyData.mpmData.filter(s => s.isBleeding).map(s => (
                        <div key={s.name} className="flex items-center justify-between p-3 bg-rose-500/10 border border-rose-500/20 rounded-lg">
                           <span className="text-slate-200 font-medium">{s.name}</span>
                           <div className="text-right">
                             <span className="block text-rose-400 font-bold">{s.timePercent.toFixed(0)}% Time</span>
                             <span className="block text-[10px] text-slate-400">for {s.scorePercent.toFixed(0)}% Score</span>
                           </div>
                        </div>
                      ))
                    ) : (
                      <p className="text-slate-400 italic">No significant time bleeds detected. Good pacing!</p>
                    )}
                  </div>
                </div>
                <div className="mt-6 pt-4 border-t border-slate-800 flex justify-between items-end">
                   <div>
                     <span className="text-xs text-slate-500 uppercase font-bold tracking-wider block">Overall Exam Efficiency</span>
                     <span className="text-3xl font-black text-white">{strategyData.overallMpm} <span className="text-sm font-normal text-slate-400">Marks/Min</span></span>
                   </div>
                   <TrendingUp className="w-8 h-8 text-emerald-500/50" />
                </div>
             </div>
          </div>

          {/* MPM Leaderboard Chart */}
          <div className="bg-[#1e293b] p-6 rounded-xl border border-slate-700 shadow-sm">
             <h3 className="text-sm font-bold text-slate-300 uppercase tracking-widest mb-6 flex items-center">
               <TrendingUp className="w-4 h-4 mr-2" />
               Marks Per Minute (MPM) Leaderboard
             </h3>
             <div className="h-72 w-full">
               <ResponsiveContainer width="100%" height="100%">
                 <BarChart data={strategyData.mpmData} layout="vertical" margin={{ top: 5, right: 30, left: 40, bottom: 5 }}>
                   <CartesianGrid strokeDasharray="3 3" stroke="#334155" horizontal={true} vertical={false} />
                   <XAxis type="number" stroke="#64748b" tick={{ fill: '#64748b' }} domain={[0, 'dataMax + 0.5']} />
                   <YAxis dataKey="name" type="category" stroke="#64748b" tick={{ fill: '#cbd5e1' }} width={120} />
                   <Tooltip 
                     cursor={{fill: '#334155', opacity: 0.4}}
                     contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', borderRadius: '8px' }}
                     formatter={(value: any) => [`${value} Marks/Min`, 'Efficiency']}
                   />
                   <Bar dataKey="mpm" radius={[0, 4, 4, 0]} barSize={32}>
                     {strategyData.mpmData.map((_, index) => (
                       <Cell key={`cell-${index}`} fill={index === 0 ? '#10b981' : index === strategyData.mpmData.length - 1 ? '#f43f5e' : '#6366f1'} />
                     ))}
                   </Bar>
                   <ReferenceLine x={parseFloat(strategyData.overallMpm)} stroke="#fbbf24" strokeDasharray="3 3" />
                 </BarChart>
               </ResponsiveContainer>
             </div>
             <p className="text-[10px] text-center text-slate-500 mt-4 uppercase tracking-tighter">Yellow dashed line indicates overall average MPM</p>
          </div>

        </div>
      )}
    </div>
  );
}
