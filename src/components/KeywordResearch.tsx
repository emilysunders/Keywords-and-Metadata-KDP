import { useState } from 'react';
import { Search, Loader2, TrendingUp, AlertCircle, Sparkles, Download } from 'lucide-react';
import { analyzeWithLLM } from '../lib/api';
import { downloadAsDocument } from '../lib/export';
import { KeywordData, Language, BookType } from '../types';
import ReactMarkdown from 'react-markdown';

interface KeywordResearchProps {
  language: Language;
  bookType: BookType;
  seed: string;
  setSeed: (val: string) => void;
  results: KeywordData[];
  setResults: (val: KeywordData[]) => void;
  analysis: string;
  setAnalysis: (val: string) => void;
}

export function KeywordResearch({ 
  language, 
  bookType, 
  seed, 
  setSeed, 
  results, 
  setResults, 
  analysis, 
  setAnalysis 
}: KeywordResearchProps) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!seed.trim()) return;

    setLoading(true);
    setError('');
    setResults([]);
    setAnalysis('');

    const targetLang = language === 'fr' ? 'French' : 'English';
    const targetBookType = bookType === 'fiction' ? 'Fiction' : 'Non-Fiction';

    const prompt = `Act as an expert Amazon KDP SEO specialist. I am researching the niche: "${seed}".
Please provide a comprehensive keyword analysis specifically tailored for a **${targetBookType}** book.
You must respond entirely in **${targetLang}**.

Your response MUST be in two parts:
1. A JSON array of 4-6 keyword opportunities related to this niche. Provide realistic estimates for Amazon results, difficulty (High, Medium, Low), and opportunity level (Excellent, Good, Average, Poor).
   Format the JSON exactly like this, nothing else before or after the JSON block, put it in a \`\`\`json block:
   \`\`\`json
   [
     {"keyword": "example 1", "results": 12000, "difficulty": "High", "opportunity": "Average"},
     {"keyword": "example 2", "results": 800, "difficulty": "Low", "opportunity": "Excellent"}
   ]
   \`\`\`

2. After the JSON block, provide a detailed markdown analysis explaining why certain keywords are better opportunities, what the overall market looks like for this ${targetBookType} niche, and how a new author should position their book.`;

    try {
      // We will try the user's provided model, or fallback
      const model = "meta/llama-3.1-70b-instruct"; 
      const response = await analyzeWithLLM(prompt, model);
      
      // Extract JSON and markdown
      const jsonMatch = response.match(/```json\n([\s\S]*?)\n```/);
      let parsedResults: KeywordData[] = [];
      let parsedAnalysis = response;
      
      if (jsonMatch && jsonMatch[1]) {
        try {
          parsedResults = JSON.parse(jsonMatch[1]);
          parsedAnalysis = response.replace(/```json\n[\s\S]*?\n```/, '').trim();
        } catch (e) {
          console.error("Failed to parse JSON from LLM", e);
        }
      }

      setResults(parsedResults);
      setAnalysis(parsedAnalysis);
    } catch (err: any) {
      setError(err.message || 'An error occurred during analysis.');
    } finally {
      setLoading(false);
    }
  };

  const handleExport = () => {
    let content = `Keyword Opportunities\n`;
    content += `======================\n\n`;
    results.forEach(item => {
      content += `- ${item.keyword} | Results: ${item.results} | Difficulty: ${item.difficulty} | Opportunity: ${item.opportunity}\n`;
    });
    content += `\n\nAI Strategic Analysis\n`;
    content += `======================\n\n`;
    content += analysis;
    
    downloadAsDocument(content, `Keyword_Research_${seed.replace(/\\s+/g, '_')}`);
  };

  return (
    <div className="max-w-5xl mx-auto space-y-8">
      <div>
        <h2 className="text-3xl font-bold text-slate-900 tracking-tight">Keyword & Niche Research</h2>
        <p className="text-slate-500 mt-2 text-lg">Analyze Amazon KDP keywords, estimate competition, and uncover profitable niches.</p>
      </div>

      <form onSubmit={handleSearch} className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200">
        <div className="flex flex-col sm:flex-row gap-4">
          <div className="flex-1 relative">
            <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
              <Search className="h-5 w-5 text-slate-400" />
            </div>
            <input
              type="text"
              className="block w-full pl-11 pr-4 py-4 bg-slate-50 border border-slate-200 rounded-xl text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:bg-white transition-colors"
              placeholder="Enter a seed keyword (e.g., 'dragon fantasy', 'keto diet')"
              value={seed}
              onChange={(e) => setSeed(e.target.value)}
              disabled={loading}
            />
          </div>
          <button
            type="submit"
            disabled={loading || !seed.trim()}
            className="px-8 py-4 bg-indigo-600 hover:bg-indigo-700 text-white font-medium rounded-xl transition-colors disabled:opacity-50 flex items-center justify-center min-w-[160px]"
          >
            {loading ? <Loader2 className="animate-spin h-5 w-5" /> : 'Analyze Niche'}
          </button>
        </div>
      </form>

      {error && (
        <div className="p-4 bg-red-50 text-red-700 rounded-xl flex items-start space-x-3 border border-red-100">
          <AlertCircle className="h-5 w-5 flex-shrink-0 mt-0.5" />
          <p>{error}</p>
        </div>
      )}

      {results.length > 0 && (
        <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
          <div className="px-6 py-5 border-b border-slate-100 bg-slate-50/50">
            <h3 className="font-semibold text-slate-900 flex items-center space-x-2">
              <TrendingUp className="h-5 w-5 text-indigo-500" />
              <span>Keyword Opportunities</span>
            </h3>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-white border-b border-slate-200 text-xs uppercase tracking-wider text-slate-500">
                  <th className="px-6 py-4 font-medium">Keyword</th>
                  <th className="px-6 py-4 font-medium text-right">Est. Results</th>
                  <th className="px-6 py-4 font-medium text-center">Difficulty</th>
                  <th className="px-6 py-4 font-medium">Opportunity</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {results.map((item, idx) => (
                  <tr key={idx} className="hover:bg-slate-50 transition-colors">
                    <td className="px-6 py-4 font-medium text-slate-900">{item.keyword}</td>
                    <td className="px-6 py-4 text-right text-slate-600">{item.results.toLocaleString()}</td>
                    <td className="px-6 py-4 text-center">
                      <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium
                        ${item.difficulty.toLowerCase() === 'high' ? 'bg-red-100 text-red-700' : 
                          item.difficulty.toLowerCase() === 'low' ? 'bg-emerald-100 text-emerald-700' : 
                          'bg-amber-100 text-amber-700'}`}>
                        {item.difficulty}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <span className={`inline-flex items-center space-x-1
                        ${['excellent', 'very good'].includes(item.opportunity.toLowerCase()) ? 'text-emerald-600 font-medium' : 
                          ['poor', 'bad'].includes(item.opportunity.toLowerCase()) ? 'text-red-500' : 
                          'text-slate-600'}`}>
                        {['excellent', 'very good'].includes(item.opportunity.toLowerCase()) && <Sparkles className="h-3 w-3" />}
                        <span>{item.opportunity}</span>
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {analysis && (
        <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6 md:p-8">
          <div className="flex justify-between items-center mb-6 border-b border-slate-100 pb-4">
            <h3 className="font-semibold text-slate-900 flex items-center space-x-2 text-lg">
              <Sparkles className="h-5 w-5 text-indigo-500" />
              <span>AI Strategic Analysis</span>
            </h3>
            <button 
              onClick={handleExport}
              className="flex items-center space-x-2 text-sm text-indigo-600 hover:text-indigo-700 bg-indigo-50 hover:bg-indigo-100 px-4 py-2 rounded-lg transition-colors"
            >
              <Download className="h-4 w-4" />
              <span>Export Document</span>
            </button>
          </div>
          <div className="prose prose-slate max-w-none prose-headings:text-slate-900 prose-a:text-indigo-600">
            <div className="markdown-body">
              <ReactMarkdown>{analysis}</ReactMarkdown>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
