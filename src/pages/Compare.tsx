import { useState, useEffect } from 'react';
import { db } from '../lib/firebase';
import { collection, query, orderBy, getDocs } from 'firebase/firestore';
import type { MockRecord } from '../types';
import { Scale, TrendingUp, TrendingDown, Minus } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';

export default function Compare() {
  const [allMocks, setAllMocks] = useState<MockRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [mockAId, setMockAId] = useState<string>('');
  const [mockBId, setMockBId] = useState<string>('');

  useEffect(() => {
    const fetchMocks = async () => {
      try {
        const q = query(collection(db, 'mocks'), orderBy('attempted_at', 'desc'));
        const querySnapshot = await getDocs(q);
        const mocks: MockRecord[] = [];
        querySnapshot.forEach((doc) => {
          mocks.push({ id: doc.id, ...doc.data() } as MockRecord);
        });
        setAllMocks(mocks);
        if (mocks.length >= 2) {
          setMockAId(mocks[1].id!);
          setMockBId(mocks[0].id!);
        }
      } catch (error) {
        console.error("Error fetching mocks: ", error);
      } finally {
        setLoading(false);
      }
    };
    fetchMocks();
  }, []);

  const mockA = allMocks.find(m => m.id === mockAId);
  const mockB = allMocks.find(m => m.id === mockBId);

  const getDelta = (valA: number, valB: number) => {
    const diff = valB - valA;
    if (diff > 0) return <span className="text-emerald-400 flex items-center">+{diff.toFixed(1)} <TrendingUp className="w-3 h-3 ml-1" /></span>;
    if (diff < 0) return <span className="text-red-400 flex items-center">{diff.toFixed(1)} <TrendingDown className="w-3 h-3 ml-1" /></span>;
    return <span className="text-slate-500 flex items-center">0 <Minus className="w-3 h-3 ml-1" /></span>;
  };

  const getComparisonData = () => {
    if (!mockA || !mockB) return [];
    
    const commonSections = mockB.sections.map(secB => {
      const secA = mockA.sections.find(s => s.section_key === secB.section_key);
      return {
        name: secB.section_name.length > 10 ? secB.section_name.substring(0, 10) + '...' : secB.section_name,
        [mockA.mock_name.substring(0, 8)]: secA?.net_score || 0,
        [mockB.mock_name.substring(0, 8)]: secB.net_score
      };
    });
    return commonSections;
  };

  if (loading) {
    return <div className="flex items-center justify-center h-64"><div className="animate-pulse text-indigo-400">Loading comparison...</div></div>;
  }

  return (
    <div className="space-y-8 animate-in fade-in duration-500 pb-12">
      <header>
        <h2 className="text-3xl font-bold text-white tracking-tight flex items-center">
          <Scale className="w-8 h-8 mr-3 text-indigo-400" />
          Mock Comparison
        </h2>
        <p className="text-slate-400 mt-1">Compare your performance side-by-side to track growth.</p>
      </header>

      {allMocks.length < 2 ? (
        <div className="bg-[#1e293b] p-12 rounded-xl border border-slate-700 text-center">
          <p className="text-slate-400">You need at least two logged mocks to use comparison mode.</p>
        </div>
      ) : (
        <div className="space-y-8">
          {/* Selectors */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-2">
              <label className="text-xs font-semibold text-slate-500 uppercase">Base Mock (Old)</label>
              <select 
                value={mockAId} 
                onChange={(e) => setMockAId(e.target.value)}
                className="w-full bg-[#1e293b] border border-slate-700 rounded-lg px-4 py-3 text-white focus:outline-none focus:border-indigo-500"
              >
                {allMocks.map(m => (
                  <option key={m.id} value={m.id}>{m.mock_name} ({m.attempted_at})</option>
                ))}
              </select>
            </div>
            <div className="space-y-2">
              <label className="text-xs font-semibold text-slate-500 uppercase">Comparison Mock (New)</label>
              <select 
                value={mockBId} 
                onChange={(e) => setMockBId(e.target.value)}
                className="w-full bg-[#1e293b] border border-slate-700 rounded-lg px-4 py-3 text-white focus:outline-none focus:border-emerald-500"
              >
                {allMocks.map(m => (
                  <option key={m.id} value={m.id}>{m.mock_name} ({m.attempted_at})</option>
                ))}
              </select>
            </div>
          </div>

          {mockA && mockB && (
            <>
              {/* Stats Comparison Table */}
              <div className="bg-[#1e293b] rounded-xl border border-slate-700 overflow-hidden shadow-sm">
                <table className="w-full text-left">
                  <thead>
                    <tr className="bg-[#0f172a] border-b border-slate-700">
                      <th className="py-4 px-6 text-xs font-semibold text-slate-400 uppercase tracking-wider">Metric</th>
                      <th className="py-4 px-6 text-xs font-semibold text-slate-400 uppercase tracking-wider">{mockA.mock_name}</th>
                      <th className="py-4 px-6 text-xs font-semibold text-slate-400 uppercase tracking-wider">{mockB.mock_name}</th>
                      <th className="py-4 px-6 text-xs font-semibold text-slate-400 uppercase tracking-wider">Delta</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-700/50">
                    <tr>
                      <td className="py-4 px-6 text-sm text-slate-400 font-medium">Net Score</td>
                      <td className="py-4 px-6 text-sm text-white font-bold">{mockA.total_net_score?.toFixed(2)}</td>
                      <td className="py-4 px-6 text-sm text-white font-bold">{mockB.total_net_score?.toFixed(2)}</td>
                      <td className="py-4 px-6 text-sm">{getDelta(mockA.total_net_score || 0, mockB.total_net_score || 0)}</td>
                    </tr>
                    <tr>
                      <td className="py-4 px-6 text-sm text-slate-400 font-medium">Accuracy</td>
                      <td className="py-4 px-6 text-sm text-white">{mockA.overall_accuracy?.toFixed(1)}%</td>
                      <td className="py-4 px-6 text-sm text-white">{mockB.overall_accuracy?.toFixed(1)}%</td>
                      <td className="py-4 px-6 text-sm">{getDelta(mockA.overall_accuracy || 0, mockB.overall_accuracy || 0)}</td>
                    </tr>
                    <tr>
                      <td className="py-4 px-6 text-sm text-slate-400 font-medium">Total Attempts</td>
                      <td className="py-4 px-6 text-sm text-white">{mockA.total_attempted}</td>
                      <td className="py-4 px-6 text-sm text-white">{mockB.total_attempted}</td>
                      <td className="py-4 px-6 text-sm">{getDelta(mockA.total_attempted || 0, mockB.total_attempted || 0)}</td>
                    </tr>
                  </tbody>
                </table>
              </div>

              {/* Sectional Bar Chart */}
              <div className="bg-[#1e293b] p-6 rounded-xl border border-slate-700 shadow-sm">
                <h3 className="text-lg font-semibold text-white mb-6">Sectional Net Score Comparison</h3>
                <div className="h-80 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={getComparisonData()} margin={{ top: 20, right: 30, left: 0, bottom: 0 }}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#334155" vertical={false} />
                      <XAxis dataKey="name" stroke="#94a3b8" fontSize={12} tickLine={false} axisLine={false} />
                      <YAxis stroke="#94a3b8" fontSize={12} tickLine={false} axisLine={false} />
                      <Tooltip contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', borderRadius: '8px', color: '#f8fafc' }} />
                      <Legend />
                      <Bar dataKey={mockA.mock_name.substring(0, 8)} fill="#818cf8" radius={[4, 4, 0, 0]} />
                      <Bar dataKey={mockB.mock_name.substring(0, 8)} fill="#10b981" radius={[4, 4, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>
            </>
          )}
        </div>
      )}
    </div>
  );
}
