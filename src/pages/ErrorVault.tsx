import { useState, useEffect, useMemo } from 'react';
import { db } from '../lib/firebase';
import { collection, query, getDocs, doc, updateDoc } from 'firebase/firestore';
import type { MockRecord } from '../types';
import { BookOpen, Search, Filter, CheckCircle, XCircle, BrainCircuit, AlertTriangle, Clock } from 'lucide-react';

export default function ErrorVault() {
  const [allMocks, setAllMocks] = useState<MockRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedSection, setSelectedSection] = useState('all');
  const [selectedType, setSelectedType] = useState('all');

  useEffect(() => {
    const fetchMocks = async () => {
      try {
        const q = query(collection(db, 'mocks'));
        const snap = await getDocs(q);
        const mocks: MockRecord[] = [];
        snap.forEach(d => mocks.push({ id: d.id, ...d.data() } as MockRecord));
        setAllMocks(mocks);
      } catch (e) {
        console.error(e);
      } finally {
        setLoading(false);
      }
    };
    fetchMocks();
  }, []);

  const mistakes = useMemo(() => {
    const list: any[] = [];
    allMocks.forEach(mock => {
      mock.sections.forEach(sec => {
        if (sec.mistake_notes && sec.mistake_notes.trim()) {
          let type = 'Other';
          if (sec.silly_mistakes > 0) type = 'Silly';
          else if (sec.concept_gaps > 0) type = 'Concept';
          else if (sec.time_pressure_errors > 0) type = 'Time';

          const mockDate = new Date(mock.attempted_at);
          const todayDate = new Date();
          const diffTime = Math.abs(todayDate.getTime() - mockDate.getTime());
          const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

          list.push({
            mockId: mock.id,
            mockName: mock.mock_name,
            date: mock.attempted_at,
            sectionKey: sec.section_key,
            sectionName: sec.section_name,
            notes: sec.mistake_notes,
            mastered: sec.mastered_mistakes || false,
            type: type,
            daysAgo: diffDays
          });
        }
      });
    });
    return list.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
  }, [allMocks]);

  const filteredMistakes = mistakes.filter(m => {
    const matchesSearch = m.notes.toLowerCase().includes(searchTerm.toLowerCase()) || 
                          m.mockName.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesSection = selectedSection === 'all' || m.sectionName === selectedSection;
    const matchesType = selectedType === 'all' || m.type === selectedType;
    return matchesSearch && matchesSection && matchesType;
  });

  const toggleMastered = async (mistake: any) => {
    try {
      const mock = allMocks.find(m => m.id === mistake.mockId);
      if (!mock) return;

      const updatedSections = mock.sections.map(sec => {
        if (sec.section_key === mistake.sectionKey && sec.mistake_notes === mistake.notes) {
          return { ...sec, mastered_mistakes: !sec.mastered_mistakes };
        }
        return sec;
      });

      await updateDoc(doc(db, 'mocks', mock.id!), {
        sections: updatedSections
      });

      // Update local state
      setAllMocks(prev => prev.map(m => m.id === mock.id ? { ...m, sections: updatedSections } : m));
    } catch (e) {
      console.error(e);
    }
  };

  const sections = Array.from(new Set(mistakes.map(m => m.sectionName)));

  if (loading) {
    return <div className="flex items-center justify-center h-64"><div className="animate-pulse text-indigo-400">Opening the vault...</div></div>;
  }

  return (
    <div className="space-y-8 animate-in fade-in duration-500 pb-12">
      <header>
        <h2 className="text-3xl font-bold text-white tracking-tight flex items-center">
          <BookOpen className="w-8 h-8 mr-3 text-indigo-400" />
          The Error Vault
        </h2>
        <p className="text-slate-400 mt-1">Review your specific mistakes and master them to improve your scores.</p>
      </header>

      <div className="bg-[#1e293b] p-6 rounded-xl border border-slate-700 shadow-sm space-y-6">
         <div className="flex flex-col md:flex-row gap-4">
            <div className="relative flex-1">
               <Search className="absolute left-3 top-3 w-5 h-5 text-slate-500" />
               <input 
                 type="text" 
                 placeholder="Search mistakes or mocks..."
                 value={searchTerm}
                 onChange={(e) => setSearchTerm(e.target.value)}
                 className="w-full bg-[#0f172a] border border-slate-700 rounded-lg pl-10 pr-4 py-2.5 text-white focus:outline-none focus:border-indigo-500"
               />
            </div>
            <div className="flex gap-4">
               <div className="relative">
                  <Filter className="absolute left-3 top-3 w-4 h-4 text-slate-500" />
                  <select 
                    value={selectedSection}
                    onChange={(e) => setSelectedSection(e.target.value)}
                    className="bg-[#0f172a] border border-slate-700 rounded-lg pl-9 pr-8 py-2.5 text-sm text-white focus:outline-none focus:border-indigo-500 appearance-none min-w-[140px]"
                  >
                    <option value="all">All Sections</option>
                    {sections.map(s => <option key={s} value={s}>{s}</option>)}
                  </select>
               </div>
               <div className="relative">
                  <select 
                    value={selectedType}
                    onChange={(e) => setSelectedType(e.target.value)}
                    className="bg-[#0f172a] border border-slate-700 rounded-lg px-4 py-2.5 text-sm text-white focus:outline-none focus:border-indigo-500 appearance-none min-w-[120px]"
                  >
                    <option value="all">All Types</option>
                    <option value="Silly">Silly</option>
                    <option value="Concept">Concept</option>
                    <option value="Time">Time</option>
                    <option value="Other">Other</option>
                  </select>
               </div>
            </div>
         </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
         {filteredMistakes.length > 0 ? (
           filteredMistakes.map((mistake, idx) => (
             <div key={idx} className={`group bg-[#1e293b] rounded-xl border p-6 transition-all hover:shadow-lg flex flex-col ${mistake.mastered ? 'border-emerald-500/30 opacity-60' : 'border-slate-700 hover:border-slate-600'}`}>
                <div className="flex justify-between items-start mb-4">
                   <div className="space-y-1">
                      <div className="flex items-center space-x-2">
                         <span className={`text-[10px] font-bold uppercase px-2 py-0.5 rounded-full ${
                           mistake.type === 'Silly' ? 'bg-rose-500/10 text-rose-400' :
                           mistake.type === 'Concept' ? 'bg-amber-500/10 text-amber-400' :
                           mistake.type === 'Time' ? 'bg-indigo-500/10 text-indigo-400' : 'bg-slate-500/10 text-slate-400'
                         }`}>
                           {mistake.type}
                         </span>
                         <span className="text-[10px] font-bold uppercase text-slate-500 tracking-wider">
                           {mistake.sectionName}
                         </span>
                      </div>
                      <div className="flex items-center space-x-2">
                        <h4 className="text-xs text-slate-500 font-medium">{mistake.mockName} • {mistake.date}</h4>
                        {!mistake.mastered && (mistake.daysAgo === 3 || mistake.daysAgo === 7 || mistake.daysAgo === 21) && (
                          <span className="flex items-center space-x-1 text-[10px] font-bold bg-amber-500/20 text-amber-400 px-2 py-0.5 rounded-full animate-pulse">
                            <Clock className="w-3 h-3" />
                            <span>DUE FOR REVIEW</span>
                          </span>
                        )}
                      </div>
                   </div>
                   <button 
                     onClick={() => toggleMastered(mistake)}
                     className={`p-2 rounded-lg transition-colors ${mistake.mastered ? 'bg-emerald-500/20 text-emerald-400' : 'bg-slate-800 text-slate-400 hover:text-emerald-400'}`}
                     title={mistake.mastered ? "Mark as Unresolved" : "Mark as Mastered"}
                   >
                     <CheckCircle className="w-5 h-5" />
                   </button>
                </div>
                
                <div className="flex-1">
                   <p className="text-white font-medium leading-relaxed italic">
                     "{mistake.notes}"
                   </p>
                </div>

                <div className="mt-4 pt-4 border-t border-slate-800 flex items-center justify-between">
                   <span className="text-[10px] text-slate-500 italic">
                     {mistake.mastered ? 'Mastered ✅' : 'Still in progress'}
                   </span>
                   {mistake.type === 'Concept' && <BrainCircuit className="w-4 h-4 text-amber-500/40" />}
                   {mistake.type === 'Silly' && <AlertTriangle className="w-4 h-4 text-rose-500/40" />}
                   {mistake.type === 'Time' && <Clock className="w-4 h-4 text-indigo-500/40" />}
                </div>
             </div>
           ))
         ) : (
           <div className="col-span-full py-20 text-center bg-[#1e293b] rounded-xl border border-slate-700">
              <XCircle className="w-12 h-12 text-slate-600 mx-auto mb-4" />
              <h3 className="text-xl font-bold text-white mb-2">No mistakes found</h3>
              <p className="text-slate-400">Try adjusting your filters or log new mistakes in your mocks.</p>
           </div>
         )}
      </div>
    </div>
  );
}
