import React, { useState } from 'react';
import { Sparkles, Search, Loader2, ArrowRight, Film, HelpCircle } from 'lucide-react';

interface AiSearchSectionProps {
  onSearchResults: (summary: string, movieIds: string[]) => void;
  onClearAiSearch: () => void;
  isAiFiltered: boolean;
  aiSummary: string;
}

const EXAMPLE_PROMPTS = [
  "Show me Malayalam thriller movies on Prime Video",
  "Lighthearted Hindi family comedy for weekend",
  "Top rated Tamil crime mystery movies on Netflix",
  "Futuristic sci-fi or mythology action movies",
  "Bengali musical drama or emotional stories"
];

export const AiSearchSection: React.FC<AiSearchSectionProps> = ({
  onSearchResults,
  onClearAiSearch,
  isAiFiltered,
  aiSummary,
}) => {
  const [prompt, setPrompt] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleAiSearch = async (queryText?: string) => {
    const textToSearch = queryText || prompt;
    if (!textToSearch.trim()) return;

    setIsLoading(true);
    setError(null);

    try {
      const res = await fetch('/api/ai/search', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userQuery: textToSearch }),
      });

      if (!res.ok) {
        throw new Error('Failed to query Gemini AI Curator');
      }

      const data = await res.json();
      onSearchResults(data.summary || `Results for "${textToSearch}"`, data.matchedMovieIds || []);
    } catch (err: any) {
      console.error(err);
      setError('Could not connect to AI Curator. Please check API key in Settings > Secrets.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div id="ai-search-container" className="rounded-2xl border border-red-900/40 bg-gradient-to-br from-zinc-950 via-zinc-900 to-red-950/20 p-5 shadow-2xl backdrop-blur-xl">
      <div className="flex items-center gap-2 mb-3">
        <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-r from-red-600 to-amber-500 text-white shadow-md">
          <Sparkles className="h-4 w-4 animate-pulse" />
        </div>
        <div>
          <h2 className="text-base font-bold text-white flex items-center gap-2">
            Gemini AI Curator Search
            <span className="rounded bg-amber-500/20 border border-amber-500/40 px-2 py-0.5 text-[10px] font-extrabold text-amber-300">
              Natural Language
            </span>
          </h2>
          <p className="text-xs text-zinc-400">
            Ask in plain English or Hindi (e.g., "Malayalam thrillers on Prime Video")
          </p>
        </div>
      </div>

      {/* Input Box */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          handleAiSearch();
        }}
        className="relative flex items-center gap-2"
      >
        <div className="relative flex-1">
          <Search className="absolute left-3.5 top-3 h-4 w-4 text-zinc-400" />
          <input
            id="ai-search-input"
            type="text"
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            placeholder="e.g. Find me a dark Malayalam survival thriller or family comedy on Hotstar..."
            className="w-full rounded-xl border border-zinc-700/80 bg-zinc-900/90 py-2.5 pl-10 pr-4 text-sm text-zinc-100 placeholder-zinc-500 focus:border-red-500 focus:outline-none focus:ring-1 focus:ring-red-500"
          />
        </div>

        <button
          id="btn-ai-search-submit"
          type="submit"
          disabled={isLoading || !prompt.trim()}
          className="flex items-center gap-2 rounded-xl bg-gradient-to-r from-red-600 to-amber-600 px-5 py-2.5 text-xs font-bold text-white shadow-lg transition-all hover:from-red-500 hover:to-amber-500 disabled:opacity-50 shrink-0"
        >
          {isLoading ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" />
              <span>Analyzing...</span>
            </>
          ) : (
            <>
              <span>Ask AI</span>
              <ArrowRight className="h-4 w-4" />
            </>
          )}
        </button>
      </form>

      {/* Example Prompt Chips */}
      <div className="mt-3 flex flex-wrap items-center gap-1.5">
        <span className="text-[11px] font-medium text-zinc-500 flex items-center gap-1">
          <HelpCircle className="h-3 w-3" /> Try asking:
        </span>
        {EXAMPLE_PROMPTS.map((eg, i) => (
          <button
            key={i}
            type="button"
            onClick={() => {
              setPrompt(eg);
              handleAiSearch(eg);
            }}
            className="rounded-full border border-zinc-800 bg-zinc-900/80 px-3 py-1 text-[11px] font-medium text-zinc-300 hover:border-amber-500/50 hover:bg-zinc-800 hover:text-amber-300 transition-all"
          >
            "{eg}"
          </button>
        ))}
      </div>

      {/* AI Active Summary Banner */}
      {isAiFiltered && (
        <div className="mt-4 flex items-center justify-between rounded-xl border border-amber-500/30 bg-amber-950/20 p-3 text-xs text-amber-200">
          <div className="flex items-center gap-2">
            <Sparkles className="h-4 w-4 text-amber-400 shrink-0" />
            <span>{aiSummary}</span>
          </div>
          <button
            onClick={onClearAiSearch}
            className="shrink-0 rounded-md bg-zinc-900 px-2.5 py-1 text-[11px] font-semibold text-zinc-300 hover:text-white border border-zinc-700"
          >
            Clear AI Filter
          </button>
        </div>
      )}

      {error && (
        <p className="mt-2 text-xs text-red-400">{error}</p>
      )}
    </div>
  );
};
