import { useState, useEffect } from 'react';
import { db } from '../lib/firebase';
import { doc, setDoc, getDoc } from 'firebase/firestore';
import { SEEDED_EXAMS } from '../lib/seededExams';
import type { UserTarget } from '../types';
import { Target, CheckCircle, AlertCircle } from 'lucide-react';

export default function Settings() {
  const [selectedExamId, setSelectedExamId] = useState<string>(SEEDED_EXAMS[0].id);
  const [targetScore, setTargetScore] = useState<number>(0);
  const [targetPercentile, setTargetPercentile] = useState<number>(0);
  const [sectionalTargets, setSectionalTargets] = useState<Record<string, number>>({});
  const [examDate, setExamDate] = useState<string>('');
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<{ type: 'success' | 'error', text: string } | null>(null);

  const selectedExam = SEEDED_EXAMS.find(e => e.id === selectedExamId);

  useEffect(() => {
    const fetchTarget = async () => {
      setLoading(true);
      try {
        const docRef = doc(db, 'targets', `target_${selectedExamId}`);
        const docSnap = await getDoc(docRef);
        if (docSnap.exists()) {
          const data = docSnap.data() as UserTarget;
          setTargetScore(data.target_score);
          setTargetPercentile(data.target_percentile || 0);
          setSectionalTargets(data.sectional_targets || {});
          setExamDate(data.exam_date || '');
        } else {
          setTargetScore(0);
          setTargetPercentile(0);
          setSectionalTargets({});
          setExamDate('');
        }
      } catch (error) {
        console.error("Error fetching target:", error);
      } finally {
        setLoading(false);
      }
    };
    fetchTarget();
  }, [selectedExamId]);

  const handleSave = async () => {
    setSaving(true);
    setMessage(null);
    try {
      const targetData: UserTarget = {
        exam_config_id: selectedExamId,
        target_score: targetScore,
        target_percentile: targetPercentile,
        sectional_targets: sectionalTargets,
        exam_date: examDate,
        updated_at: new Date().toISOString().split('T')[0]
      };
      await setDoc(doc(db, 'targets', `target_${selectedExamId}`), targetData);
      setMessage({ type: 'success', text: 'Target saved successfully!' });
    } catch (error) {
      setMessage({ type: 'error', text: 'Failed to save target.' });
    } finally {
      setSaving(false);
    }
  };

  const updateSectionalTarget = (key: string, val: number) => {
    setSectionalTargets(prev => ({ ...prev, [key]: val }));
  };

  return (
    <div className="max-w-2xl mx-auto space-y-8 animate-in fade-in duration-500 pb-12">
      <header>
        <h2 className="text-3xl font-bold text-white tracking-tight flex items-center">
          <Target className="w-8 h-8 mr-3 text-indigo-400" />
          Exam Settings
        </h2>
        <p className="text-slate-400 mt-1">Configure your goals and target scores for each exam.</p>
      </header>

      <div className="bg-[#1e293b] rounded-xl border border-slate-700 p-8 shadow-sm space-y-8">
        {/* Exam Selection */}
        <div className="space-y-4">
          <label className="block text-sm font-semibold text-slate-300 uppercase tracking-wider">Select Exam to Configure</label>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {SEEDED_EXAMS.map(exam => (
              <button
                key={exam.id}
                onClick={() => setSelectedExamId(exam.id)}
                className={`p-4 rounded-lg border text-left transition-all ${
                  selectedExamId === exam.id 
                  ? 'border-indigo-500 bg-indigo-500/10 ring-1 ring-indigo-500' 
                  : 'border-slate-700 bg-slate-800/50 hover:bg-slate-700'
                }`}
              >
                <p className={`font-bold ${selectedExamId === exam.id ? 'text-indigo-300' : 'text-slate-300'}`}>{exam.exam_name}</p>
                <p className="text-xs text-slate-500 mt-1">{exam.exam_category} • {exam.tier}</p>
              </button>
            ))}
          </div>
        </div>

        {loading ? (
           <div className="py-12 flex justify-center"><div className="animate-pulse text-indigo-400">Loading your targets...</div></div>
        ) : (
          <div className="space-y-8 pt-4 border-t border-slate-700/50">
            {/* Overall Targets */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              <div className="space-y-2">
                <label className="text-xs font-semibold text-slate-500 uppercase">Target Total Score</label>
                <input 
                  type="number" 
                  value={targetScore}
                  onChange={(e) => setTargetScore(Number(e.target.value))}
                  className="w-full bg-[#0f172a] border border-slate-700 rounded-lg px-4 py-3 text-white focus:outline-none focus:border-indigo-500"
                  placeholder="e.g. 75.5"
                />
              </div>
              <div className="space-y-2">
                <label className="text-xs font-semibold text-slate-500 uppercase">Target Percentile (%)</label>
                <input 
                  type="number" 
                  value={targetPercentile}
                  onChange={(e) => setTargetPercentile(Number(e.target.value))}
                  className="w-full bg-[#0f172a] border border-slate-700 rounded-lg px-4 py-3 text-white focus:outline-none focus:border-indigo-500"
                  placeholder="e.g. 98"
                />
              </div>
              <div className="space-y-2 col-span-1 sm:col-span-2">
                <label className="text-xs font-semibold text-slate-500 uppercase">Exam Date</label>
                <input 
                  type="date" 
                  value={examDate}
                  onChange={(e) => setExamDate(e.target.value)}
                  className="w-full bg-[#0f172a] border border-slate-700 rounded-lg px-4 py-3 text-white focus:outline-none focus:border-indigo-500"
                />
                <p className="text-[10px] text-slate-500 italic mt-1">Setting this will activate the countdown on your dashboard.</p>
              </div>
            </div>

            {/* Sectional Targets */}
            {selectedExam && (
              <div className="space-y-4">
                <label className="block text-sm font-semibold text-slate-300 uppercase tracking-wider">Section-wise Target Scores</label>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                   {selectedExam.sections.map(sec => (
                      <div key={sec.key} className="p-4 bg-[#0f172a] rounded-lg border border-slate-800 space-y-2">
                        <label className="text-xs text-slate-400 font-medium">{sec.name}</label>
                        <input 
                          type="number" 
                          value={sectionalTargets[sec.key] || ''}
                          onChange={(e) => updateSectionalTarget(sec.key, Number(e.target.value))}
                          className="w-full bg-transparent border-b border-slate-700 focus:border-indigo-500 text-white py-1 outline-none transition-colors"
                          placeholder={`Max: ${sec.max_marks}`}
                        />
                      </div>
                   ))}
                </div>
              </div>
            )}

            <div className="pt-4">
              <button 
                onClick={handleSave}
                disabled={saving}
                className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-4 rounded-xl shadow-lg transition-all transform active:scale-[0.98] disabled:opacity-50 flex items-center justify-center"
              >
                {saving ? 'Saving...' : 'Save Targets'}
              </button>
              
              {message && (
                <div className={`mt-4 p-4 rounded-lg flex items-center ${message.type === 'success' ? 'bg-emerald-500/10 text-emerald-400' : 'bg-red-500/10 text-red-400'}`}>
                  {message.type === 'success' ? <CheckCircle className="w-5 h-5 mr-3" /> : <AlertCircle className="w-5 h-5 mr-3" />}
                  {message.text}
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
