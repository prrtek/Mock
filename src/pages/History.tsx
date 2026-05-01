import { useState, useEffect } from 'react';
import { db } from '../lib/firebase';
import { collection, query, orderBy, getDocs, doc, deleteDoc } from 'firebase/firestore';
import { SEEDED_EXAMS } from '../lib/seededExams';
import type { MockRecord } from '../types';
import { Trash2, AlertCircle, Calendar } from 'lucide-react';
import { Link } from 'react-router-dom';

export default function History() {
  const [allMocks, setAllMocks] = useState<MockRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [deleteConfirm, setDeleteConfirm] = useState<string | null>(null);

  const fetchMocks = async () => {
    setLoading(true);
    try {
      const q = query(collection(db, 'mocks'), orderBy('attempted_at', 'desc'));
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

  useEffect(() => {
    fetchMocks();
  }, []);

  const handleDelete = async (id: string) => {
    try {
      await deleteDoc(doc(db, 'mocks', id));
      setAllMocks(prev => prev.filter(m => m.id !== id));
      setDeleteConfirm(null);
    } catch (error) {
      console.error("Error deleting mock: ", error);
    }
  };

  // Heatmap Data Preparation (Last 30 Days)
  const last30Days = Array.from({ length: 30 }, (_, i) => {
    const d = new Date();
    d.setDate(d.getDate() - (29 - i));
    return d.toISOString().split('T')[0];
  });

  const mocksPerDay = allMocks.reduce((acc, mock) => {
    acc[mock.attempted_at] = (acc[mock.attempted_at] || 0) + 1;
    return acc;
  }, {} as Record<string, number>);

  let currentStreak = 0;
  for (let i = 29; i >= 0; i--) {
    if (mocksPerDay[last30Days[i]]) currentStreak++;
    else break;
  }

  if (loading) {
    return <div className="flex items-center justify-center h-64"><div className="animate-pulse text-indigo-400">Loading history...</div></div>;
  }

  return (
    <div className="space-y-8 animate-in fade-in duration-500 pb-12">
      <header className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <h2 className="text-3xl font-bold text-white tracking-tight">Mock History</h2>
          <p className="text-slate-400 mt-1">Review all your past attempts and manage your data.</p>
        </div>
        <Link to="/new-mock" className="bg-indigo-600 hover:bg-indigo-700 text-white px-5 py-2.5 rounded-lg font-medium transition-colors">
          + Log New Mock
        </Link>
      </header>

      {/* Consistency Heatmap */}
      {allMocks.length > 0 && (
        <div className="bg-[#1e293b] p-6 rounded-xl border border-slate-700 shadow-sm">
          <div className="flex items-center justify-between mb-4">
             <h3 className="text-lg font-semibold text-white flex items-center">
               <Calendar className="w-5 h-5 mr-2 text-indigo-400" />
               Consistency Tracker
             </h3>
             <span className="text-sm font-medium text-emerald-400 bg-emerald-500/10 px-3 py-1 rounded-full">
               🔥 {currentStreak} Day Streak
             </span>
          </div>
          <div className="flex flex-wrap gap-2">
            {last30Days.map(date => {
              const count = mocksPerDay[date] || 0;
              let bgClass = "bg-slate-800"; // 0 mocks
              if (count === 1) bgClass = "bg-emerald-500/40";
              else if (count === 2) bgClass = "bg-emerald-500/70";
              else if (count >= 3) bgClass = "bg-emerald-500";
              
              return (
                <div 
                  key={date} 
                  title={`${date}: ${count} mocks`}
                  className={`w-5 h-5 rounded-sm ${bgClass} transition-colors hover:ring-2 ring-slate-400`}
                />
              );
            })}
          </div>
          <div className="flex items-center mt-3 text-xs text-slate-500 space-x-2">
            <span>Less</span>
            <div className="w-3 h-3 rounded-sm bg-slate-800"></div>
            <div className="w-3 h-3 rounded-sm bg-emerald-500/40"></div>
            <div className="w-3 h-3 rounded-sm bg-emerald-500/70"></div>
            <div className="w-3 h-3 rounded-sm bg-emerald-500"></div>
            <span>More</span>
            <span className="ml-4 italic">(Last 30 Days)</span>
          </div>
        </div>
      )}

      {allMocks.length > 0 ? (
        <div className="bg-[#1e293b] rounded-xl border border-slate-700 overflow-hidden shadow-sm">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-[#0f172a] border-b border-slate-700">
                  <th className="py-4 px-6 text-xs font-semibold text-slate-400 uppercase tracking-wider">Date</th>
                  <th className="py-4 px-6 text-xs font-semibold text-slate-400 uppercase tracking-wider">Exam</th>
                  <th className="py-4 px-6 text-xs font-semibold text-slate-400 uppercase tracking-wider">Mock Name</th>
                  <th className="py-4 px-6 text-xs font-semibold text-slate-400 uppercase tracking-wider">Score</th>
                  <th className="py-4 px-6 text-xs font-semibold text-slate-400 uppercase tracking-wider">Accuracy</th>
                  <th className="py-4 px-6 text-xs font-semibold text-slate-400 uppercase tracking-wider text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-700/50">
                {allMocks.map((mock) => {
                  const examConfig = SEEDED_EXAMS.find(e => e.id === mock.exam_config_id);
                  return (
                    <tr key={mock.id} className="hover:bg-slate-800/30 transition-colors group">
                      <td className="py-4 px-6 text-sm text-slate-300 whitespace-nowrap">
                        {mock.attempted_at}
                      </td>
                      <td className="py-4 px-6 text-sm text-slate-400 whitespace-nowrap">
                        {examConfig?.exam_name || 'Unknown Exam'}
                      </td>
                      <td className="py-4 px-6 text-sm">
                        <Link to={`/mock/${mock.id}`} className="font-semibold text-indigo-400 hover:text-indigo-300 underline-offset-4 group-hover:underline">
                          {mock.mock_name}
                        </Link>
                      </td>
                      <td className="py-4 px-6 text-sm">
                        <span className="font-bold text-emerald-400 bg-emerald-500/10 px-2 py-1 rounded">
                          {mock.total_net_score?.toFixed(2)}
                        </span>
                      </td>
                      <td className="py-4 px-6 text-sm text-slate-300">
                        {mock.overall_accuracy?.toFixed(1)}%
                      </td>
                      <td className="py-4 px-6 text-sm text-right">
                        {deleteConfirm === mock.id ? (
                          <div className="flex items-center justify-end space-x-2">
                            <span className="text-xs text-red-400 mr-2">Confirm?</span>
                            <button 
                              onClick={() => handleDelete(mock.id!)}
                              className="text-xs bg-red-500 hover:bg-red-600 text-white px-2 py-1 rounded transition-colors"
                            >
                              Yes
                            </button>
                            <button 
                              onClick={() => setDeleteConfirm(null)}
                              className="text-xs bg-slate-600 hover:bg-slate-500 text-white px-2 py-1 rounded transition-colors"
                            >
                              No
                            </button>
                          </div>
                        ) : (
                          <button 
                            onClick={() => setDeleteConfirm(mock.id!)}
                            className="text-slate-500 hover:text-red-400 transition-colors p-1"
                            title="Delete this record"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      ) : (
        <div className="bg-[#1e293b] rounded-xl border border-slate-700 p-16 text-center">
          <AlertCircle className="w-12 h-12 text-slate-500 mx-auto mb-4" />
          <h3 className="text-xl font-bold text-white mb-2">No history available</h3>
          <p className="text-slate-400 max-w-md mx-auto">Your mock history is completely empty. Start tracking your progress by logging your first attempt.</p>
        </div>
      )}
    </div>
  );
}
