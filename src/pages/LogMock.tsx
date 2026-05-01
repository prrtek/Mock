import { useState, useMemo } from 'react';
import { useForm, useFieldArray } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { SEEDED_EXAMS } from '../lib/seededExams';
import { db } from '../lib/firebase';
import { collection, addDoc, serverTimestamp } from 'firebase/firestore';
import { useNavigate } from 'react-router-dom';
import { Calculator, Save, AlertCircle } from 'lucide-react';

const sectionSchema = z.object({
  section_key: z.string(),
  section_name: z.string(),
  questions_attempted: z.coerce.number().min(0),
  questions_correct: z.coerce.number().min(0),
  questions_wrong: z.coerce.number().min(0),
  time_spent_minutes: z.coerce.number().optional(),
  silly_mistakes: z.coerce.number().min(0).default(0),
  concept_gaps: z.coerce.number().min(0).default(0),
  time_pressure_errors: z.coerce.number().min(0).default(0),
  mistake_notes: z.string().optional().default(''),
}).refine(data => data.questions_correct + data.questions_wrong <= data.questions_attempted, {
  message: "Correct + Wrong cannot exceed Attempted",
  path: ["questions_wrong"]
});

const formSchema = z.object({
  exam_config_id: z.string().min(1, "Please select an exam type"),
  mock_name: z.string().min(1, "Mock name is required"),
  platform: z.string().min(1, "Platform is required"),
  attempted_at: z.string().min(1, "Date is required"),
  percentile: z.coerce.number().min(0).max(100).optional().or(z.literal('')),
  overall_rank: z.coerce.number().min(1).optional().or(z.literal('')),
  result_url: z.string().url("Please enter a valid URL").optional().or(z.literal('')),
  notes: z.string().optional(),
  sections: z.array(sectionSchema)
});

type FormValues = z.infer<typeof formSchema>;

export default function LogMock() {
  const navigate = useNavigate();
  const [selectedExamId, setSelectedExamId] = useState<string>('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const selectedExam = useMemo(() => 
    SEEDED_EXAMS.find(e => e.id === selectedExamId), 
  [selectedExamId]);

  const { register, handleSubmit, control, watch, setValue, formState: { errors } } = useForm<FormValues>({
    resolver: zodResolver(formSchema) as any,
    defaultValues: {
      attempted_at: new Date().toISOString().split('T')[0],
      sections: []
    }
  });

  const { fields, replace } = useFieldArray<FormValues, "sections">({
    control,
    name: "sections"
  });

  const handleExamChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const id = e.target.value;
    setSelectedExamId(id);
    setValue('exam_config_id', id);
    
    const exam = SEEDED_EXAMS.find(ex => ex.id === id);
    if (exam) {
      const initialSections = exam.sections.map(sec => ({
        section_key: sec.key,
        section_name: sec.name,
        questions_attempted: 0,
        questions_correct: 0,
        questions_wrong: 0,
        time_spent_minutes: sec.duration_minutes || undefined,
        silly_mistakes: 0,
        concept_gaps: 0,
        time_pressure_errors: 0,
        mistake_notes: '',
      }));
      replace(initialSections);
    } else {
      replace([]);
    }
  };

  const calculateNetScore = (correct: number, wrong: number, sectionKey: string) => {
    if (!selectedExam) return 0;
    const secConfig = selectedExam.sections.find(s => s.key === sectionKey);
    if (!secConfig) return 0;
    return (correct * secConfig.marks_per_correct) - (wrong * secConfig.negative_per_wrong);
  };

  const onSubmit = async (data: FormValues) => {
    setIsSubmitting(true);
    setErrorMsg('');
    try {
      if (!selectedExam) throw new Error("No exam selected");

      let totalAttempted = 0;
      let totalCorrect = 0;
      let totalWrong = 0;
      let totalNetScore = 0;

      const processedSections = data.sections.map(sec => {
        const secConfig = selectedExam.sections.find(s => s.key === sec.section_key);
        const netScore = calculateNetScore(sec.questions_correct, sec.questions_wrong, sec.section_key);
        
        totalAttempted += sec.questions_attempted;
        totalCorrect += sec.questions_correct;
        totalWrong += sec.questions_wrong;
        totalNetScore += netScore;

        return {
          ...sec,
          net_score: netScore,
          questions_skipped: secConfig ? secConfig.total_questions - sec.questions_attempted : 0
        };
      });

      const mockRecord = {
        exam_config_id: data.exam_config_id,
        mock_name: data.mock_name,
        platform: data.platform,
        attempted_at: data.attempted_at,
        percentile: data.percentile === '' ? null : data.percentile,
        overall_rank: data.overall_rank === '' ? null : data.overall_rank,
        result_url: data.result_url || '',
        notes: data.notes || '',
        sections: processedSections,
        total_attempted: totalAttempted,
        total_correct: totalCorrect,
        total_wrong: totalWrong,
        total_net_score: totalNetScore,
        overall_accuracy: totalAttempted > 0 ? (totalCorrect / totalAttempted) * 100 : 0,
        created_at: serverTimestamp()
      };

      await addDoc(collection(db, 'mocks'), mockRecord);
      navigate('/');
    } catch (error: any) {
      console.error("Error adding document: ", error);
      setErrorMsg(error.message || "Failed to save mock. Please check your connection.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const sectionsData = watch("sections");

  return (
    <div className="max-w-4xl mx-auto pb-12 animate-in fade-in duration-500">
      <header className="mb-8">
        <h2 className="text-3xl font-bold text-white tracking-tight">Log New Mock</h2>
        <p className="text-slate-400 mt-1">Enter your scores and analyse your mistakes.</p>
      </header>

      {errorMsg && (
        <div className="bg-red-500/10 border border-red-500/50 text-red-400 px-4 py-3 rounded-lg mb-6 flex items-center">
          <AlertCircle className="w-5 h-5 mr-2" />
          {errorMsg}
        </div>
      )}

      <form onSubmit={handleSubmit(onSubmit as any)} className="space-y-8">
        {/* Basic Info Card */}
        <div className="bg-[#1e293b] p-6 rounded-xl border border-slate-700 shadow-sm">
          <h3 className="text-lg font-semibold text-white mb-4 border-b border-slate-700 pb-2">Basic Details</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-medium text-slate-300 mb-1">Exam Type</label>
              <select 
                {...register("exam_config_id")}
                onChange={handleExamChange}
                className="w-full bg-[#0f172a] border border-slate-700 rounded-lg px-4 py-2 text-white focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500"
              >
                <option value="">Select Exam...</option>
                {SEEDED_EXAMS.map(ex => (
                  <option key={ex.id} value={ex.id}>{ex.exam_name}</option>
                ))}
              </select>
              {errors.exam_config_id && <p className="text-red-400 text-sm mt-1">{errors.exam_config_id.message}</p>}
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-300 mb-1">Mock Name / Number</label>
              <input 
                {...register("mock_name")}
                placeholder="e.g. Testbook Full Mock 5"
                className="w-full bg-[#0f172a] border border-slate-700 rounded-lg px-4 py-2 text-white focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500"
              />
              {errors.mock_name && <p className="text-red-400 text-sm mt-1">{errors.mock_name.message}</p>}
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-300 mb-1">Platform</label>
              <select 
                {...register("platform")}
                className="w-full bg-[#0f172a] border border-slate-700 rounded-lg px-4 py-2 text-white focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500"
              >
                <option value="">Select Platform...</option>
                <option value="Testbook">Testbook</option>
                <option value="Adda247">Adda247</option>
                <option value="Oliveboard">Oliveboard</option>
                <option value="Guidely">Guidely</option>
                <option value="Other">Other</option>
              </select>
              {errors.platform && <p className="text-red-400 text-sm mt-1">{errors.platform.message}</p>}
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-300 mb-1">Date Attempted</label>
              <input 
                type="date"
                {...register("attempted_at")}
                className="w-full bg-[#0f172a] border border-slate-700 rounded-lg px-4 py-2 text-white focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 [&::-webkit-calendar-picker-indicator]:filter-[invert(1)]"
              />
              {errors.attempted_at && <p className="text-red-400 text-sm mt-1">{errors.attempted_at.message}</p>}
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-300 mb-1">Percentile (Optional)</label>
              <input 
                type="number" step="0.01"
                {...register("percentile")}
                placeholder="e.g. 95.5"
                className="w-full bg-[#0f172a] border border-slate-700 rounded-lg px-4 py-2 text-white focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500"
              />
            </div>
            
            <div>
              <label className="block text-sm font-medium text-slate-300 mb-1">Overall Rank (Optional)</label>
              <input 
                type="number"
                {...register("overall_rank")}
                placeholder="e.g. 1500"
                className="w-full bg-[#0f172a] border border-slate-700 rounded-lg px-4 py-2 text-white focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500"
              />
            </div>

            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-slate-300 mb-1">Result / Analysis URL (Optional)</label>
              <input 
                type="url"
                {...register("result_url")}
                placeholder="https://testbook.com/analysis/..."
                className="w-full bg-[#0f172a] border border-slate-700 rounded-lg px-4 py-2 text-white focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500"
              />
              {errors.result_url && <p className="text-red-400 text-sm mt-1">{errors.result_url.message}</p>}
            </div>
          </div>
        </div>

        {/* Sectional Performance */}
        {selectedExam && fields.length > 0 && (
          <div className="bg-[#1e293b] p-6 rounded-xl border border-slate-700 shadow-sm">
            <div className="flex items-center justify-between mb-4 border-b border-slate-700 pb-2">
              <h3 className="text-lg font-semibold text-white">Sectional Performance</h3>
              <div className="text-sm text-slate-400 flex items-center bg-[#0f172a] px-3 py-1 rounded-full">
                <Calculator className="w-4 h-4 mr-2" />
                Scores auto-calculate based on marking scheme
              </div>
            </div>

            <div className="space-y-8">
              {fields.map((field, index) => {
                const secConfig = selectedExam.sections.find(s => s.key === field.section_key);
                const currentCorrect = sectionsData[index]?.questions_correct || 0;
                const currentWrong = sectionsData[index]?.questions_wrong || 0;
                const netScore = calculateNetScore(currentCorrect, currentWrong, field.section_key);
                
                return (
                  <div key={field.id} className="bg-[#0f172a] p-5 rounded-lg border border-slate-700">
                    <div className="flex justify-between items-center mb-4">
                      <h4 className="text-md font-bold text-indigo-400">{field.section_name}</h4>
                      <div className="text-xs font-bold bg-emerald-500/20 text-emerald-400 px-3 py-1 rounded">
                        NET: {netScore.toFixed(2)} / {secConfig?.max_marks}
                      </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
                      <div>
                        <label className="block text-xs font-medium text-slate-500 uppercase mb-1">Attempted</label>
                        <input 
                          type="number"
                          {...register(`sections.${index}.questions_attempted` as const)}
                          className="w-full bg-[#1e293b] border border-slate-700 rounded px-4 py-2 text-white text-sm focus:outline-none focus:border-indigo-500"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-medium text-slate-500 uppercase mb-1">Correct</label>
                        <input 
                          type="number"
                          {...register(`sections.${index}.questions_correct` as const)}
                          className="w-full bg-[#1e293b] border border-slate-700 rounded px-4 py-2 text-white text-sm focus:outline-none focus:border-indigo-500"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-medium text-slate-500 uppercase mb-1">Wrong</label>
                        <input 
                          type="number"
                          {...register(`sections.${index}.questions_wrong` as const)}
                          className="w-full bg-[#1e293b] border border-slate-700 rounded px-4 py-2 text-white text-sm focus:outline-none focus:border-indigo-500"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-4">
                      <div>
                        <label className="block text-xs font-medium text-slate-500 uppercase mb-1">Time (Min)</label>
                        <input 
                          type="number"
                          {...register(`sections.${index}.time_spent_minutes` as const)}
                          className="w-full bg-[#1e293b] border border-slate-700 rounded px-4 py-2 text-white text-sm focus:outline-none focus:border-indigo-500"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-medium text-slate-500 uppercase mb-1">Silly Mistakes</label>
                        <input 
                          type="number"
                          {...register(`sections.${index}.silly_mistakes` as const)}
                          className="w-full bg-[#1e293b] border border-slate-700 rounded px-4 py-2 text-white text-sm focus:outline-none focus:border-indigo-500"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-medium text-slate-500 uppercase mb-1">Concept Gaps</label>
                        <input 
                          type="number"
                          {...register(`sections.${index}.concept_gaps` as const)}
                          className="w-full bg-[#1e293b] border border-slate-700 rounded px-4 py-2 text-white text-sm focus:outline-none focus:border-indigo-500"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-medium text-slate-500 uppercase mb-1">Time Pressure</label>
                        <input 
                          type="number"
                          {...register(`sections.${index}.time_pressure_errors` as const)}
                          className="w-full bg-[#1e293b] border border-slate-700 rounded px-4 py-2 text-white text-sm focus:outline-none focus:border-indigo-500"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-xs font-medium text-slate-500 uppercase mb-1">Mistake Notes (Error Vault)</label>
                      <textarea 
                        {...register(`sections.${index}.mistake_notes` as const)}
                        placeholder="Write specific mistakes e.g. 'Forgot Formula for cone volume'"
                        className="w-full bg-[#1e293b] border border-slate-700 rounded-lg px-4 py-2 text-white text-sm focus:outline-none focus:border-indigo-500 min-h-[60px]"
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* Global Notes */}
        <div className="bg-[#1e293b] p-6 rounded-xl border border-slate-700 shadow-sm">
          <label className="block text-sm font-medium text-slate-300 mb-2">Overall Thoughts / Strategy Notes</label>
          <textarea 
            {...register("notes")}
            placeholder="How did the overall test feel? Any strategy changes for next time?"
            className="w-full bg-[#0f172a] border border-slate-700 rounded-lg px-4 py-3 text-white focus:outline-none focus:border-indigo-500 min-h-[100px]"
          />
        </div>

        <button 
          type="submit" 
          disabled={isSubmitting}
          className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-4 rounded-xl shadow-lg shadow-indigo-500/20 transition-all transform active:scale-[0.98] disabled:opacity-50 flex items-center justify-center"
        >
          {isSubmitting ? (
            <span className="flex items-center">
              <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
              </svg>
              Saving Mock Record...
            </span>
          ) : (
            <span className="flex items-center">
              <Save className="w-5 h-5 mr-2" />
              Save Mock and View Insights
            </span>
          )}
        </button>
      </form>
    </div>
  );
}
