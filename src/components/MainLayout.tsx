import { Outlet, Link } from "react-router-dom";
import { LayoutDashboard, PenTool, Settings, LogOut, History, Scale, ClipboardList, Sparkles, BookOpen, Zap, Layers } from "lucide-react";

export function MainLayout() {
  return (
    <div className="flex h-screen bg-[#0f172a] text-slate-200 font-sans">
      {/* Sidebar */}
      <aside className="w-64 bg-[#1e293b] border-r border-slate-700 flex flex-col hidden md:flex">
        <div className="p-6">
          <h1 className="text-xl font-bold text-indigo-400 tracking-tight">Mock Tracker</h1>
        </div>
        <nav className="flex-1 px-4 space-y-2 mt-4">
          <Link to="/" className="flex items-center space-x-3 px-3 py-2.5 rounded-lg bg-indigo-500/10 text-indigo-400 font-medium">
            <LayoutDashboard size={20} />
            <span>Dashboard</span>
          </Link>
          <Link to="/new-mock" className="flex items-center space-x-3 px-3 py-2.5 rounded-lg hover:bg-slate-700/50 text-slate-300 transition-colors">
            <PenTool size={20} />
            <span>Log Mock</span>
          </Link>
          <Link to="/history" className="flex items-center space-x-3 px-3 py-2.5 rounded-lg hover:bg-slate-700/50 text-slate-300 transition-colors">
            <History size={20} />
            <span>History</span>
          </Link>
          <Link to="/compare" className="flex items-center space-x-3 px-3 py-2.5 rounded-lg hover:bg-slate-700/50 text-slate-300 transition-colors">
            <Scale size={20} />
            <span>Compare</span>
          </Link>
          <Link to="/planner" className="flex items-center space-x-3 px-3 py-2.5 rounded-lg hover:bg-slate-700/50 text-slate-300 transition-colors">
            <ClipboardList size={20} />
            <span>Planner</span>
          </Link>
          <Link to="/motivation" className="flex items-center space-x-3 px-3 py-2.5 rounded-lg hover:bg-slate-700/50 text-slate-300 transition-colors">
            <Sparkles size={20} />
            <span>Motivation</span>
          </Link>
          <Link to="/vault" className="flex items-center space-x-3 px-3 py-2.5 rounded-lg hover:bg-slate-700/50 text-slate-300 transition-colors">
            <BookOpen size={20} />
            <span>Error Vault</span>
          </Link>
          <Link to="/strategy" className="flex items-center space-x-3 px-3 py-2.5 rounded-lg hover:bg-amber-500/10 text-amber-400 transition-colors border border-transparent hover:border-amber-500/20">
            <Zap size={20} />
            <span className="font-bold">Strategy Engine</span>
          </Link>
          <Link to="/syllabus" className="flex items-center space-x-3 px-3 py-2.5 rounded-lg hover:bg-emerald-500/10 text-emerald-400 transition-colors border border-transparent hover:border-emerald-500/20">
            <Layers size={20} />
            <span className="font-bold">Syllabus Matrix</span>
          </Link>
          <Link to="/settings" className="flex items-center space-x-3 px-3 py-2.5 rounded-lg hover:bg-slate-700/50 text-slate-300 transition-colors mt-4">
            <Settings size={20} />
            <span>Settings</span>
          </Link>
        </nav>
        <div className="p-4 border-t border-slate-700">
          <button className="flex items-center space-x-3 px-3 py-2.5 w-full rounded-lg hover:bg-red-500/10 text-red-400 transition-colors">
            <LogOut size={20} />
            <span>Sign Out</span>
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <main className="flex-1 flex flex-col overflow-hidden relative">
        {/* Mobile Header */}
        <header className="h-16 md:hidden flex items-center justify-between px-4 bg-[#1e293b] border-b border-slate-700">
          <h1 className="text-lg font-bold text-indigo-400">Mock Tracker</h1>
          <button className="p-2 text-slate-400 hover:text-white">
            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-6 h-6">
              <path strokeLinecap="round" strokeLinejoin="round" d="M3.75 6.75h16.5M3.75 12h16.5m-16.5 5.25h16.5" />
            </svg>
          </button>
        </header>

        <div className="flex-1 overflow-y-auto p-4 md:p-8">
          <div className="max-w-6xl mx-auto">
            <Outlet />
          </div>
        </div>
      </main>
    </div>
  );
}
