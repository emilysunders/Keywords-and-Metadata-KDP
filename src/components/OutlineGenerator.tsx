import { useState } from 'react';
import { List, Loader2, AlertCircle, Book, Download, Sparkles } from 'lucide-react';
import { analyzeWithLLM } from '../lib/api';
import { downloadAsDocument } from '../lib/export';
import { FICTION_PROMPT, NON_FICTION_PROMPT } from '../lib/prompts';
import { Language, BookType } from '../types';
import ReactMarkdown from 'react-markdown';

interface OutlineGeneratorProps {
  language: Language;
  bookType: BookType;
  topic: string;
  setTopic: (val: string) => void;
  result: string;
  setResult: (val: string) => void;
}

export function OutlineGenerator({ 
  language, 
  bookType,
  topic,
  setTopic,
  result,
  setResult 
}: OutlineGeneratorProps) {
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
    const activePrompt = bookType === 'fiction' ? FICTION_PROMPT : NON_FICTION_PROMPT;

    const fictionFormat = `For Fiction, you MUST structure the outline EXACTLY according to this format (with about 4 Acts and 40 chapters total, plus Prologue and Epilogue, and additional contents).
    Under each chapter, include 3-4 bullet points of what should be covered.
    
    Table des Matières
    Prologue — [Titre]
    ACTE I — [Titre]
    1. [Titre du Chapitre]
    2. [Titre du Chapitre]
    ...
    ACTE II — [Titre]
    ...
    40. Épilogue
    Contenus supplémentaires
    - Scène Bonus : [Titre]
    - Extrait exclusif du Tome II : [Titre]
    - Glossaire du Monde de [Monde]
    - Note de l'Autrice
    - Guide de Lecture
    - Playlist Thématique du Roman`;

    const nonFictionFormat = `Format your response in markdown:
    1. Provide a suggested word count and target audience.
    2. Provide a detailed chapter-by-chapter outline (ensuring logical progression and emotional/structural arcs). You MUST include between 10 to 15 chapters.
    3. For each chapter, include 3-4 bullet points of what should be covered.
    4. Conclude with a brief note on how to differentiate this book from competitors.`;

    const prompt = `Act as an expert developmental editor and ghostwriter for Amazon KDP.
I want to write a **${targetBookType}** book about: "${topic}".

You must respond entirely in **${targetLang}**.

Here are your core instructions and philosophy:
${activePrompt}

Please generate a comprehensive, highly-structured book outline designed to sell well and provide immense value to the reader, strictly following the philosophy above.

${bookType === 'fiction' ? fictionFormat : nonFictionFormat}`;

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
        <h2 className="text-3xl font-bold text-slate-900 tracking-tight">Outline Generator</h2>
        <p className="text-slate-500 mt-2 text-lg">Create a structured, highly-marketable book outline in seconds.</p>
      </div>

      <form onSubmit={handleGenerate} className="bg-white p-6 md:p-8 rounded-2xl shadow-sm border border-slate-200">
        <div className="space-y-6">
          <div>
            <label htmlFor="topic" className="block text-sm font-medium text-slate-700 mb-2">
              Book Topic or Premise
            </label>
            <div className="relative">
              <div className="absolute top-3 left-0 pl-3 pointer-events-none">
                <Book className="h-5 w-5 text-slate-400" />
              </div>
              <textarea
                id="topic"
                rows={3}
                className="block w-full pl-10 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:bg-white transition-colors"
                placeholder="Describe your book idea in detail..."
                value={topic}
                onChange={(e) => setTopic(e.target.value)}
                disabled={loading}
              />
            </div>
          </div>

          <div className="pt-2">
            <button
              type="submit"
              disabled={loading || !topic.trim()}
              className="w-full sm:w-auto px-8 py-3.5 bg-indigo-600 hover:bg-indigo-700 text-white font-medium rounded-xl transition-colors disabled:opacity-50 flex items-center justify-center space-x-2"
            >
              {loading ? <Loader2 className="animate-spin h-5 w-5" /> : <List className="h-5 w-5" />}
              <span>{loading ? 'Structuring Outline...' : 'Generate Outline'}</span>
            </button>
          </div>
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
              <span>Book Outline</span>
            </h3>
            <button 
              onClick={() => downloadAsDocument(result, 'Book_Outline')}
              className="flex items-center space-x-2 text-sm text-indigo-600 hover:text-indigo-700 bg-indigo-50 hover:bg-indigo-100 px-4 py-2 rounded-lg transition-colors"
            >
              <Download className="h-4 w-4" />
              <span>Export Document</span>
            </button>
          </div>
          <div className="prose prose-slate max-w-none prose-headings:text-slate-900 prose-a:text-indigo-600">
            <div className="markdown-body">
              <ReactMarkdown>{result}</ReactMarkdown>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
