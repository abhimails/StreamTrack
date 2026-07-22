import React, { useState } from 'react';
import { UserWatchRecord, Movie, WatchStatus } from '../types';
import { MovieCard } from './MovieCard';
import { BookmarkCheck, Star, Film, Clock, BarChart2, Edit3, Trash2 } from 'lucide-react';

interface UserDiaryViewProps {
  userRecords: Record<string, UserWatchRecord>;
  movies: Movie[];
  onUpdateStatus: (movieId: string, status: WatchStatus) => void;
  onOpenDetails: (movie: Movie) => void;
  onRemoveRecord: (movieId: string) => void;
}

export const UserDiaryView: React.FC<UserDiaryViewProps> = ({
  userRecords,
  movies,
  onUpdateStatus,
  onOpenDetails,
  onRemoveRecord,
}) => {
  const [filterStatus, setFilterStatus] = useState<WatchStatus | 'all'>('all');

  const trackedList = Object.values(userRecords);

  const filteredRecords = trackedList.filter(rec => {
    if (filterStatus === 'all') return true;
    return rec.status === filterStatus;
  });

  // Calculate statistics
  const watchedRecords = trackedList.filter(r => r.status === 'watched');
  const wantToWatchRecords = trackedList.filter(r => r.status === 'want_to_watch');
  const currentlyWatchingRecords = trackedList.filter(r => r.status === 'currently_watching');

  const totalMinutesWatched = watchedRecords.reduce((acc, rec) => {
    const m = movies.find(movie => movie.id === rec.movieId);
    return acc + (m?.durationMinutes || 120);
  }, 0);

  const ratedRecords = watchedRecords.filter(r => typeof r.rating === 'number' && r.rating > 0);
  const avgRating = ratedRecords.length > 0
    ? (ratedRecords.reduce((acc, r) => acc + (r.rating || 0), 0) / ratedRecords.length).toFixed(1)
    : '0.0';

  return (
    <div id="user-diary-container" className="space-y-6">
      
      {/* Diary Header Stats Overview */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="rounded-2xl border border-zinc-800 bg-zinc-900/80 p-4 backdrop-blur-md">
          <div className="flex items-center gap-2 text-zinc-400 text-xs font-semibold">
            <Film className="h-4 w-4 text-red-500" />
            <span>Total Tracked</span>
          </div>
          <p className="mt-2 text-2xl font-black text-white">{trackedList.length}</p>
          <p className="text-[10px] text-zinc-500 mt-0.5">Films & Shows logged</p>
        </div>

        <div className="rounded-2xl border border-zinc-800 bg-zinc-900/80 p-4 backdrop-blur-md">
          <div className="flex items-center gap-2 text-zinc-400 text-xs font-semibold">
            <BookmarkCheck className="h-4 w-4 text-emerald-500" />
            <span>Films Watched</span>
          </div>
          <p className="mt-2 text-2xl font-black text-white">{watchedRecords.length}</p>
          <p className="text-[10px] text-zinc-500 mt-0.5">Completed titles</p>
        </div>

        <div className="rounded-2xl border border-zinc-800 bg-zinc-900/80 p-4 backdrop-blur-md">
          <div className="flex items-center gap-2 text-zinc-400 text-xs font-semibold">
            <Clock className="h-4 w-4 text-sky-500" />
            <span>Time Streamed</span>
          </div>
          <p className="mt-2 text-2xl font-black text-white">
            {Math.floor(totalMinutesWatched / 60)}h {totalMinutesWatched % 60}m
          </p>
          <p className="text-[10px] text-zinc-500 mt-0.5">Watch time logged</p>
        </div>

        <div className="rounded-2xl border border-zinc-800 bg-zinc-900/80 p-4 backdrop-blur-md">
          <div className="flex items-center gap-2 text-zinc-400 text-xs font-semibold">
            <Star className="h-4 w-4 text-amber-400" />
            <span>Avg Rating Given</span>
          </div>
          <p className="mt-2 text-2xl font-black text-amber-400">{avgRating} <span className="text-sm font-normal text-zinc-500">/ 5</span></p>
          <p className="text-[10px] text-zinc-500 mt-0.5">Across {ratedRecords.length} reviews</p>
        </div>
      </div>

      {/* Filter Tabs */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-zinc-800 pb-3">
        <div className="flex items-center gap-2">
          <button
            onClick={() => setFilterStatus('all')}
            className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-all ${
              filterStatus === 'all'
                ? 'bg-zinc-800 text-white border border-zinc-700'
                : 'text-zinc-400 hover:text-white'
            }`}
          >
            All Tracked ({trackedList.length})
          </button>

          <button
            onClick={() => setFilterStatus('watched')}
            className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-all ${
              filterStatus === 'watched'
                ? 'bg-emerald-600/30 text-emerald-300 border border-emerald-500/40'
                : 'text-zinc-400 hover:text-white'
            }`}
          >
            Watched ({watchedRecords.length})
          </button>

          <button
            onClick={() => setFilterStatus('want_to_watch')}
            className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-all ${
              filterStatus === 'want_to_watch'
                ? 'bg-sky-600/30 text-sky-300 border border-sky-500/40'
                : 'text-zinc-400 hover:text-white'
            }`}
          >
            Want to Watch ({wantToWatchRecords.length})
          </button>

          <button
            onClick={() => setFilterStatus('currently_watching')}
            className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-all ${
              filterStatus === 'currently_watching'
                ? 'bg-amber-600/30 text-amber-300 border border-amber-500/40'
                : 'text-zinc-400 hover:text-white'
            }`}
          >
            Watching ({currentlyWatchingRecords.length})
          </button>
        </div>
      </div>

      {/* Tracked Entries List */}
      {filteredRecords.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filteredRecords.map(rec => {
            const movie = movies.find(m => m.id === rec.movieId);
            if (!movie) return null;

            return (
              <div
                key={rec.movieId}
                className="flex gap-4 rounded-xl border border-zinc-800 bg-zinc-900/60 p-4 backdrop-blur-md relative group hover:border-zinc-700 transition-all"
              >
                {/* Poster */}
                <img
                  src={movie.posterUrl}
                  alt={movie.title}
                  className="h-28 w-20 rounded-lg object-cover cursor-pointer shrink-0"
                  onClick={() => onOpenDetails(movie)}
                />

                {/* Content */}
                <div className="flex-1 min-w-0 flex flex-col justify-between">
                  <div>
                    <div className="flex items-start justify-between gap-2">
                      <h3
                        className="text-sm font-bold text-white truncate cursor-pointer hover:text-red-400 transition-colors"
                        onClick={() => onOpenDetails(movie)}
                      >
                        {movie.title}
                      </h3>

                      <button
                        onClick={() => onRemoveRecord(rec.movieId)}
                        className="opacity-0 group-hover:opacity-100 p-1 text-zinc-500 hover:text-red-400 transition-opacity"
                        title="Remove from diary"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>

                    <p className="text-xs text-zinc-400 mt-0.5">
                      {movie.language} • {movie.releaseYear} • {movie.ottPlatforms.join(', ')}
                    </p>

                    {/* Status badge */}
                    <div className="mt-2 flex items-center gap-2">
                      <span className={`inline-block text-[10px] font-bold px-2 py-0.5 rounded ${
                        rec.status === 'watched' ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40' :
                        rec.status === 'want_to_watch' ? 'bg-sky-500/20 text-sky-300 border border-sky-500/40' :
                        'bg-amber-500/20 text-amber-300 border border-amber-500/40'
                      }`}>
                        {rec.status === 'watched' ? 'Watched' : rec.status === 'want_to_watch' ? 'Want to Watch' : 'Currently Watching'}
                      </span>

                      {rec.rating && (
                        <span className="flex items-center gap-1 text-xs font-bold text-amber-400">
                          {'★'.repeat(rec.rating)}
                        </span>
                      )}
                    </div>

                    {rec.review && (
                      <p className="mt-2 text-xs text-zinc-300 italic bg-zinc-950/60 p-2 rounded border border-zinc-800 line-clamp-2">
                        "{rec.review}"
                      </p>
                    )}
                  </div>

                  <div className="mt-3 flex items-center justify-between text-[11px] text-zinc-500 pt-2 border-t border-zinc-800/80">
                    <span>Logged on {new Date(rec.updatedAt).toLocaleDateString()}</span>
                    <button
                      onClick={() => onOpenDetails(movie)}
                      className="text-red-400 font-semibold hover:underline"
                    >
                      Edit Review
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <div className="text-center py-12 rounded-2xl border border-dashed border-zinc-800 bg-zinc-900/30">
          <BookmarkCheck className="h-10 w-10 text-zinc-600 mx-auto mb-3" />
          <h3 className="text-base font-bold text-zinc-300">No Movies in this Diary Filter</h3>
          <p className="text-xs text-zinc-500 mt-1 max-w-sm mx-auto">
            Browse the Explore Catalog or New Releases to add movies to your Watchlist and leave reviews!
          </p>
        </div>
      )}
    </div>
  );
};
