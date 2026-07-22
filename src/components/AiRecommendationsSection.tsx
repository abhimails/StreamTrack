import React, { useState } from 'react';
import { UserWatchRecord, Movie } from '../types';
import { Sparkles, Loader2, ThumbsUp, Play, Star, ChevronRight } from 'lucide-react';
import { OttBadge } from './OttBadge';

interface AiRecommendationsSectionProps {
  userRecords: Record<string, UserWatchRecord>;
  movies: Movie[];
  onOpenDetails: (movie: Movie) => void;
}

interface AiRecItem {
  movieId?: string;
  title: string;
  ottPlatform: any;
  language: string;
  genre: string;
  matchScore: number;
  reasoning: string;
  whyYouWillLoveIt: string;
}

export const AiRecommendationsSection: React.FC<AiRecommendationsSectionProps> = ({
  userRecords,
  movies,
  onOpenDetails,
}) => {
  const [recommendations, setRecommendations] = useState<AiRecItem[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [hasGenerated, setHasGenerated] = useState(false);

  const handleGeneratePicks = async () => {
    setIsLoading(true);
    try {
      const recordsList = Object.values(userRecords);
      const res = await fetch('/api/ai/recommend', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userDiaryRecords: recordsList }),
      });

      if (!res.ok) throw new Error('Failed to generate AI recommendations');
      const data = await res.json();
      setRecommendations(data.recommendations || []);
      setHasGenerated(true);
    } catch (err) {
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div id="ai-recommendations-container" className="rounded-2xl border border-amber-900/40 bg-zinc-950 p-6 shadow-xl">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-zinc-800">
        <div>
          <div className="flex items-center gap-2">
            <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-amber-500/20 text-amber-400">
              <Sparkles className="h-4 w-4" />
            </span>
            <h2 className="text-lg font-bold text-white">Your AI Personal Film Curator</h2>
          </div>
          <p className="mt-1 text-xs text-zinc-400">
            Generates personalized OTT picks analyzed from your watched films, star ratings, and diary notes.
          </p>
        </div>

        <button
          id="btn-generate-ai-picks"
          onClick={handleGeneratePicks}
          disabled={isLoading}
          className="flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-amber-500 via-red-600 to-pink-600 px-5 py-2.5 text-xs font-bold text-white shadow-lg hover:brightness-110 transition-all disabled:opacity-50 shrink-0"
        >
          {isLoading ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" />
              <span>Analyzing Your Taste...</span>
            </>
          ) : (
            <>
              <Sparkles className="h-4 w-4" />
              <span>{hasGenerated ? 'Refresh AI Daily Picks' : 'Generate My AI Picks'}</span>
            </>
          )}
        </button>
      </div>

      {/* Recommendations Display Grid */}
      {recommendations.length > 0 ? (
        <div className="mt-6 grid grid-cols-1 md:grid-cols-3 gap-4">
          {recommendations.map((rec, idx) => {
            const catalogMovie = movies.find(m => m.id === rec.movieId || m.title.toLowerCase() === rec.title.toLowerCase());

            return (
              <div
                key={idx}
                className="group relative flex flex-col justify-between rounded-xl border border-amber-500/30 bg-zinc-900/80 p-4 transition-all hover:border-amber-500/60 hover:shadow-xl"
              >
                <div>
                  <div className="flex items-center justify-between gap-2 mb-2">
                    <span className="inline-flex items-center gap-1 rounded-full bg-amber-500/20 border border-amber-500/40 px-2.5 py-0.5 text-xs font-bold text-amber-300">
                      <ThumbsUp className="h-3 w-3" />
                      {rec.matchScore}% Match
                    </span>
                    <OttBadge platform={rec.ottPlatform || 'Netflix'} size="sm" />
                  </div>

                  <h3 className="text-base font-bold text-white group-hover:text-amber-300 transition-colors">
                    {rec.title}
                  </h3>

                  <p className="mt-1 text-xs text-zinc-400 font-medium">
                    {rec.language} • {rec.genre}
                  </p>

                  <div className="mt-3 rounded-lg bg-zinc-950/80 p-3 border border-zinc-800 space-y-1.5">
                    <p className="text-[11px] text-zinc-300 leading-relaxed">
                      <strong className="text-amber-400">Why recommended:</strong> {rec.reasoning}
                    </p>
                    <p className="text-[11px] text-zinc-400 italic">
                      "{rec.whyYouWillLoveIt}"
                    </p>
                  </div>
                </div>

                {catalogMovie && (
                  <button
                    onClick={() => onOpenDetails(catalogMovie)}
                    className="mt-4 flex items-center justify-center gap-1.5 w-full rounded-lg bg-zinc-800 py-2 text-xs font-semibold text-zinc-200 hover:bg-zinc-700 hover:text-white transition-colors"
                  >
                    <span>View Movie & Log Review</span>
                    <ChevronRight className="h-3.5 w-3.5" />
                  </button>
                )}
              </div>
            );
          })}
        </div>
      ) : !isLoading && (
        <div className="mt-6 text-center py-8 rounded-xl border border-dashed border-zinc-800 bg-zinc-900/30">
          <Sparkles className="h-8 w-8 text-amber-500/40 mx-auto mb-2" />
          <h4 className="text-sm font-semibold text-zinc-300">Ready for AI Recommendation Engine</h4>
          <p className="text-xs text-zinc-500 max-w-md mx-auto mt-1">
            Click "Generate My AI Picks" to get AI recommendations based on your personal watch history and ratings.
          </p>
        </div>
      )}
    </div>
  );
};
