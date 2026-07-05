import { BookOpen, Search, FileText, BarChart3, Settings, Globe, Book, RefreshCw } from 'lucide-react';
import { ToolType, Language, BookType } from '../types';

interface SidebarProps {
  currentTool: ToolType;
  onToolSelect: (tool: ToolType) => void;
  language: Language;
  onLanguageChange: (lang: Language) => void;
  bookType: BookType;
  onBookTypeChange: (type: BookType) => void;
  onResetAll: () => void;
}

export function Sidebar({ currentTool, onToolSelect, language, onLanguageChange, bookType, onBookTypeChange, onResetAll }: SidebarProps) {
  const tools = [
    { id: 'keyword_research' as ToolType, label: 'Keyword Research', icon: Search },
    { id: 'listing_optimizer' as ToolType, label: 'Listing Optimizer', icon: FileText },
    { id: 'outline_generator' as ToolType, label: 'Outline Generator', icon: BookOpen },
  ];

  return (
    <div className="w-64 bg-slate-900 text-slate-300 flex flex-col h-screen border-r border-slate-800">
      <div className="p-6 flex items-center space-x-3 text-white">
        <div className="bg-indigo-500 p-2 rounded-lg">
          <BookOpen size={24} className="text-white" />
        </div>
        <span className="text-xl font-bold tracking-tight">KDP Assistant</span>
      </div>

      <div className="flex-1 px-4 py-4 space-y-2">
        <div className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-4 px-2">
          Tools
        </div>
        {tools.map((tool) => (
          <button
            key={tool.id}
            onClick={() => onToolSelect(tool.id)}
            className={`w-full flex items-center space-x-3 px-3 py-2.5 rounded-lg transition-colors ${
              currentTool === tool.id
                ? 'bg-indigo-600/10 text-indigo-400 font-medium'
                : 'hover:bg-slate-800 hover:text-white'
            }`}
          >
            <tool.icon size={18} className={currentTool === tool.id ? 'text-indigo-400' : 'text-slate-400'} />
            <span>{tool.label}</span>
          </button>
        ))}
      </div>
      
      <div className="px-4 pb-6 space-y-4 border-t border-slate-800 pt-6">
        <div className="space-y-3">
          <div className="flex items-center space-x-2 text-sm text-slate-400 px-2">
            <Globe size={16} />
            <span>Language</span>
          </div>
          <div className="flex bg-slate-800 rounded-lg p-1">
            <button
              onClick={() => onLanguageChange('en')}
              className={`flex-1 text-sm py-1.5 rounded-md transition-colors ${language === 'en' ? 'bg-slate-700 text-white shadow-sm' : 'text-slate-400 hover:text-white'}`}
            >
              EN
            </button>
            <button
              onClick={() => onLanguageChange('fr')}
              className={`flex-1 text-sm py-1.5 rounded-md transition-colors ${language === 'fr' ? 'bg-slate-700 text-white shadow-sm' : 'text-slate-400 hover:text-white'}`}
            >
              FR
            </button>
          </div>
        </div>

        <div className="space-y-3">
          <div className="flex items-center space-x-2 text-sm text-slate-400 px-2">
            <Book size={16} />
            <span>Book Type</span>
          </div>
          <div className="flex flex-col space-y-1 bg-slate-800 rounded-lg p-1">
            <button
              onClick={() => onBookTypeChange('non-fiction')}
              className={`text-left px-3 text-sm py-2 rounded-md transition-colors ${bookType === 'non-fiction' ? 'bg-slate-700 text-white shadow-sm' : 'text-slate-400 hover:text-white'}`}
            >
              Non-Fiction
            </button>
            <button
              onClick={() => onBookTypeChange('fiction')}
              className={`text-left px-3 text-sm py-2 rounded-md transition-colors ${bookType === 'fiction' ? 'bg-slate-700 text-white shadow-sm' : 'text-slate-400 hover:text-white'}`}
            >
              Fiction
            </button>
          </div>
        </div>
        
        <button 
          onClick={onResetAll}
          className="w-full flex items-center space-x-3 px-3 py-2.5 rounded-lg text-red-400 hover:bg-red-500/10 hover:text-red-300 transition-colors mt-4"
        >
          <RefreshCw size={18} />
          <span>Reset All Data</span>
        </button>

        <button className="w-full flex items-center space-x-3 px-3 py-2.5 rounded-lg text-slate-400 hover:bg-slate-800 hover:text-white transition-colors">
          <Settings size={18} />
          <span>Settings</span>
        </button>
      </div>
    </div>
  );
}
