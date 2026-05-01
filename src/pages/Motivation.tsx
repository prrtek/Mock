import { useState, useEffect } from 'react';
import { Sparkles, Quote, RefreshCw, Copy, Check } from 'lucide-react';

const QUOTES = [
  { text: "Success is the sum of small efforts, repeated day in and day out.", author: "Robert Collier" },
  { text: "Don't count the days, make the days count.", author: "Muhammad Ali" },
  { text: "The harder you work for something, the greater you'll feel when you achieve it.", author: "Unknown" },
  { text: "Don't stop when you're tired. Stop when you're done.", author: "David Goggins" },
  { text: "The only limit to our realization of tomorrow will be our doubts of today.", author: "Franklin D. Roosevelt" },
  { text: "Your limitation—it's only your imagination.", author: "Unknown" },
  { text: "Push yourself, because no one else is going to do it for you.", author: "Unknown" },
  { text: "Sometimes later becomes never. Do it now.", author: "Unknown" },
  { text: "Great things never come from comfort zones.", author: "Unknown" },
  { text: "Dream it. Wish it. Do it.", author: "Unknown" },
  { text: "Success doesn’t just find you. You have to go out and get it.", author: "Unknown" },
  { text: "The key to success is to focus on goals, not obstacles.", author: "Unknown" },
  { text: "Wake up with determination. Go to bed with satisfaction.", author: "Unknown" },
  { text: "Do something today that your future self will thank you for.", author: "Unknown" },
  { text: "Little things make big days.", author: "Unknown" },
  { text: "It's going to be hard, but hard does not mean impossible.", author: "Unknown" },
  { text: "Don't wait for opportunity. Create it.", author: "Unknown" },
  { text: "Sometimes we're tested not to show our weaknesses, but to discover our strengths.", author: "Unknown" },
  { text: "The only way to do great work is to love what you do.", author: "Steve Jobs" },
  { text: "Your hard work will eventually pay off. Just keep going.", author: "Unknown" }
];

const GRADIENTS = [
  'from-indigo-600 to-purple-700',
  'from-emerald-600 to-teal-700',
  'from-rose-600 to-orange-700',
  'from-blue-600 to-indigo-700',
  'from-amber-500 to-orange-600',
  'from-slate-700 to-slate-900',
  'from-fuchsia-600 to-pink-700'
];

export default function Motivation() {
  const [quote, setQuote] = useState(QUOTES[0]);
  const [gradient, setGradient] = useState(GRADIENTS[0]);
  const [copied, setCopied] = useState(false);
  const [isAnimating, setIsAnimating] = useState(false);

  useEffect(() => {
    shuffle();
  }, []);

  const shuffle = () => {
    setIsAnimating(true);
    setTimeout(() => {
      const randomQuote = QUOTES[Math.floor(Math.random() * QUOTES.length)];
      const randomGradient = GRADIENTS[Math.floor(Math.random() * GRADIENTS.length)];
      setQuote(randomQuote);
      setGradient(randomGradient);
      setIsAnimating(false);
      setCopied(false);
    }, 300);
  };

  const copyToClipboard = () => {
    navigator.clipboard.writeText(`"${quote.text}" — ${quote.author}`);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="min-h-[80vh] flex flex-col items-center justify-center space-y-8 animate-in fade-in duration-700">
      <header className="text-center space-y-2">
         <div className="flex items-center justify-center space-x-2 text-indigo-400 mb-2">
           <Sparkles className="w-5 h-5" />
           <span className="text-sm font-bold uppercase tracking-widest">Daily Drive</span>
         </div>
         <h2 className="text-4xl font-black text-white">Fuel Your Ambition</h2>
         <p className="text-slate-400">A small dose of inspiration to keep you pushing forward.</p>
      </header>

      <div className={`relative w-full max-w-4xl p-1 rounded-3xl bg-gradient-to-br ${gradient} shadow-2xl transition-all duration-500 transform ${isAnimating ? 'scale-95 opacity-0' : 'scale-100 opacity-100'}`}>
         <div className="bg-[#0f172a]/90 backdrop-blur-xl rounded-[22px] p-12 md:p-20 relative overflow-hidden">
            <Quote className="absolute top-10 left-10 w-20 h-20 text-white/5 -z-0" />
            
            <div className="relative z-10 text-center space-y-8">
               <p className="text-3xl md:text-5xl font-bold text-white leading-tight italic">
                 "{quote.text}"
               </p>
               <div className="flex flex-col items-center space-y-6">
                 <div className="h-px w-24 bg-gradient-to-r from-transparent via-slate-500 to-transparent"></div>
                 <p className="text-xl text-slate-400 font-medium tracking-wide">— {quote.author}</p>
               </div>
            </div>
         </div>
      </div>

      <div className="flex items-center space-x-4">
         <button 
           onClick={shuffle}
           className="flex items-center space-x-3 bg-white text-slate-900 px-8 py-4 rounded-full font-bold hover:bg-indigo-50 transition-all transform active:scale-95 shadow-xl"
         >
           <RefreshCw className={`w-5 h-5 ${isAnimating ? 'animate-spin' : ''}`} />
           <span>Refresh Motivation</span>
         </button>
         
         <button 
           onClick={copyToClipboard}
           className="p-4 bg-slate-800 text-white rounded-full hover:bg-slate-700 transition-all transform active:scale-95 shadow-xl border border-slate-700"
           title="Copy to clipboard"
         >
           {copied ? <Check className="w-6 h-6 text-emerald-400" /> : <Copy className="w-6 h-6" />}
         </button>
      </div>

      <p className="text-slate-500 text-sm font-medium">Tip: Read this every morning before your first mock.</p>
    </div>
  );
}
