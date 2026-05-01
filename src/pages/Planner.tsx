import { useState, useEffect, useMemo } from 'react';
import { db } from '../lib/firebase';
import { collection, query, orderBy, limit, getDocs, addDoc, deleteDoc, doc, updateDoc, onSnapshot, where } from 'firebase/firestore';
import type { MockRecord } from '../types';
import { ClipboardList, Plus, Trash2, CheckCircle2, Circle, BrainCircuit, Timer, Star } from 'lucide-react';

interface Task {
  id: string;
  text: string;
  completed: boolean;
  date: string;
}

export default function Planner() {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [newTaskText, setNewTaskText] = useState('');
  const [recentMocks, setRecentMocks] = useState<MockRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [studyHours, setStudyHours] = useState<number>(0);

  const today = new Date().toISOString().split('T')[0];

  useEffect(() => {
    // Fetch recent mocks for recommendations
    const fetchMocks = async () => {
      try {
        const q = query(collection(db, 'mocks'), orderBy('attempted_at', 'desc'), limit(3));
        const snap = await getDocs(q);
        const mocks: MockRecord[] = [];
        snap.forEach(d => mocks.push({ id: d.id, ...d.data() } as MockRecord));
        setRecentMocks(mocks);
      } catch (e) {
        console.error(e);
      } finally {
        setLoading(false);
      }
    };
    fetchMocks();

    // Listen for tasks for today
    const qTasks = query(collection(db, 'tasks'), where('date', '==', today));
    const unsubscribe = onSnapshot(qTasks, (snap) => {
      const taskList: Task[] = [];
      snap.forEach(d => taskList.push({ id: d.id, ...d.data() } as Task));
      setTasks(taskList);
    });

    return () => unsubscribe();
  }, [today]);

  const addTask = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTaskText.trim()) return;
    try {
      await addDoc(collection(db, 'tasks'), {
        text: newTaskText,
        completed: false,
        date: today
      });
      setNewTaskText('');
    } catch (e) {
      console.error(e);
    }
  };

  const toggleTask = async (task: Task) => {
    try {
      await updateDoc(doc(db, 'tasks', task.id), {
        completed: !task.completed
      });
    } catch (e) {
      console.error(e);
    }
  };

  const deleteTask = async (id: string) => {
    try {
      await deleteDoc(doc(db, 'tasks', id));
    } catch (e) {
      console.error(e);
    }
  };

  const recommendation = useMemo(() => {
    if (recentMocks.length === 0) return "Log a few mocks to get smart study recommendations.";
    
    // Analyze weakest section across last 3 mocks
    const sections: Record<string, { acc: number, count: number, name: string }> = {};
    recentMocks.forEach(m => {
      m.sections.forEach(sec => {
        if (!sections[sec.section_key]) {
          sections[sec.section_key] = { acc: 0, count: 0, name: sec.section_name };
        }
        sections[sec.section_key].acc += (sec.questions_correct / (sec.questions_attempted || 1)) * 100;
        sections[sec.section_key].count++;
      });
    });

    const averaged = Object.values(sections).map(s => ({
      name: s.name,
      accuracy: s.acc / s.count
    }));

    const weakest = averaged.sort((a, b) => a.accuracy - b.accuracy)[0];
    
    if (weakest.accuracy < 60) {
      return `Focus on ${weakest.name} today. Your recent accuracy is ${weakest.accuracy.toFixed(1)}%, which is below the safe zone. Try solving 50 practice questions in this section.`;
    } else {
      return `You're doing well! Maintain your lead in ${weakest.name} while reviewing your mistakes in the latest mock.`;
    }
  }, [recentMocks]);

  if (loading) {
    return <div className="flex items-center justify-center h-64"><div className="animate-pulse text-indigo-400">Organizing your day...</div></div>;
  }

  return (
    <div className="max-w-4xl mx-auto space-y-8 animate-in fade-in duration-500 pb-12">
      <header>
        <h2 className="text-3xl font-bold text-white tracking-tight flex items-center">
          <ClipboardList className="w-8 h-8 mr-3 text-indigo-400" />
          Study Planner
        </h2>
        <p className="text-slate-400 mt-1">Plan your preparation based on your actual performance.</p>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Smart Recommendation */}
        <div className="lg:col-span-1 space-y-6">
           <div className="bg-gradient-to-br from-indigo-900/40 to-[#1e293b] p-6 rounded-xl border border-indigo-500/20 shadow-sm relative overflow-hidden">
              <BrainCircuit className="absolute top-4 right-4 w-12 h-12 text-indigo-500/20" />
              <h3 className="text-sm font-bold text-indigo-400 uppercase tracking-widest mb-4">Smart Focus</h3>
              <p className="text-white font-medium leading-relaxed">
                {recommendation}
              </p>
           </div>

           <div className="bg-[#1e293b] p-6 rounded-xl border border-slate-700 shadow-sm">
              <h3 className="text-sm font-bold text-emerald-400 uppercase tracking-widest mb-4 flex items-center">
                <Timer className="w-4 h-4 mr-2" />
                Study Timer
              </h3>
              <div className="text-center space-y-4">
                 <p className="text-4xl font-black text-white">{studyHours}<span className="text-lg font-normal text-slate-500 ml-1">hrs</span></p>
                 <div className="flex items-center justify-center space-x-2">
                    <button onClick={() => setStudyHours(Math.max(0, studyHours - 0.5))} className="w-10 h-10 rounded-full bg-slate-800 flex items-center justify-center hover:bg-slate-700">-</button>
                    <button onClick={() => setStudyHours(studyHours + 0.5)} className="w-10 h-10 rounded-full bg-indigo-600 flex items-center justify-center hover:bg-indigo-500">+</button>
                 </div>
                 <p className="text-xs text-slate-500">Log your active study hours here.</p>
              </div>
           </div>
        </div>

        {/* Task List */}
        <div className="lg:col-span-2 space-y-6">
           <div className="bg-[#1e293b] p-8 rounded-xl border border-slate-700 shadow-sm min-h-[400px] flex flex-col">
              <div className="flex items-center justify-between mb-8">
                <h3 className="text-xl font-bold text-white">Tasks for Today</h3>
                <span className="text-xs font-medium text-slate-500">{today}</span>
              </div>

              <form onSubmit={addTask} className="relative mb-8">
                <input 
                  type="text" 
                  value={newTaskText}
                  onChange={(e) => setNewTaskText(e.target.value)}
                  placeholder="Add a new task (e.g. Solve 20 Quant questions)"
                  className="w-full bg-[#0f172a] border border-slate-700 rounded-xl pl-6 pr-14 py-4 text-white focus:outline-none focus:border-indigo-500 transition-all shadow-inner"
                />
                <button type="submit" className="absolute right-3 top-2.5 p-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-500 transition-colors">
                   <Plus className="w-5 h-5" />
                </button>
              </form>

              <div className="space-y-3 flex-1">
                 {tasks.length > 0 ? (
                   tasks.map(task => (
                     <div key={task.id} className="group flex items-center justify-between p-4 rounded-xl bg-[#0f172a]/50 border border-slate-800 hover:border-slate-700 transition-all">
                        <div className="flex items-center space-x-4 cursor-pointer" onClick={() => toggleTask(task)}>
                           {task.completed ? <CheckCircle2 className="w-5 h-5 text-emerald-400" /> : <Circle className="w-5 h-5 text-slate-600" />}
                           <span className={`text-slate-300 font-medium ${task.completed ? 'line-through opacity-40' : ''}`}>
                             {task.text}
                           </span>
                        </div>
                        <button onClick={() => deleteTask(task.id)} className="p-1 text-slate-600 hover:text-red-400 opacity-0 group-hover:opacity-100 transition-opacity">
                           <Trash2 className="w-4 h-4" />
                        </button>
                     </div>
                   ))
                 ) : (
                   <div className="flex flex-col items-center justify-center py-12 text-slate-600 text-center">
                      <Star className="w-12 h-12 mb-4 opacity-10" />
                      <p className="text-sm italic">"The secret of getting ahead is getting started."</p>
                      <p className="text-xs mt-2">Add your first task above to begin.</p>
                   </div>
                 )}
              </div>
           </div>
        </div>
      </div>
    </div>
  );
}
