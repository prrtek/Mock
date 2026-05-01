import { useState, useEffect, useMemo } from 'react';
import { db } from '../lib/firebase';
import { doc, getDoc, setDoc } from 'firebase/firestore';
import { SSC_CGL_SYLLABUS } from '../lib/syllabusData';
import { Layers, Flame, Search, CheckCircle2, Circle, AlertCircle, BookOpen, Target } from 'lucide-react';
import { Radar, RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, ResponsiveContainer, Tooltip } from 'recharts';

type ConfidenceLevel = 0 | 1 | 2 | 3;
// 0: Unseen, 1: Learning, 2: Confident, 3: Mastered

const CONFIDENCE_COLORS = {
  0: 'bg-slate-800 text-slate-500 border-slate-700',
  1: 'bg-amber-500/20 text-amber-400 border-amber-500/30',
  2: 'bg-emerald-500/20 text-emerald-400 border-emerald-500/30',
  3: 'bg-indigo-500/20 text-indigo-400 border-indigo-500/30'
};

const CONFIDENCE_LABELS = {
  0: 'Unseen',
  1: 'Learning',
  2: 'Confident',
  3: 'Mastered'
};

const SUBJECT_NAMES = {
  quant: 'Quantitative Aptitude',
  reasoning: 'General Intelligence & Reasoning',
  english: 'English Comprehension',
  ga: 'General Awareness'
};

export default function Syllabus() {
  const [progress, setProgress] = useState<Record<string, ConfidenceLevel>>({});
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'quant' | 'reasoning' | 'english' | 'ga'>('quant');
  const [searchTerm, setSearchTerm] = useState('');
  const [filterHighYield, setFilterHighYield] = useState(false);

  useEffect(() => {
    const fetchProgress = async () => {
      try {
        const docRef = doc(db, 'user_data', 'syllabus_progress');
        const snap = await getDoc(docRef);
        if (snap.exists()) {
          setProgress(snap.data() as Record<string, ConfidenceLevel>);
        }
      } catch (e) {
        console.error(e);
      } finally {
        setLoading(false);
      }
    };
    fetchProgress();
  }, []);

  const updateProgress = async (topicId: string, level: ConfidenceLevel) => {
    const newProgress = { ...progress, [topicId]: level };
    setProgress(newProgress);
    try {
      await setDoc(doc(db, 'user_data', 'syllabus_progress'), newProgress);
    } catch (e) {
      console.error(e);
    }
  };

  const radarData = useMemo(() => {
    const subjects = ['quant', 'reasoning', 'english', 'ga'];
    return subjects.map(sub => {
      const subTopics = SSC_CGL_SYLLABUS.filter(t => t.subject === sub);
      const totalPossible = subTopics.length * 3; // Max level is 3
      let currentScore = 0;
      subTopics.forEach(t => {
        currentScore += (progress[t.id] || 0);
      });
      return {
        subject: SUBJECT_NAMES[sub as keyof typeof SUBJECT_NAMES].split(' ')[0], // Short name
        mastery: totalPossible > 0 ? Math.round((currentScore / totalPossible) * 100) : 0,
        fullMark: 100
      };
    });
  }, [progress]);

  const filteredTopics = useMemo(() => {
    return SSC_CGL_SYLLABUS.filter(t => {
      const matchesTab = t.subject === activeTab;
      const matchesSearch = t.name.toLowerCase().includes(searchTerm.toLowerCase());
      const matchesYield = filterHighYield ? t.highYield : true;
      return matchesTab && matchesSearch && matchesYield;
    });
  }, [activeTab, searchTerm, filterHighYield]);

  if (loading) {
    return <div className="flex items-center justify-center h-64"><div className="animate-pulse text-indigo-400">Loading Syllabus Matrix...</div></div>;
  }

  return (
    <div className="max-w-6xl mx-auto space-y-8 animate-in fade-in duration-500 pb-12">
      <header>
        <h2 className="text-3xl font-bold text-white tracking-tight flex items-center">
          <Layers className="w-8 h-8 mr-3 text-emerald-400" />
          Syllabus Matrix
        </h2>
        <p className="text-slate-400 mt-1">Track your true mastery level for every single exam topic.</p>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Left Col: Radar & Filters */}
        <div className="lg:col-span-1 space-y-6">
           <div className="bg-[#1e293b] p-6 rounded-xl border border-slate-700 shadow-sm">
              <h3 className="text-sm font-bold text-slate-300 uppercase tracking-widest mb-6 flex items-center">
                <Target className="w-4 h-4 mr-2" />
                Overall Mastery
              </h3>
              <div className="h-64 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <RadarChart cx="50%" cy="50%" outerRadius="70%" data={radarData}>
                    <PolarGrid stroke="#334155" />
                    <PolarAngleAxis dataKey="subject" tick={{ fill: '#94a3b8', fontSize: 12 }} />
                    <PolarRadiusAxis angle={30} domain={[0, 100]} tick={false} axisLine={false} />
                    <Tooltip 
                       contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', borderRadius: '8px' }}
                       itemStyle={{ color: '#10b981' }}
                       formatter={(val: any) => [`${val}%`, 'Mastery']}
                    />
                    <Radar name="Mastery" dataKey="mastery" stroke="#10b981" fill="#10b981" fillOpacity={0.4} />
                  </RadarChart>
                </ResponsiveContainer>
              </div>
           </div>

           <div className="bg-[#1e293b] p-6 rounded-xl border border-slate-700 shadow-sm space-y-4">
              <div className="relative">
                 <Search className="absolute left-3 top-3 w-5 h-5 text-slate-500" />
                 <input 
                   type="text" 
                   placeholder="Search topics..."
                   value={searchTerm}
                   onChange={(e) => setSearchTerm(e.target.value)}
                   className="w-full bg-[#0f172a] border border-slate-700 rounded-lg pl-10 pr-4 py-2.5 text-white focus:outline-none focus:border-indigo-500"
                 />
              </div>
              <label className="flex items-center space-x-3 cursor-pointer p-3 rounded-lg border border-slate-700 hover:bg-slate-800 transition-colors">
                <input 
                  type="checkbox" 
                  checked={filterHighYield}
                  onChange={(e) => setFilterHighYield(e.target.checked)}
                  className="w-5 h-5 rounded border-slate-600 text-indigo-600 focus:ring-indigo-500 focus:ring-offset-slate-900 bg-slate-800"
                />
                <span className="text-white font-medium flex items-center">
                  Show High-Yield Only <Flame className="w-4 h-4 ml-2 text-rose-500" />
                </span>
              </label>

              <div className="pt-4 border-t border-slate-800 space-y-2">
                 <h4 className="text-xs font-bold text-slate-500 uppercase">Legend</h4>
                 <div className="grid grid-cols-2 gap-2 text-xs">
                    <div className="flex items-center"><Circle className="w-3 h-3 mr-2 text-slate-600" /> Unseen</div>
                    <div className="flex items-center"><AlertCircle className="w-3 h-3 mr-2 text-amber-500" /> Learning</div>
                    <div className="flex items-center"><CheckCircle2 className="w-3 h-3 mr-2 text-emerald-500" /> Confident</div>
                    <div className="flex items-center"><BookOpen className="w-3 h-3 mr-2 text-indigo-500" /> Mastered</div>
                 </div>
              </div>
           </div>
        </div>

        {/* Right Col: Topic List */}
        <div className="lg:col-span-2 space-y-6">
           {/* Subject Tabs */}
           <div className="flex space-x-2 overflow-x-auto pb-2 custom-scrollbar">
              {(['quant', 'english', 'reasoning', 'ga'] as const).map(tab => (
                 <button
                   key={tab}
                   onClick={() => setActiveTab(tab)}
                   className={`px-4 py-3 rounded-lg font-bold text-sm whitespace-nowrap transition-all ${activeTab === tab ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-500/20' : 'bg-[#1e293b] text-slate-400 border border-slate-700 hover:bg-slate-800'}`}
                 >
                   {SUBJECT_NAMES[tab]}
                 </button>
              ))}
           </div>

           {/* Topics List */}
           <div className="space-y-3">
              {filteredTopics.length > 0 ? (
                filteredTopics.map(topic => {
                  const currentLevel = progress[topic.id] || 0;
                  return (
                    <div key={topic.id} className="bg-[#1e293b] border border-slate-700 rounded-xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:border-slate-600 transition-colors">
                       <div className="flex items-center space-x-3">
                          {topic.highYield && <span title="High Yield Topic"><Flame className="w-5 h-5 text-rose-500 animate-pulse" /></span>}
                          <span className="text-white font-medium text-lg">{topic.name}</span>
                       </div>
                       
                       <div className="flex bg-[#0f172a] rounded-lg p-1 border border-slate-800">
                          {[0, 1, 2, 3].map((lvl) => (
                             <button
                               key={lvl}
                               onClick={() => updateProgress(topic.id, lvl as ConfidenceLevel)}
                               className={`px-3 py-1.5 text-xs font-bold rounded-md transition-all ${currentLevel === lvl ? CONFIDENCE_COLORS[lvl as ConfidenceLevel] : 'text-slate-500 hover:text-slate-300'}`}
                             >
                               {CONFIDENCE_LABELS[lvl as ConfidenceLevel]}
                             </button>
                          ))}
                       </div>
                    </div>
                  );
                })
              ) : (
                <div className="bg-[#1e293b] p-12 rounded-xl border border-slate-700 text-center">
                  <p className="text-slate-400">No topics found matching your criteria.</p>
                </div>
              )}
           </div>
        </div>

      </div>
    </div>
  );
}
