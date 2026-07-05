import { useState } from 'react';
import { PenTool, Loader2, AlertCircle, Sparkles, Tags, Type, AlignLeft, Download } from 'lucide-react';
import { analyzeWithLLM } from '../lib/api';
import { downloadAsDocument } from '../lib/export';
import { METADATA_PROMPT } from '../lib/prompts';
import { Language, BookType } from '../types';
import ReactMarkdown from 'react-markdown';

interface ListingOptimizerProps {
  language: Language;
  bookType: BookType;
  topic: string;
  setTopic: (val: string) => void;
  targetKeywords: string;
  setTargetKeywords: (val: string) => void;
  result: string;
  setResult: (val: string) => void;
}

export function ListingOptimizer({ 
  language, 
  bookType,
  topic,
  setTopic,
  targetKeywords,
  setTargetKeywords,
  result,
  setResult
}: ListingOptimizerProps) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleGenerate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!topic.trim()) return;

    setLoading(true);
    setError('');
    setResult('');

    const targetLang = language === 'fr' ? 'French' : 'English';
    const targetBookType = bookType === 'fiction' ? 'Fiction' : 'Non-Fiction';

    const prompt = `Act as an expert Amazon KDP copywriter and SEO specialist. 
I am publishing a **${targetBookType}** book about: "${topic}".
Target keywords to include: "${targetKeywords || 'none specified'}".

You must respond entirely in **${targetLang}**.

Here are the strict guidelines for the metadata generation you must follow:
${METADATA_PROMPT}

Please generate a highly optimized KDP listing package. Format your response beautifully using markdown, with clear sections:

## 1. Title Ideas (3 options)
## 2. Subtitle Ideas (3 options)
## 3. SEO Book Description (HTML ready & formatted)
## 4. 7 Backend Keywords (Exactly 7 strategic strings)
## 5. Recommended Categories (3-4 KDP categories)
## 6. Plan détaillé du livre (Detailed outline as requested in the metadata prompt)`;

    try {
      const response = await analyzeWithLLM(prompt, "meta/llama-3.1-70b-instruct");
      setResult(response);
    } catch (err: any) {
      setError(err.message || 'An error occurred during generation.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-8">
      <div>
        <h2 className="text-3xl font-bold text-slate-900 tracking-tight">Listing Optimizer</h2>
        <p className="text-slate-500 mt-2 text-lg">Generate optimized titles, descriptions, and backend keywords.</p>
      </div>

      <form onSubmit={handleGenerate} className="bg-white p-6 md:p-8 rounded-2xl shadow-sm border border-slate-200 space-y-6">
        <div className="space-y-4">
          <div>
            <label htmlFor="topic" className="block text-sm font-medium text-slate-700 mb-2">
              What is your book about?
            </label>
            <div className="relative">
              <div className="absolute top-3 left-0 pl-3 pointer-events-none">
                <AlignLeft className="h-5 w-5 text-slate-400" />
              </div>
              <textarea
                id="topic"
                rows={3}
                className="block w-full pl-10 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:bg-white transition-colors"
                placeholder="e.g., A comprehensive guide to starting a ketogenic diet for beginners over 50..."
                value={topic}
                onChange={(e) => setTopic(e.target.value)}
                disabled={loading}
              />
            </div>
          </div>
          
          <div>
            <label htmlFor="keywords" className="block text-sm font-medium text-slate-700 mb-2">
              Target Keywords (optional)
            </label>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <Tags className="h-5 w-5 text-slate-400" />
              </div>
              <input
                type="text"
                id="keywords"
                className="block w-full pl-10 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:bg-white transition-colors"
                placeholder="e.g., keto diet, low carb, weight loss over 50"
                value={targetKeywords}
                onChange={(e) => setTargetKeywords(e.target.value)}
                disabled={loading}
              />
            </div>
          </div>
        </div>

        <div className="pt-2">
          <button
            type="submit"
            disabled={loading || !topic.trim()}
            className="w-full sm:w-auto px-8 py-3.5 bg-indigo-600 hover:bg-indigo-700 text-white font-medium rounded-xl transition-colors disabled:opacity-50 flex items-center justify-center space-x-2"
          >
            {loading ? <Loader2 className="animate-spin h-5 w-5" /> : <PenTool className="h-5 w-5" />}
            <span>{loading ? 'Generating Listing...' : 'Generate Listing Package'}</span>
          </button>
        </div>
      </form>

      {error && (
        <div className="p-4 bg-red-50 text-red-700 rounded-xl flex items-start space-x-3 border border-red-100">
          <AlertCircle className="h-5 w-5 flex-shrink-0 mt-0.5" />
          <p>{error}</p>
        </div>
      )}

      {result && (
        <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6 md:p-8">
          <div className="flex justify-between items-center mb-6 border-b border-slate-100 pb-4">
            <h3 className="font-semibold text-slate-900 flex items-center space-x-2 text-lg">
              <Sparkles className="h-5 w-5 text-indigo-500" />
              <span>Optimized Listing</span>
            </h3>
            <button 
              onClick={() => downloadAsDocument(result, 'Listing_Optimization')}
              className="flex items-center space-x-2 text-sm text-indigo-600 hover:text-indigo-700 bg-indigo-50 hover:bg-indigo-100 px-4 py-2 rounded-lg transition-colors"
            >
              <Download className="h-4 w-4" />
              <span>Export Document</span>
            </button>
          </div>
          <div className="prose prose-slate max-w-none prose-headings:text-slate-900 prose-a:text-indigo-600 prose-h2:border-b prose-h2:border-slate-100 prose-h2:pb-3 prose-h2:mt-8 first:prose-h2:mt-0">
            <div className="markdown-body">
              <ReactMarkdown>{result}</ReactMarkdown>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
