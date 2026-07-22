import React from 'react';
import { Movie, WatchStatus, UserWatchRecord } from '../types';
import { OttBadge } from './OttBadge';
import { Star, Plus, Check, Clock, Eye, Sparkles } from 'lucide-react';

interface MovieCardProps {
  movie: Movie;
  userRecord?: UserWatchRecord;
  onUpdateStatus: (movieId: string, status: WatchStatus) => void;
  onOpenDetails: (movie: Movie) => void;
  onOpenReviewModal?: (movie: Movie) => void;
}

export const MovieCard: React.FC<MovieCardProps> = ({
  movie,
  userRecord,
  onUpdateStatus,
  onOpenDetails,
  onOpenReviewModal,
}) => {
  const currentStatus = userRecord?.status;
  const userRating = userRecord?.rating;

  return (
    <div
      id={`movie-card-${movie.id}`}
      className="group relative flex flex-col justify-between overflow-hidden rounded-xl border border-zinc-800/80 bg-zinc-900/60 p-3 backdrop-blur-md transition-all duration-300 hover:-translate-y-1 hover:border-zinc-700 hover:shadow-2xl hover:shadow-red-950/20"
    >
      {/* Top Banner & Poster Container */}
      <div 
        className="relative aspect-[2/3] w-full overflow-hidden rounded-lg cursor-pointer bg-zinc-950"
        onClick={() => onOpenDetails(movie)}
      >
        <img
          src={movie.posterUrl}
          alt={movie.title}
          loading="lazy"
          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
        />

        {/* Gradient Overlay */}
        <div className="absolute inset-0 bg-gradient-to-t from-zinc-950 via-zinc-950/20 to-transparent opacity-80 group-hover:opacity-60 transition-opacity" />

        {/* Top Badges */}
        <div className="absolute top-2 left-2 right-2 flex items-center justify-between gap-1 z-10">
          {movie.isNewRelease ? (
            <span className="inline-flex items-center gap-1 rounded-full bg-gradient-to-r from-red-600 to-amber-600 px-2.5 py-0.5 text-[10px] font-bold text-white shadow-md">
              <Sparkles className="h-3 w-3" />
              NEW THIS WEEK
            </span>
          ) : (
            <span className="rounded-md bg-zinc-900/80 px-2 py-0.5 text-[10px] font-semibold text-zinc-300 backdrop-blur-sm border border-zinc-700/50">
              {movie.releaseYear}
            </span>
          )}

          <div className="inline-flex items-center gap-1 rounded-md bg-amber-500/20 border border-amber-500/40 px-2 py-0.5 text-[11px] font-bold text-amber-300 backdrop-blur-md">
            <Star className="h-3 w-3 fill-amber-400 text-amber-400" />
            {movie.imdbRating}
          </div>
        </div>

        {/* Bottom Platform Badges Overlay */}
        <div className="absolute bottom-2 left-2 right-2 flex flex-wrap gap-1 z-10">
          {movie.ottPlatforms.map((platform) => (
            <OttBadge key={platform} platform={platform} size="sm" />
          ))}
        </div>
      </div>

      {/* Title & Metadata */}
      <div className="mt-3 flex flex-1 flex-col justify-between">
        <div className="cursor-pointer" onClick={() => onOpenDetails(movie)}>
          <div className="flex items-start justify-between gap-2">
            <h3 className="line-clamp-1 text-base font-bold text-zinc-100 group-hover:text-red-400 transition-colors">
              {movie.title}
            </h3>
            <span className="shrink-0 rounded bg-zinc-800 px-1.5 py-0.5 text-[10px] font-semibold text-zinc-400">
              {movie.language}
            </span>
          </div>

          <p className="mt-1 line-clamp-1 text-xs text-zinc-400">
            <span className="font-medium text-zinc-300">{movie.genres.join(', ')}</span>
          </p>

          <p className="mt-0.5 line-clamp-1 text-[11px] text-zinc-500">
            Dir: {movie.director}
          </p>
        </div>

        {/* User Watch Record Summary if Rated */}
        {currentStatus === 'watched' && userRating && (
          <div className="mt-2 flex items-center justify-between rounded-lg bg-zinc-950/80 px-2.5 py-1 border border-amber-500/30">
            <span className="text-[11px] text-zinc-400 font-medium">Your Rating:</span>
            <div className="flex items-center gap-1 text-xs font-bold text-amber-400">
              {'★'.repeat(userRating)}
              <span className="text-[10px] text-zinc-500">({userRating}/5)</span>
            </div>
          </div>
        )}

        {/* Action Button Bar */}
        <div className="mt-3 grid grid-cols-2 gap-1.5 border-t border-zinc-800/80 pt-2.5">
          {/* Watchlist Toggle */}
          <button
            id={`btn-watchlist-${movie.id}`}
            onClick={() => onUpdateStatus(movie.id, currentStatus === 'want_to_watch' ? 'watched' : 'want_to_watch')}
            className={`flex items-center justify-center gap-1 rounded-lg py-1.5 px-2 text-xs font-medium transition-all ${
              currentStatus === 'want_to_watch'
                ? 'bg-sky-500/20 text-sky-300 border border-sky-500/40 hover:bg-sky-500/30'
                : 'bg-zinc-800/90 text-zinc-200 hover:bg-zinc-700 hover:text-white border border-zinc-700/60'
            }`}
          >
            {currentStatus === 'want_to_watch' ? (
              <>
                <Check className="h-3.5 w-3.5 text-sky-400" />
                <span>In Watchlist</span>
              </>
            ) : (
              <>
                <Plus className="h-3.5 w-3.5" />
                <span>Watchlist</span>
              </>
            )}
          </button>

          {/* Watched / Rate Button */}
          <button
            id={`btn-watched-${movie.id}`}
            onClick={() => {
              if (onOpenReviewModal) {
                onOpenReviewModal(movie);
              } else {
                onUpdateStatus(movie.id, currentStatus === 'watched' ? 'want_to_watch' : 'watched');
              }
            }}
            className={`flex items-center justify-center gap-1 rounded-lg py-1.5 px-2 text-xs font-medium transition-all ${
              currentStatus === 'watched'
                ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 hover:bg-emerald-500/30'
                : 'bg-red-600/20 text-red-300 border border-red-500/40 hover:bg-red-600/30'
            }`}
          >
            {currentStatus === 'watched' ? (
              <>
                <Check className="h-3.5 w-3.5 text-emerald-400" />
                <span>Watched</span>
              </>
            ) : (
              <>
                <Eye className="h-3.5 w-3.5" />
                <span>Mark Watched</span>
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
};
