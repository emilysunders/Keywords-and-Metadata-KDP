/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState } from 'react';
import { Sidebar } from './components/Sidebar';
import { KeywordResearch } from './components/KeywordResearch';
import { ListingOptimizer } from './components/ListingOptimizer';
import { OutlineGenerator } from './components/OutlineGenerator';
import { ToolType, Language, BookType, KeywordData } from './types';

export default function App() {
  const [currentTool, setCurrentTool] = useState<ToolType>('keyword_research');
  const [language, setLanguage] = useState<Language>('fr');
  const [bookType, setBookType] = useState<BookType>('non-fiction');

  // Lifted state for persistence across tabs
  const [keywordSeed, setKeywordSeed] = useState('');
  const [keywordResults, setKeywordResults] = useState<KeywordData[]>([]);
  const [keywordAnalysis, setKeywordAnalysis] = useState('');

  const [listingTopic, setListingTopic] = useState('');
  const [listingKeywords, setListingKeywords] = useState('');
  const [listingResult, setListingResult] = useState('');

  const [outlineTopic, setOutlineTopic] = useState('');
  const [outlineResult, setOutlineResult] = useState('');

  const handleResetAll = () => {
    setKeywordSeed('');
    setKeywordResults([]);
    setKeywordAnalysis('');
    
    setListingTopic('');
    setListingKeywords('');
    setListingResult('');
    
    setOutlineTopic('');
    setOutlineResult('');
  };

  return (
    <div className="flex h-screen bg-slate-50 font-sans">
      <Sidebar 
        currentTool={currentTool} 
        onToolSelect={setCurrentTool}
        language={language}
        onLanguageChange={setLanguage}
        bookType={bookType}
        onBookTypeChange={setBookType}
        onResetAll={handleResetAll}
      />
      
      <main className="flex-1 overflow-y-auto">
        <div className="p-8 md:p-12">
          {currentTool === 'keyword_research' && (
            <KeywordResearch 
              language={language} 
              bookType={bookType}
              seed={keywordSeed}
              setSeed={setKeywordSeed}
              results={keywordResults}
              setResults={setKeywordResults}
              analysis={keywordAnalysis}
              setAnalysis={setKeywordAnalysis}
            />
          )}
          {currentTool === 'listing_optimizer' && (
            <ListingOptimizer 
              language={language} 
              bookType={bookType}
              topic={listingTopic}
              setTopic={setListingTopic}
              targetKeywords={listingKeywords}
              setTargetKeywords={setListingKeywords}
              result={listingResult}
              setResult={setListingResult}
            />
          )}
          {currentTool === 'outline_generator' && (
            <OutlineGenerator 
              language={language} 
              bookType={bookType}
              topic={outlineTopic}
              setTopic={setOutlineTopic}
              result={outlineResult}
              setResult={setOutlineResult}
            />
          )}
        </div>
      </main>
    </div>
  );
}

