import { useState, useEffect, useMemo } from 'react';
import { db } from '../lib/firebase';
import { collection, query, orderBy, limit, getDocs, addDoc, deleteDoc, doc, updateDoc, onSnapshot, where, setDoc, getDoc } from 'firebase/firestore';
import type { MockRecord, StudyLog } from '../types';
import { ClipboardList, Plus, Trash2, CheckCircle2, BrainCircuit, Timer, Star, BarChart as BarChartIcon, BookOpen } from 'lucide-react';
import { BarChart, Bar, XAxis, Tooltip, ResponsiveContainer, Cell } from 'recharts';
import { SSC_CGL_SYLLABUS, type SyllabusTopic } from '../lib/syllabusData';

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
  const [allMocks, setAllMocks] = useState<MockRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [studyHours, setStudyHours] = useState<number>(0);
  const [historyLogs, setHistoryLogs] = useState<StudyLog[]>([]);
  const [learningTopics, setLearningTopics] = useState<SyllabusTopic[]>([]);

  const today = new Date().toISOString().split('T')[0];

  useEffect(() => {
    const fetchMocks = async () => {
      try {
        const qRecent = query(collection(db, 'mocks'), orderBy('attempted_at', 'desc'), limit(3));
        const snapRecent = await getDocs(qRecent);
        const mocksRecent: MockRecord[] = [];
        snapRecent.forEach(d => mocksRecent.push({ id: d.id, ...d.data() } as MockRecord));
        setRecentMocks(mocksRecent);

        const qAll = query(collection(db, 'mocks'), orderBy('attempted_at', 'desc'));
        const snapAll = await getDocs(qAll);
        const mocksAll: MockRecord[] = [];
        snapAll.forEach(d => mocksAll.push({ id: d.id, ...d.data() } as MockRecord));
        setAllMocks(mocksAll);
      } catch (e) {
        console.error(e);
      } finally {
        setLoading(false);
      }
    };
    fetchMocks();

    // Fetch today's study hours
    const fetchTodayStudy = async () => {
      const docRef = doc(db, 'study_logs', today);
      const snap = await getDoc(docRef);
      if (snap.exists()) {
        setStudyHours(snap.data().hours);
      }
    };
    fetchTodayStudy();

    // Fetch syllabus progress for 'learning' tasks
    const fetchSyllabusProgress = async () => {
      try {
        const docRef = doc(db, 'user_data', 'syllabus_progress');
        const snap = await getDoc(docRef);
        if (snap.exists()) {
          const progress = snap.data() as Record<string, number>;
          const learning = SSC_CGL_SYLLABUS.filter(t => progress[t.id] === 1);
          setLearningTopics(learning);
        }
      } catch (e) {
        console.error(e);
      }
    };
    fetchSyllabusProgress();

    // Listen for study logs (last 7 days)
    const qLogs = query(collection(db, 'study_logs'), orderBy('date', 'desc'), limit(7));
    const unsubLogs = onSnapshot(qLogs, (snap) => {
      const logs: StudyLog[] = [];
      snap.forEach(d => logs.push({ id: d.id, ...d.data() } as StudyLog));
      setHistoryLogs(logs.reverse());
    });

    // Listen for tasks for today
    const qTasks = query(collection(db, 'tasks'), where('date', '==', today));
    const unsubscribe = onSnapshot(qTasks, (snap) => {
      const taskList: Task[] = [];
      snap.forEach(d => taskList.push({ id: d.id, ...d.data() } as Task));
      setTasks(taskList);
    });

    return () => {
      unsubscribe();
      unsubLogs();
    };
  }, [today]);

  const updateStudyHours = async (val: number) => {
    const newVal = Math.max(0, val);
    setStudyHours(newVal);
    try {
      await setDoc(doc(db, 'study_logs', today), {
        date: today,
        hours: newVal
      });
    } catch (e) {
      console.error(e);
    }
  };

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

  const chartData = useMemo(() => {
    return historyLogs.map(log => ({
      day: log.date.split('-')[2],
      hours: log.hours,
      fullDate: log.date
    }));
  }, [historyLogs]);

  const srsTasks = useMemo(() => {
    const tasks: { mockName: string; sectionName: string; notes: string; daysAgo: number }[] = [];
    const todayDate = new Date(today);
    
    allMocks.forEach(mock => {
      const mockDate = new Date(mock.attempted_at);
      const diffTime = Math.abs(todayDate.getTime() - mockDate.getTime());
      const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

      // Spaced Repetition Intervals: 3, 7, 21 days
      if (diffDays === 3 || diffDays === 7 || diffDays === 21) {
        mock.sections.forEach(sec => {
          if (sec.mistake_notes && sec.mistake_notes.trim() && !sec.mastered_mistakes) {
            tasks.push({
              mockName: mock.mock_name,
              sectionName: sec.section_name,
              notes: sec.mistake_notes,
              daysAgo: diffDays
            });
          }
        });
      }
    });
    return tasks;
  }, [allMocks, today]);

  if (loading) {
    return <div className="flex items-center justify-center h-64"><div className="animate-pulse text-indigo-400">Organizing your day...</div></div>;
  }

  return (
    <div className="max-w-6xl mx-auto space-y-8 animate-in fade-in duration-500 pb-12">
      <header>
        <h2 className="text-3xl font-bold text-white tracking-tight flex items-center">
          <ClipboardList className="w-8 h-8 mr-3 text-indigo-400" />
          Study Planner
        </h2>
        <p className="text-slate-400 mt-1">Plan your preparation based on your actual performance.</p>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        
        {/* Left Column: Stats & Recommendation */}
        <div className="lg:col-span-4 space-y-6">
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
                 <p className="text-5xl font-black text-white">{studyHours}<span className="text-lg font-normal text-slate-500 ml-1">hrs</span></p>
                 <div className="flex items-center justify-center space-x-4">
                    <button onClick={() => updateStudyHours(studyHours - 0.5)} className="w-12 h-12 rounded-full bg-slate-800 text-white text-xl font-bold flex items-center justify-center hover:bg-slate-700 transition-colors">-</button>
                    <button onClick={() => updateStudyHours(studyHours + 0.5)} className="w-12 h-12 rounded-full bg-indigo-600 text-white text-xl font-bold flex items-center justify-center hover:bg-indigo-500 transition-colors shadow-lg shadow-indigo-500/20">+</button>
                 </div>
                 <p className="text-xs text-slate-500">Log your active study hours for today.</p>
              </div>
           </div>

           {/* Study Hours Chart */}
           <div className="bg-[#1e293b] p-6 rounded-xl border border-slate-700 shadow-sm">
              <h3 className="text-sm font-bold text-indigo-400 uppercase tracking-widest mb-6 flex items-center">
                <BarChartIcon className="w-4 h-4 mr-2" />
                Weekly Intensity
              </h3>
              <div className="h-48 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={chartData}>
                    <XAxis dataKey="day" hide />
                    <Tooltip 
                      cursor={{fill: 'transparent'}}
                      contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', borderRadius: '8px' }}
                      labelStyle={{ color: '#94a3b8' }}
                      itemStyle={{ color: '#818cf8' }}
                      labelFormatter={(_, items) => items[0]?.payload.fullDate}
                    />
                    <Bar dataKey="hours" radius={[4, 4, 0, 0]}>
                      {chartData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.fullDate === today ? '#818cf8' : '#334155'} />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
              <p className="text-[10px] text-center text-slate-500 mt-4 uppercase tracking-tighter">Daily Hours (Last 7 Days)</p>
           </div>
        </div>

        {/* Right Column: Tasks */}
        <div className="lg:col-span-8 space-y-6">
           <div className="bg-[#1e293b] p-8 rounded-xl border border-slate-700 shadow-sm min-h-[500px] flex flex-col">
              <div className="flex items-center justify-between mb-8">
                <div>
                  <h3 className="text-2xl font-bold text-white">Tasks for Today</h3>
                  <p className="text-slate-500 text-sm mt-1">What's on your mission list?</p>
                </div>
                <div className="text-right">
                  <span className="text-xs font-bold text-slate-500 uppercase block tracking-widest">Date</span>
                  <span className="text-white font-medium">{today}</span>
                </div>
              </div>

              <form onSubmit={addTask} className="relative mb-8">
                <input 
                  type="text" 
                  value={newTaskText}
                  onChange={(e) => setNewTaskText(e.target.value)}
                  placeholder="Add a new task (e.g. Solve 20 Quant questions)"
                  className="w-full bg-[#0f172a] border border-slate-700 rounded-xl pl-6 pr-14 py-4 text-white focus:outline-none focus:border-indigo-500 transition-all shadow-inner text-lg"
                />
                <button type="submit" className="absolute right-3 top-3 p-2.5 bg-indigo-600 text-white rounded-lg hover:bg-indigo-500 transition-colors shadow-lg">
                   <Plus className="w-6 h-6" />
                </button>
              </form>

              <div className="space-y-3 flex-1 overflow-y-auto pr-2 custom-scrollbar">
                 {/* Auto-Scheduled SRS Tasks */}
                 {srsTasks.map((srs, idx) => (
                   <div key={`srs-${idx}`} className="group flex items-start justify-between p-5 rounded-2xl bg-indigo-900/20 border border-indigo-500/30 transition-all duration-300">
                      <div className="flex items-start space-x-4 flex-1">
                         <div className="mt-1">
                           <BrainCircuit className="w-5 h-5 text-indigo-400" />
                         </div>
                         <div>
                           <div className="flex items-center space-x-2 mb-1">
                             <span className="text-[10px] font-bold bg-indigo-500/20 text-indigo-400 px-2 py-0.5 rounded uppercase tracking-wider">Auto-Revision</span>
                             <span className="text-[10px] text-slate-400 font-medium">from {srs.daysAgo} days ago</span>
                           </div>
                           <span className="text-lg text-slate-200 font-medium block">
                             Review: {srs.sectionName} Mistakes
                           </span>
                           <p className="text-sm text-slate-400 italic mt-1">"{srs.notes}"</p>
                         </div>
                      </div>
                   </div>
                 ))}

                 {/* Syllabus Learning Tasks */}
                 {learningTopics.map((topic, idx) => (
                   <div key={`learning-${idx}`} className="group flex items-start justify-between p-5 rounded-2xl bg-amber-900/20 border border-amber-500/30 transition-all duration-300">
                      <div className="flex items-start space-x-4 flex-1">
                         <div className="mt-1">
                           <BookOpen className="w-5 h-5 text-amber-400" />
                         </div>
                         <div>
                           <div className="flex items-center space-x-2 mb-1">
                             <span className="text-[10px] font-bold bg-amber-500/20 text-amber-400 px-2 py-0.5 rounded uppercase tracking-wider">Syllabus Focus</span>
                           </div>
                           <span className="text-lg text-slate-200 font-medium block">
                             Study: {topic.name}
                           </span>
                           <p className="text-sm text-slate-400 italic mt-1">Marked as "Learning" in Syllabus Matrix</p>
                         </div>
                      </div>
                   </div>
                 ))}

                 {/* Manual Tasks */}
                 {tasks.length > 0 || srsTasks.length > 0 || learningTopics.length > 0 ? (
                   tasks.map(task => (
                     <div key={task.id} className="group flex items-center justify-between p-5 rounded-2xl bg-[#0f172a]/50 border border-slate-800 hover:border-indigo-500/30 transition-all duration-300">
                        <div className="flex items-center space-x-4 cursor-pointer flex-1" onClick={() => toggleTask(task)}>
                           <div className="relative">
                             {task.completed ? (
                               <div className="bg-emerald-500 rounded-full p-1"><CheckCircle2 className="w-5 h-5 text-white" /></div>
                             ) : (
                               <div className="border-2 border-slate-700 rounded-full w-7 h-7 hover:border-indigo-500 transition-colors"></div>
                             )}
                           </div>
                           <span className={`text-lg text-slate-200 transition-all ${task.completed ? 'line-through opacity-40 italic' : 'font-medium'}`}>
                             {task.text}
                           </span>
                        </div>
                        <button onClick={() => deleteTask(task.id)} className="p-2 text-slate-600 hover:text-red-400 opacity-0 group-hover:opacity-100 transition-opacity">
                           <Trash2 className="w-5 h-5" />
                        </button>
                     </div>
                   ))
                 ) : (
                   <div className="flex flex-col items-center justify-center py-20 text-slate-600 text-center">
                      <Star className="w-16 h-16 mb-6 opacity-10 animate-pulse" />
                      <p className="text-lg italic font-medium">"Small steps lead to big destinations."</p>
                      <p className="text-sm mt-2 opacity-50">Add your first task above to begin your study session.</p>
                   </div>
                 )}
              </div>
           </div>
        </div>
      </div>
    </div>
  );
}
