import { useState, useEffect, useMemo } from 'react';
import { db } from '../lib/firebase';
import { collection, query, orderBy, limit, getDocs, doc, getDoc } from 'firebase/firestore';
import { SEEDED_EXAMS } from '../lib/seededExams';
import type { MockRecord, UserTarget } from '../types';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, ReferenceLine, ScatterChart, Scatter, ZAxis, Label, RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, Radar } from 'recharts';
import { Activity, Target, AlertTriangle, Crosshair, Filter, BrainCircuit, Clock, TrendingDown, Calculator, TrendingUp, ShieldCheck, Zap, BookOpen } from 'lucide-react';
import { Link } from 'react-router-dom';

export default function Dashboard() {
  const [allMocks, setAllMocks] = useState<MockRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedFilter, setSelectedFilter] = useState<string>('all');
  const [currentTarget, setCurrentTarget] = useState<UserTarget | null>(null);

  useEffect(() => {
    const fetchMocks = async () => {
      try {
        const q = query(collection(db, 'mocks'), orderBy('attempted_at', 'desc'), limit(50));
        const querySnapshot = await getDocs(q);
        const mocks: MockRecord[] = [];
        querySnapshot.forEach((doc) => {
          mocks.push({ id: doc.id, ...doc.data() } as MockRecord);
        });
        setAllMocks(mocks);
      } catch (error) {
        console.error("Error fetching mocks: ", error);
      } finally {
        setLoading(false);
      }
    };
    fetchMocks();
  }, []);

  useEffect(() => {
    if (selectedFilter === 'all') {
      setCurrentTarget(null);
      return;
    }
    const fetchTarget = async () => {
      try {
        const tSnap = await getDoc(doc(db, 'targets', `target_${selectedFilter}`));
        if (tSnap.exists()) setCurrentTarget(tSnap.data() as UserTarget);
        else setCurrentTarget(null);
      } catch (e) {
        console.error(e);
      }
    };
    fetchTarget();
  }, [selectedFilter]);

  const displayedMocks = selectedFilter === 'all'
    ? allMocks.slice(0, 5)
    : allMocks.filter(m => m.exam_config_id === selectedFilter);

  const avgScore = displayedMocks.length > 0 
    ? (displayedMocks.reduce((acc, curr) => acc + (curr.total_net_score || 0), 0) / displayedMocks.length).toFixed(1)
    : 0;
  
  const avgAccuracy = displayedMocks.length > 0
    ? (displayedMocks.reduce((acc, curr) => acc + (curr.overall_accuracy || 0), 0) / displayedMocks.length).toFixed(1)
    : 0;

  const chartData = [...displayedMocks].reverse().map(mock => ({
    name: mock.mock_name,
    score: mock.total_net_score || 0,
    date: mock.attempted_at
  }));

  const scatterData = displayedMocks.map(m => ({
    name: m.mock_name,
    attempts: m.total_attempted,
    accuracy: Number(m.overall_accuracy?.toFixed(1))
  }));

  // Prediction Logic
  const projections = useMemo(() => {
    if (displayedMocks.length < 3) return null;
    const scores = [...displayedMocks].reverse().map(m => m.total_net_score || 0);
    
    let totalGain = 0;
    for (let i = 1; i < scores.length; i++) {
      totalGain += (scores[i] - scores[i-1]);
    }
    const velocity = totalGain / (scores.length - 1);
    const lastScore = scores[scores.length - 1];
    const projectedNext = lastScore + velocity;
    
    let mocksToTarget = null;
    if (currentTarget?.target_score && velocity > 0) {
      mocksToTarget = Math.ceil((currentTarget.target_score - lastScore) / velocity);
    }

    // Selection Probability Engine
    let probability = 0;
    const last5 = displayedMocks.slice(0, 5);
    const recentAvgScore = last5.reduce((a, b) => a + (b.total_net_score || 0), 0) / last5.length;
    const recentAvgPerc = last5.reduce((a, b) => a + (b.percentile || 0), 0) / last5.length;
    
    if (currentTarget) {
      if (recentAvgScore >= currentTarget.target_score) probability += 40;
      else if (recentAvgScore >= currentTarget.target_score * 0.8) probability += 20;

      if (currentTarget.target_percentile && recentAvgPerc >= currentTarget.target_percentile) probability += 40;
      else if (currentTarget.target_percentile && recentAvgPerc >= currentTarget.target_percentile * 0.9) probability += 20;
      
      if (velocity > 0) probability += 20;
    }

    return { velocity, projectedNext, mocksToTarget, probability };
  }, [displayedMocks, currentTarget]);

  const unresolvedMistakes = useMemo(() => {
    let count = 0;
    allMocks.forEach(m => {
      m.sections.forEach(s => {
        if (s.mistake_notes && !s.mastered_mistakes) count++;
      });
    });
    return count;
  }, [allMocks]);

  // Sectional Analysis for Radar & Mastery Heatmap
  const sectionStats = useMemo(() => {
    if (selectedFilter === 'all') return [];
    const examConfig = SEEDED_EXAMS.find(e => e.id === selectedFilter);
    if (!examConfig) return [];

    return examConfig.sections.map(sec => {
      let totalAtt = 0, totalCorr = 0, totalTime = 0, totalNet = 0;
      let targetsMet = 0;
      const secTarget = currentTarget?.sectional_targets?.[sec.key] || 0;

      displayedMocks.forEach(m => {
        const mSec = m.sections.find(s => s.section_key === sec.key);
        if (mSec) {
          totalAtt += mSec.questions_attempted;
          totalCorr += mSec.questions_correct;
          totalTime += mSec.time_spent_minutes || 0;
          totalNet += mSec.net_score || 0;
          if (secTarget > 0 && (mSec.net_score || 0) >= secTarget) targetsMet++;
        }
      });
      
      const accuracy = totalAtt > 0 ? (totalCorr / totalAtt) * 100 : 0;
      const marksPerMin = totalTime > 0 ? totalNet / totalTime : 0;
      const mastery = displayedMocks.length > 0 ? (targetsMet / displayedMocks.length) * 100 : 0;

      return {
        section: sec.name.length > 10 ? sec.name.substring(0, 10) + '...' : sec.name,
        full_name: sec.name,
        accuracy: Number(accuracy.toFixed(1)),
        marksPerMin: Number(marksPerMin.toFixed(2)),
        netScore: totalNet,
        attempts: totalAtt,
        mastery: mastery
      };
    });
  }, [displayedMocks, selectedFilter, currentTarget]);

  let strongestSection = null;
  let weakestSection = null;
  let timeSinkSection = null;

  if (sectionStats.length > 0) {
    const validStats = sectionStats.filter(s => s.attempts > 0);
    if (validStats.length > 0) {
      strongestSection = [...validStats].sort((a, b) => b.accuracy - a.accuracy)[0];
      weakestSection = [...validStats].sort((a, b) => a.accuracy - b.accuracy)[0];
      const validTimeStats = validStats.filter(s => s.marksPerMin > 0);
      if (validTimeStats.length > 0) {
        timeSinkSection = [...validTimeStats].sort((a, b) => a.marksPerMin - b.marksPerMin)[0];
      }
    }
  }

  const examsTaken = Array.from(new Set(allMocks.map(m => m.exam_config_id)));

  if (loading) {
    return <div className="flex items-center justify-center h-64"><div className="animate-pulse text-indigo-400">Loading your data...</div></div>;
  }

  const daysLeft = currentTarget?.exam_date ? Math.ceil((new Date(currentTarget.exam_date).getTime() - new Date().getTime()) / (1000 * 60 * 60 * 24)) : null;

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500 pb-12">
      {/* Countdown Banner */}
      {daysLeft !== null && daysLeft >= 0 && (
        <div className="bg-gradient-to-r from-indigo-600/20 via-purple-600/20 to-indigo-600/20 border border-indigo-500/30 rounded-2xl p-4 md:p-6 flex flex-col md:flex-row items-center justify-between gap-4">
           <div className="flex items-center gap-4">
              <div className="w-12 h-12 rounded-xl bg-indigo-500 flex flex-col items-center justify-center text-white shadow-lg shadow-indigo-500/20">
                 <span className="text-lg font-black leading-none">{daysLeft}</span>
                 <span className="text-[10px] font-bold uppercase">Days</span>
              </div>
              <div>
                 <h3 className="text-white font-bold">The Countdown is On!</h3>
                 <p className="text-xs text-slate-400">Only {daysLeft} days until your {SEEDED_EXAMS.find(e => e.id === selectedFilter)?.exam_name} exam.</p>
              </div>
           </div>
           <Link to="/planner" className="bg-white/10 hover:bg-white/20 text-white px-4 py-2 rounded-lg text-sm font-bold transition-all backdrop-blur-sm">
              Open Daily Planner
           </Link>
        </div>
      )}

      <header className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <h2 className="text-3xl font-bold text-white tracking-tight">Overview</h2>
          <p className="text-slate-400 mt-1">Track your progress across multiple mock tests.</p>
        </div>

        {allMocks.length > 0 && (
          <div className="flex items-center">
            <div className="relative">
              <select
                value={selectedFilter}
                onChange={(e) => setSelectedFilter(e.target.value)}
                className="bg-[#1e293b] border border-slate-700 rounded-lg pl-4 pr-10 py-2.5 text-sm font-medium text-white focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 appearance-none min-w-[200px] cursor-pointer"
              >
                <option value="all">All Exams</option>
                {examsTaken.map(examId => {
                  const examConfig = SEEDED_EXAMS.find(e => e.id === examId);
                  return (
                    <option key={examId} value={examId}>
                      {examConfig?.exam_name || examId}
                    </option>
                  );
                })}
              </select>
              <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-3 text-slate-400">
                <svg className="h-4 w-4 fill-current" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20">
                  <path d="M9.293 12.95l.707.707L15.657 8l-1.414-1.414L10 10.828 5.757 6.586 4.343 8z" />
                </svg>
              </div>
            </div>
          </div>
        )}
      </header>
      
      {/* KPI Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-[#1e293b] p-6 rounded-xl border border-slate-700 shadow-sm relative overflow-hidden group hover:border-indigo-500/50 transition-colors">
          <div className="absolute top-0 left-0 w-1 h-full bg-indigo-500"></div>
          <h3 className="text-sm font-medium text-slate-400 uppercase tracking-wider flex items-center">
            <Activity className="w-4 h-4 mr-2 text-indigo-400" />
            {selectedFilter === 'all' ? 'Recent Avg Score (Mixed)' : 'Average Score'}
          </h3>
          <p className="text-4xl font-bold text-white mt-2">
            {avgScore}
            {currentTarget?.target_score && (
              <span className="text-sm font-medium text-slate-500 ml-2">/ {currentTarget.target_score} tgt</span>
            )}
          </p>
        </div>
        
        <div className="bg-[#1e293b] p-6 rounded-xl border border-slate-700 shadow-sm relative overflow-hidden group hover:border-emerald-500/50 transition-colors">
           <div className="absolute top-0 left-0 w-1 h-full bg-emerald-500"></div>
          <h3 className="text-sm font-medium text-slate-400 uppercase tracking-wider flex items-center">
            <Target className="w-4 h-4 mr-2 text-emerald-400" />
            {selectedFilter === 'all' ? 'Recent Accuracy (Mixed)' : 'Average Accuracy'}
          </h3>
          <p className="text-4xl font-bold text-white mt-2">
            {avgAccuracy}%
            {currentTarget?.target_percentile && (
              <span className="text-sm font-medium text-slate-500 ml-2">/ {currentTarget.target_percentile}% tgt</span>
            )}
          </p>
        </div>
        
        <div className="bg-[#1e293b] p-6 rounded-xl border border-slate-700 shadow-sm relative overflow-hidden group hover:border-amber-500/50 transition-colors">
           <div className="absolute top-0 left-0 w-1 h-full bg-amber-500"></div>
          <h3 className="text-sm font-medium text-slate-400 uppercase tracking-wider flex items-center">
            {currentTarget ? <Crosshair className="w-4 h-4 mr-2 text-amber-400" /> : <AlertTriangle className="w-4 h-4 mr-2 text-amber-400" />}
            {currentTarget ? 'Target Gap' : 'Top Insight'}
          </h3>
          {currentTarget && currentTarget.target_score ? (
             <p className="text-2xl font-bold text-white mt-3 flex items-baseline">
                {Math.abs(Number(avgScore) - currentTarget.target_score).toFixed(1)}
                <span className="text-sm font-medium text-slate-400 ml-2">
                  {Number(avgScore) >= currentTarget.target_score ? 'pts ahead! 🎉' : 'pts behind'}
                </span>
             </p>
          ) : (
            <p className="text-sm font-medium text-white mt-3">
              {displayedMocks.length === 0 ? "Log a mock to see insights." : "Set a target score in settings to track your gap!"}
            </p>
          )}
        </div>
      </div>

      {/* Probability & Velocity Engine Row */}
      {projections && selectedFilter !== 'all' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
           {/* Forecast Card */}
           <div className="bg-[#1e293b] border border-slate-700 rounded-xl p-6 flex items-center justify-between shadow-sm hover:border-indigo-500/30 transition-colors">
              <div className="flex items-center">
                <div className="p-3 bg-indigo-500/10 rounded-lg mr-4">
                  <Calculator className="w-6 h-6 text-indigo-400" />
                </div>
                <div>
                  <h3 className="text-lg font-bold text-white">Forecaster</h3>
                  <p className="text-sm text-slate-400">Projected Next: ~{projections.projectedNext.toFixed(1)}</p>
                </div>
              </div>
              <div className="text-right">
                <p className="text-xs font-semibold text-slate-500 uppercase tracking-widest">Velocity</p>
                <p className={`text-xl font-bold flex items-center justify-end ${projections.velocity >= 0 ? 'text-emerald-400' : 'text-red-400'}`}>
                   {projections.velocity >= 0 ? '+' : ''}{projections.velocity.toFixed(2)}
                   {projections.velocity >= 0 ? <TrendingUp className="w-4 h-4 ml-1" /> : <TrendingDown className="w-4 h-4 ml-1" />}
                </p>
              </div>
           </div>

           {/* Probability Card */}
           <div className="bg-[#1e293b] border border-slate-700 rounded-xl p-6 flex items-center justify-between shadow-sm hover:border-emerald-500/30 transition-colors">
              <div className="flex items-center">
                <div className="p-3 bg-emerald-500/10 rounded-lg mr-4">
                  <ShieldCheck className="w-6 h-6 text-emerald-400" />
                </div>
                <div>
                  <h3 className="text-lg font-bold text-white">Selection Probability</h3>
                  <p className="text-sm text-slate-400">Based on consistency & goals</p>
                </div>
              </div>
              <div className="text-right">
                <p className="text-3xl font-black text-emerald-400">{projections.probability}%</p>
                <div className="w-32 h-1 bg-slate-700 rounded-full mt-2 overflow-hidden">
                   <div className="h-full bg-emerald-500" style={{ width: `${projections.probability}%` }}></div>
                </div>
              </div>
           </div>

           {/* Vault Status Card (New) */}
           <Link to="/vault" className="bg-[#1e293b] border border-slate-700 rounded-xl p-6 flex items-center justify-between shadow-sm hover:border-amber-500/30 transition-colors lg:col-span-2">
              <div className="flex items-center">
                <div className="p-3 bg-amber-500/10 rounded-lg mr-4">
                  <BookOpen className="w-6 h-6 text-amber-400" />
                </div>
                <div>
                  <h3 className="text-lg font-bold text-white">The Error Vault</h3>
                  <p className="text-sm text-slate-400">Your "Mistake Notebook" containing specific test errors</p>
                </div>
              </div>
              <div className="text-right">
                <p className="text-3xl font-black text-amber-400">{unresolvedMistakes}</p>
                <p className="text-[10px] font-bold text-slate-500 uppercase">Unresolved Errors</p>
              </div>
           </Link>
        </div>
      )}

      {allMocks.length > 0 ? (
        <div className="space-y-8">
          
          {/* Advanced Analytics (Insights Engine) */}
          {selectedFilter !== 'all' && displayedMocks.length > 0 && (
            <div className="animate-in fade-in slide-in-from-bottom-4 duration-500">
              <div className="flex items-center mb-6 mt-2">
                <BrainCircuit className="w-5 h-5 text-indigo-400 mr-2" />
                <h3 className="text-xl font-bold text-white tracking-tight">The Insights Engine</h3>
              </div>
              
              {/* Mastery Heatmap (New) */}
              <div className="bg-[#1e293b] p-6 rounded-xl border border-slate-700 shadow-sm mb-8">
                 <h4 className="text-sm font-semibold text-slate-300 uppercase tracking-widest mb-4 flex items-center">
                   <Zap className="w-4 h-4 mr-2 text-amber-400" />
                   Sectional Mastery Grid
                 </h4>
                 <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                    {sectionStats.map(stat => {
                       let colorClass = "bg-red-500/20 border-red-500/50 text-red-400";
                       let label = "Focus Needed";
                       if (stat.mastery > 66) {
                          colorClass = "bg-emerald-500/20 border-emerald-500/50 text-emerald-400";
                          label = "Mastered";
                       } else if (stat.mastery > 33) {
                          colorClass = "bg-amber-500/20 border-amber-500/50 text-amber-400";
                          label = "On Track";
                       }
                       return (
                          <div key={stat.full_name} className={`p-4 rounded-lg border ${colorClass} transition-all hover:scale-[1.02]`}>
                             <p className="text-xs font-bold uppercase opacity-80">{stat.full_name}</p>
                             <p className="text-2xl font-black mt-1">{stat.mastery.toFixed(0)}%</p>
                             <p className="text-[10px] mt-1 font-medium">{label}</p>
                          </div>
                       )
                    })}
                 </div>
              </div>

              {/* Strengths & Weaknesses Cards */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
                <div className="bg-[#1e293b] p-5 rounded-xl border border-slate-700 shadow-sm hover:border-emerald-500/30 transition-colors">
                  <h4 className="text-xs font-semibold text-emerald-400 uppercase tracking-wider mb-1">Strongest Section</h4>
                  <p className="text-lg font-bold text-white">{strongestSection ? strongestSection.full_name : 'N/A'}</p>
                  {strongestSection && <p className="text-sm text-slate-400 mt-1">{strongestSection.accuracy}% Accuracy</p>}
                </div>
                
                <div className="bg-[#1e293b] p-5 rounded-xl border border-slate-700 shadow-sm hover:border-red-500/30 transition-colors">
                  <h4 className="text-xs font-semibold text-red-400 uppercase tracking-wider mb-1 flex items-center">
                    <TrendingDown className="w-3.5 h-3.5 mr-1" />
                    Weakest Section
                  </h4>
                  <p className="text-lg font-bold text-white">{weakestSection ? weakestSection.full_name : 'N/A'}</p>
                  {weakestSection && <p className="text-sm text-slate-400 mt-1">{weakestSection.accuracy}% Accuracy</p>}
                </div>

                <div className="bg-[#1e293b] p-5 rounded-xl border border-slate-700 shadow-sm hover:border-amber-500/30 transition-colors">
                  <h4 className="text-xs font-semibold text-amber-400 uppercase tracking-wider mb-1 flex items-center">
                    <Clock className="w-3.5 h-3.5 mr-1" />
                    Biggest Time Sink
                  </h4>
                  <p className="text-lg font-bold text-white">{timeSinkSection ? timeSinkSection.full_name : 'N/A'}</p>
                  {timeSinkSection && <p className="text-sm text-slate-400 mt-1">Only {timeSinkSection.marksPerMin} marks gained per minute</p>}
                </div>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                {/* Radar Chart */}
                <div className="lg:col-span-1 bg-[#1e293b] p-6 rounded-xl border border-slate-700 shadow-sm flex flex-col">
                  <h3 className="text-lg font-semibold text-white mb-2">Sectional Balance</h3>
                  <p className="text-xs text-slate-400 mb-2">Accuracy plotted across all sections.</p>
                  <div className="flex-1 min-h-[250px]">
                    <ResponsiveContainer width="100%" height="100%">
                      <RadarChart cx="50%" cy="50%" outerRadius="70%" data={sectionStats}>
                        <PolarGrid stroke="#334155" />
                        <PolarAngleAxis dataKey="section" tick={{ fill: '#94a3b8', fontSize: 11 }} />
                        <PolarRadiusAxis angle={30} domain={[0, 100]} tick={{ fill: '#475569', fontSize: 10 }} />
                        <Radar name="Accuracy" dataKey="accuracy" stroke="#818cf8" fill="#818cf8" fillOpacity={0.5} />
                        <Tooltip contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', borderRadius: '8px', color: '#f8fafc' }} />
                      </RadarChart>
                    </ResponsiveContainer>
                  </div>
                </div>

                {/* Scatter Plot: Attempts vs Accuracy */}
                <div className="lg:col-span-2 bg-[#1e293b] p-6 rounded-xl border border-slate-700 shadow-sm">
                  <h3 className="text-lg font-semibold text-white mb-2">Accuracy vs Attempts</h3>
                  <p className="text-xs text-slate-400 mb-6">Find your optimal attempt zone. Top-right is the sweet spot.</p>
                  <div className="h-64 w-full">
                    <ResponsiveContainer width="100%" height="100%">
                      <ScatterChart margin={{ top: 10, right: 30, left: 0, bottom: 20 }}>
                        <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
                        <XAxis type="number" dataKey="attempts" name="Attempts" stroke="#94a3b8" fontSize={12} tickLine={false} axisLine={false}>
                          <Label value="Total Attempts" offset={-15} position="insideBottom" fill="#94a3b8" fontSize={12} />
                        </XAxis>
                        <YAxis type="number" dataKey="accuracy" name="Accuracy" unit="%" stroke="#94a3b8" fontSize={12} tickLine={false} axisLine={false}>
                          <Label value="Accuracy %" angle={-90} position="insideLeft" fill="#94a3b8" fontSize={12} style={{ textAnchor: 'middle' }} />
                        </YAxis>
                        <ZAxis type="category" dataKey="name" name="Mock" />
                        <Tooltip 
                          cursor={{ strokeDasharray: '3 3', stroke: '#475569' }}
                          contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', borderRadius: '8px', color: '#f8fafc' }}
                        />
                        <Scatter data={scatterData} fill="#34d399" opacity={0.8} />
                      </ScatterChart>
                    </ResponsiveContainer>
                  </div>
                </div>
              </div>
            </div>
          )}

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Primary Trend Chart */}
            <div className="lg:col-span-2 bg-[#1e293b] p-6 rounded-xl border border-slate-700 shadow-sm">
              <div className="flex items-center justify-between mb-6">
                <h3 className="text-lg font-semibold text-white">Score Trend</h3>
                {selectedFilter === 'all' && (
                  <span className="text-xs font-medium bg-amber-500/10 text-amber-400 px-2.5 py-1 rounded-full flex items-center">
                    <AlertTriangle className="w-3.5 h-3.5 mr-1" />
                    Mixed exam types
                  </span>
                )}
              </div>
              
              {displayedMocks.length > 0 ? (
                <div className="h-72 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={chartData} margin={{ top: 20, right: 30, left: 0, bottom: 0 }}>
                      <defs>
                        <linearGradient id="colorScore" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="#818cf8" stopOpacity={0.3}/>
                          <stop offset="95%" stopColor="#818cf8" stopOpacity={0}/>
                        </linearGradient>
                      </defs>
                      <CartesianGrid strokeDasharray="3 3" stroke="#334155" vertical={false} />
                      <XAxis dataKey="name" stroke="#94a3b8" fontSize={12} tickLine={false} axisLine={false} />
                      <YAxis stroke="#94a3b8" fontSize={12} tickLine={false} axisLine={false} />
                      <Tooltip contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', borderRadius: '8px', color: '#f8fafc' }} itemStyle={{ color: '#818cf8' }} />
                      {currentTarget && currentTarget.target_score > 0 && (
                        <ReferenceLine y={currentTarget.target_score} stroke="#f87171" strokeDasharray="3 3" label={{ position: 'top', value: 'TARGET', fill: '#f87171', fontSize: 10, fontWeight: 'bold' }} />
                      )}
                      <Area type="monotone" dataKey="score" stroke="#818cf8" strokeWidth={3} fillOpacity={1} fill="url(#colorScore)" />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
              ) : (
                <div className="h-72 w-full flex flex-col items-center justify-center text-slate-500">
                  <Filter className="w-8 h-8 mb-2 opacity-20" />
                  <p>No mocks logged for this specific exam yet.</p>
                </div>
              )}
            </div>

            {/* Recent Mocks List */}
            <div className="bg-[#1e293b] p-6 rounded-xl border border-slate-700 shadow-sm">
              <div className="flex items-center justify-between mb-6">
                <h3 className="text-lg font-semibold text-white">Latest Mocks</h3>
                <Link to="/history" className="text-sm text-indigo-400 hover:text-indigo-300 font-medium">
                  View All
                </Link>
              </div>
              
              {displayedMocks.length > 0 ? (
                <div className="space-y-4 max-h-[300px] overflow-y-auto pr-2 custom-scrollbar">
                  {displayedMocks.map((mock) => {
                    const examConfig = SEEDED_EXAMS.find(e => e.id === mock.exam_config_id);
                    return (
                      <div key={mock.id} className="p-4 rounded-lg bg-[#0f172a] border border-slate-700/50 hover:border-slate-600 transition-colors">
                        <div className="flex justify-between items-start mb-2">
                          <div>
                            <Link to={`/mock/${mock.id}`} className="font-medium text-slate-200 hover:text-indigo-400">{mock.mock_name}</Link>
                            <p className="text-xs text-slate-500 mt-0.5">{examConfig?.exam_name} • {mock.attempted_at}</p>
                          </div>
                          <div className="text-right">
                            <p className="font-bold text-emerald-400">{mock.total_net_score?.toFixed(2)}</p>
                          </div>
                        </div>
                        <div className="flex items-center gap-4 mt-3 pt-3 border-t border-slate-800">
                          <div className="flex items-center gap-1.5">
                            <Target className="w-3.5 h-3.5 text-slate-500" />
                            <span className="text-xs font-medium text-slate-400">{mock.overall_accuracy?.toFixed(1)}% Acc</span>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              ) : (
                <div className="text-center py-8 text-slate-500 text-sm">
                  No mocks match this filter.
                </div>
              )}
            </div>
          </div>
        </div>
      ) : (
        <div className="bg-[#1e293b] rounded-xl border border-slate-700 p-12 text-center">
          <div className="w-16 h-16 bg-slate-800 rounded-full flex items-center justify-center mx-auto mb-4">
            <Activity className="w-8 h-8 text-slate-500" />
          </div>
          <h3 className="text-xl font-bold text-white mb-2">No mocks logged yet</h3>
          <p className="text-slate-400 mb-6 max-w-md mx-auto">Start tracking your progress by logging your first mock test. Your charts and insights will appear here.</p>
          <Link to="/new-mock" className="inline-flex items-center px-6 py-3 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg font-medium transition-colors">
            Log First Mock
          </Link>
        </div>
      )}
    </div>
  );
}
