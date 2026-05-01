import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { db } from '../lib/firebase';
import { doc, getDoc } from 'firebase/firestore';
import { SEEDED_EXAMS } from '../lib/seededExams';
import type { MockRecord, UserTarget } from '../types';
import { PieChart, Pie, Cell, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { ArrowLeft, Clock, AlertTriangle, CheckCircle2, XCircle, ExternalLink } from 'lucide-react';

const COLORS = ['#10b981', '#f43f5e', '#64748b']; // Correct, Wrong, Skipped
const ERROR_COLORS = ['#f43f5e', '#fbbf24', '#818cf8']; // Silly, Concept, Time

export default function MockDetails() {
  const { id } = useParams<{ id: string }>();
  const [mock, setMock] = useState<MockRecord | null>(null);
  const [currentTarget, setCurrentTarget] = useState<UserTarget | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchMockData = async () => {
      if (!id) return;
      try {
        const docRef = doc(db, 'mocks', id);
        const docSnap = await getDoc(docRef);
        if (docSnap.exists()) {
          const mockData = { id: docSnap.id, ...docSnap.data() } as MockRecord;
          setMock(mockData);
          
          // Fetch target for this exam
          const tSnap = await getDoc(doc(db, 'targets', `target_${mockData.exam_config_id}`));
          if (tSnap.exists()) setCurrentTarget(tSnap.data() as UserTarget);
        }
      } catch (error) {
        console.error("Error fetching mock:", error);
      } finally {
        setLoading(false);
      }
    };
    fetchMockData();
  }, [id]);

  if (loading) {
    return <div className="flex items-center justify-center h-64"><div className="animate-pulse text-indigo-400">Loading analysis...</div></div>;
  }

  if (!mock) {
    return (
      <div className="text-center py-20">
        <h2 className="text-2xl font-bold text-white mb-4">Mock not found</h2>
        <Link to="/history" className="text-indigo-400 hover:text-indigo-300">← Back to History</Link>
      </div>
    );
  }

  const examConfig = SEEDED_EXAMS.find(e => e.id === mock.exam_config_id);
  
  let totalCorrect = 0;
  let totalWrong = 0;
  let totalSkipped = 0;
  let totalSilly = 0;
  let totalConcept = 0;
  let totalTime = 0;

  mock.sections.forEach(sec => {
    const conf = examConfig?.sections.find(s => s.key === sec.section_key);
    const maxQ = conf?.total_questions || sec.questions_attempted;
    
    totalCorrect += sec.questions_correct;
    const wrong = sec.questions_attempted - sec.questions_correct;
    totalWrong += wrong;
    totalSkipped += (maxQ - sec.questions_attempted);
    
    totalSilly += sec.silly_mistakes || 0;
    totalConcept += sec.concept_gaps || 0;
    totalTime += sec.time_pressure_errors || 0;
  });

  const questionPieData = [
    { name: 'Correct', value: totalCorrect },
    { name: 'Wrong', value: totalWrong },
    { name: 'Skipped', value: totalSkipped }
  ];

  const errorPieData = [
    { name: 'Silly Mistakes', value: totalSilly },
    { name: 'Concept Gaps', value: totalConcept },
    { name: 'Time Pressure', value: totalTime }
  ].filter(d => d.value > 0);

  const sectionalBarData = mock.sections.map(sec => {
    const conf = examConfig?.sections.find(s => s.key === sec.section_key);
    const maxQ = conf?.total_questions || sec.questions_attempted;
    const wrong = sec.questions_attempted - sec.questions_correct;
    
    return {
      name: sec.section_name.length > 10 ? sec.section_name.substring(0, 10) + '...' : sec.section_name,
      Correct: sec.questions_correct,
      Wrong: wrong,
      Skipped: maxQ - sec.questions_attempted
    };
  });

  return (
    <div className="space-y-8 animate-in fade-in duration-500 pb-12">
      <div className="flex items-center">
        <Link to="/history" className="text-slate-400 hover:text-white mr-4 transition-colors">
          <ArrowLeft className="w-6 h-6" />
        </Link>
        <div className="flex-1">
          <h2 className="text-3xl font-bold text-white tracking-tight">{mock.mock_name}</h2>
          <p className="text-slate-400 mt-1">{examConfig?.exam_name} • Attempted on {mock.attempted_at}</p>
        </div>
        {mock.result_url && (
          <a 
            href={mock.result_url} 
            target="_blank" 
            rel="noopener noreferrer"
            className="flex items-center space-x-2 bg-indigo-600/20 text-indigo-400 px-4 py-2 rounded-lg border border-indigo-500/30 hover:bg-indigo-600/30 transition-all font-bold"
          >
            <ExternalLink className="w-4 h-4" />
            <span>View Analysis</span>
          </a>
        )}
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="bg-[#1e293b] p-5 rounded-xl border border-slate-700 shadow-sm relative overflow-hidden">
          {currentTarget && (mock.total_net_score || 0) >= currentTarget.target_score && (
            <div className="absolute top-0 right-0 p-1 bg-emerald-500 text-white rounded-bl-lg"><CheckCircle2 className="w-3 h-3" /></div>
          )}
          <p className="text-sm text-slate-400 font-medium">Net Score</p>
          <p className="text-3xl font-bold text-emerald-400 mt-1">{mock.total_net_score?.toFixed(2)}</p>
        </div>
        <div className="bg-[#1e293b] p-5 rounded-xl border border-slate-700 shadow-sm">
          <p className="text-sm text-slate-400 font-medium">Accuracy</p>
          <p className="text-3xl font-bold text-white mt-1">{mock.overall_accuracy?.toFixed(1)}%</p>
        </div>
        <div className="bg-[#1e293b] p-5 rounded-xl border border-slate-700 shadow-sm">
          <p className="text-sm text-slate-400 font-medium">Total Attempts</p>
          <p className="text-3xl font-bold text-white mt-1">{mock.total_attempted}</p>
        </div>
        <div className="bg-[#1e293b] p-5 rounded-xl border border-slate-700 shadow-sm">
          <p className="text-sm text-slate-400 font-medium">Percentile</p>
          <p className="text-3xl font-bold text-indigo-400 mt-1">{mock.percentile || 'N/A'}</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="bg-[#1e293b] p-6 rounded-xl border border-slate-700 shadow-sm flex flex-col items-center">
          <h3 className="text-lg font-semibold text-white w-full mb-4">Question Breakdown</h3>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={questionPieData} cx="50%" cy="50%" innerRadius={60} outerRadius={80} paddingAngle={5} dataKey="value">
                  {questionPieData.map((_, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', borderRadius: '8px', color: '#f8fafc' }} />
                <Legend verticalAlign="bottom" height={36}/>
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-[#1e293b] p-6 rounded-xl border border-slate-700 shadow-sm flex flex-col items-center">
          <h3 className="text-lg font-semibold text-white w-full mb-4">Error Typology</h3>
          {errorPieData.length > 0 ? (
            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie data={errorPieData} cx="50%" cy="50%" outerRadius={80} dataKey="value" label={({name, percent}) => `${name} ${((percent || 0) * 100).toFixed(0)}%`} labelLine={false}>
                    {errorPieData.map((_, index) => (
                      <Cell key={`cell-${index}`} fill={ERROR_COLORS[index % ERROR_COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', borderRadius: '8px', color: '#f8fafc' }} />
                </PieChart>
              </ResponsiveContainer>
            </div>
          ) : (
            <div className="h-64 w-full flex flex-col items-center justify-center text-slate-500">
              <AlertTriangle className="w-8 h-8 mb-2 opacity-20" />
              <p>No error categorizations logged.</p>
            </div>
          )}
        </div>

        <div className="bg-gradient-to-br from-indigo-900/40 to-[#1e293b] p-6 rounded-xl border border-indigo-500/20 shadow-sm flex flex-col">
           <h3 className="text-lg font-semibold text-white mb-6 flex items-center">
             <Clock className="w-5 h-5 mr-2 text-indigo-400" />
             Sectional Goals
           </h3>
           <div className="space-y-4">
             {mock.sections.map(sec => {
                const target = currentTarget?.sectional_targets?.[sec.section_key] || 0;
                const met = target > 0 && (sec.net_score || 0) >= target;
                
                return (
                  <div key={sec.section_key} className="flex justify-between items-center border-b border-slate-700/50 pb-2">
                    <div className="flex items-center">
                       {target > 0 ? (
                         met ? <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 mr-2" /> : <XCircle className="w-3.5 h-3.5 text-red-400 mr-2" />
                       ) : <Minus className="w-3.5 h-3.5 text-slate-600 mr-2" />}
                       <span className="text-sm text-slate-300">{sec.section_name}</span>
                    </div>
                    <span className={`text-sm font-bold ${met ? 'text-emerald-400' : 'text-slate-400'}`}>
                      {sec.net_score?.toFixed(1)}
                      {target > 0 && <span className="text-[10px] text-slate-500 ml-1">/ {target}</span>}
                    </span>
                  </div>
                )
             })}
           </div>
        </div>
      </div>

      <div className="bg-[#1e293b] p-6 rounded-xl border border-slate-700 shadow-sm">
        <h3 className="text-lg font-semibold text-white mb-6">Section-wise Attempts & Accuracy</h3>
        <div className="h-72 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={sectionalBarData} margin={{ top: 20, right: 30, left: 0, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#334155" vertical={false} />
              <XAxis dataKey="name" stroke="#94a3b8" fontSize={12} tickLine={false} axisLine={false} />
              <YAxis stroke="#94a3b8" fontSize={12} tickLine={false} axisLine={false} />
              <Tooltip contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', borderRadius: '8px', color: '#f8fafc' }} />
              <Legend wrapperStyle={{ paddingTop: '20px' }} />
              <Bar dataKey="Correct" stackId="a" fill="#10b981" radius={[0, 0, 4, 4]} />
              <Bar dataKey="Wrong" stackId="a" fill="#f43f5e" />
              <Bar dataKey="Skipped" stackId="a" fill="#64748b" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}

function Minus({ className }: { className?: string }) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}><path d="M5 12h14"/></svg>
  );
}
