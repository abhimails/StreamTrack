import React, { useState } from 'react';
import { Movie, WatchStatus, UserWatchRecord } from '../types';
import { OttBadge } from './OttBadge';
import { X, Star, Clock, Calendar, User, Tv, Play, Check, Heart, Edit3 } from 'lucide-react';

interface MovieModalProps {
  movie: Movie | null;
  userRecord?: UserWatchRecord;
  onClose: () => void;
  onSaveRecord: (movieId: string, status: WatchStatus, rating?: number, review?: string) => void;
}

export const MovieModal: React.FC<MovieModalProps> = ({
  movie,
  userRecord,
  onClose,
  onSaveRecord,
}) => {
  if (!movie) return null;

  const [status, setStatus] = useState<WatchStatus>(userRecord?.status || 'want_to_watch');
  const [rating, setRating] = useState<number>(userRecord?.rating || 0);
  const [review, setReview] = useState<string>(userRecord?.review || '');
  const [hoverRating, setHoverRating] = useState<number>(0);

  const handleSave = () => {
    onSaveRecord(movie.id, status, rating > 0 ? rating : undefined, review.trim() ? review.trim() : undefined);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-fade-in">
      <div 
        id="movie-modal-container"
        className="relative w-full max-w-3xl overflow-hidden rounded-2xl border border-zinc-800 bg-zinc-950 text-zinc-100 shadow-2xl max-h-[90vh] flex flex-col"
      >
        {/* Close Button */}
        <button
          id="btn-close-modal"
          onClick={onClose}
          className="absolute top-3 right-3 z-20 rounded-full bg-zinc-900/80 p-2 text-zinc-400 hover:text-white hover:bg-zinc-800 transition-colors border border-zinc-700/50"
        >
          <X className="h-5 w-5" />
        </button>

        {/* Hero Backdrop */}
        <div className="relative h-48 sm:h-64 w-full overflow-hidden bg-zinc-900 shrink-0">
          <img
            src={movie.backdropUrl || movie.posterUrl}
            alt={movie.title}
            className="h-full w-full object-cover opacity-60"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-zinc-950 via-zinc-950/40 to-transparent" />

          {/* Quick Hero Metadata */}
          <div className="absolute bottom-4 left-4 right-4 flex items-end justify-between">
            <div>
              <div className="flex flex-wrap items-center gap-2 mb-1">
                <span className="rounded bg-red-600 px-2 py-0.5 text-xs font-bold text-white">
                  {movie.language}
                </span>
                <span className="text-xs text-zinc-300 font-medium">
                  {movie.releaseYear} • {movie.durationMinutes} mins
                </span>
              </div>
              <h2 className="text-2xl sm:text-3xl font-black text-white drop-shadow-md">
                {movie.title}
              </h2>
              {movie.originalTitle && (
                <p className="text-sm text-zinc-400 font-sans">{movie.originalTitle}</p>
              )}
            </div>

            <div className="shrink-0 flex items-center gap-1.5 rounded-lg bg-amber-500/20 border border-amber-500/40 px-3 py-1.5 backdrop-blur-md">
              <Star className="h-5 w-5 fill-amber-400 text-amber-400" />
              <span className="text-lg font-bold text-amber-300">{movie.imdbRating}</span>
              <span className="text-xs text-zinc-400">/10 IMDb</span>
            </div>
          </div>
        </div>

        {/* Scrollable Content Body */}
        <div className="p-6 overflow-y-auto space-y-6">
          {/* OTT Streaming Platforms */}
          <div>
            <h4 className="text-xs font-bold uppercase tracking-wider text-zinc-400 mb-2 flex items-center gap-1.5">
              <Tv className="h-4 w-4 text-red-500" />
              Available On OTT
            </h4>
            <div className="flex flex-wrap gap-2">
              {movie.ottPlatforms.map(p => (
                <OttBadge key={p} platform={p} size="lg" />
              ))}
            </div>
          </div>

          {/* Director & Cast */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 rounded-xl bg-zinc-900/50 p-4 border border-zinc-800/80">
            <div>
              <span className="text-xs font-semibold text-zinc-500 uppercase">Director</span>
              <p className="text-sm font-semibold text-zinc-200 mt-0.5">{movie.director}</p>
            </div>
            <div>
              <span className="text-xs font-semibold text-zinc-500 uppercase">Cast</span>
              <p className="text-sm font-medium text-zinc-300 mt-0.5">{movie.cast.join(', ')}</p>
            </div>
          </div>

          {/* Synopsis */}
          <div>
            <h4 className="text-xs font-bold uppercase tracking-wider text-zinc-400 mb-1">
              Synopsis
            </h4>
            <p className="text-sm leading-relaxed text-zinc-300">{movie.synopsis}</p>
          </div>

          {/* User Tracking & Review Section */}
          <div className="rounded-xl border border-red-900/30 bg-red-950/10 p-5 space-y-4">
            <h4 className="text-sm font-bold text-zinc-100 flex items-center gap-2">
              <Edit3 className="h-4 w-4 text-red-400" />
              Your StreamTrack Diary Entry
            </h4>

            {/* Status Selector */}
            <div className="grid grid-cols-3 gap-2">
              <button
                type="button"
                onClick={() => setStatus('want_to_watch')}
                className={`py-2 px-3 rounded-lg text-xs font-semibold transition-all border ${
                  status === 'want_to_watch'
                    ? 'bg-sky-600 text-white border-sky-400 shadow-md shadow-sky-950/40'
                    : 'bg-zinc-900 text-zinc-400 border-zinc-800 hover:text-white'
                }`}
              >
                Want to Watch
              </button>

              <button
                type="button"
                onClick={() => setStatus('currently_watching')}
                className={`py-2 px-3 rounded-lg text-xs font-semibold transition-all border ${
                  status === 'currently_watching'
                    ? 'bg-amber-600 text-white border-amber-400 shadow-md shadow-amber-950/40'
                    : 'bg-zinc-900 text-zinc-400 border-zinc-800 hover:text-white'
                }`}
              >
                Watching
              </button>

              <button
                type="button"
                onClick={() => setStatus('watched')}
                className={`py-2 px-3 rounded-lg text-xs font-semibold transition-all border ${
                  status === 'watched'
                    ? 'bg-emerald-600 text-white border-emerald-400 shadow-md shadow-emerald-950/40'
                    : 'bg-zinc-900 text-zinc-400 border-zinc-800 hover:text-white'
                }`}
              >
                Watched
              </button>
            </div>

            {/* Star Rating Input */}
            <div>
              <label className="block text-xs font-medium text-zinc-400 mb-1.5">
                Your Star Rating (1 to 5 Stars):
              </label>
              <div className="flex items-center gap-2">
                {[1, 2, 3, 4, 5].map((star) => (
                  <button
                    key={star}
                    type="button"
                    onClick={() => setRating(star)}
                    onMouseEnter={() => setHoverRating(star)}
                    onMouseLeave={() => setHoverRating(0)}
                    className="p-1 text-2xl transition-transform hover:scale-125 focus:outline-none"
                  >
                    <Star
                      className={`h-7 w-7 ${
                        (hoverRating || rating) >= star
                          ? 'fill-amber-400 text-amber-400'
                          : 'text-zinc-700'
                      }`}
                    />
                  </button>
                ))}
                {rating > 0 && (
                  <span className="ml-2 text-sm font-bold text-amber-400">
                    {rating} / 5 Stars
                  </span>
                )}
              </div>
            </div>

            {/* Text Review */}
            <div>
              <label className="block text-xs font-medium text-zinc-400 mb-1.5">
                Personal Review & Notes:
              </label>
              <textarea
                value={review}
                onChange={(e) => setReview(e.target.value)}
                rows={3}
                placeholder="What did you think of the direction, performances, or climax? Log your review notes..."
                className="w-full rounded-lg border border-zinc-800 bg-zinc-900 p-3 text-sm text-zinc-100 placeholder-zinc-500 focus:border-red-500 focus:outline-none"
              />
            </div>
          </div>
        </div>

        {/* Modal Footer Actions */}
        <div className="p-4 bg-zinc-900/90 border-t border-zinc-800 flex items-center justify-end gap-3 shrink-0">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-lg text-xs font-semibold text-zinc-400 hover:text-white hover:bg-zinc-800 transition-colors"
          >
            Cancel
          </button>
          <button
            id="btn-save-modal"
            type="button"
            onClick={handleSave}
            className="px-5 py-2 rounded-lg text-xs font-bold bg-gradient-to-r from-red-600 to-amber-600 text-white shadow-lg hover:from-red-500 hover:to-amber-500 transition-all"
          >
            Save to StreamTrack Diary
          </button>
        </div>
      </div>
    </div>
  );
};
