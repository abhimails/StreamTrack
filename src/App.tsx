import React, { useState, useEffect, useMemo } from 'react';
import { Movie, WatchStatus, UserWatchRecord, OttPlatform, Genre, Language } from './types';
import { INDIAN_MOVIES_DATABASE, ALL_GENRES, ALL_OTT_PLATFORMS, ALL_LANGUAGES } from './data/movies';
import { Navbar, ActiveTab } from './components/Navbar';
import { MovieCard } from './components/MovieCard';
import { MovieModal } from './components/MovieModal';
import { OttBadge } from './components/OttBadge';
import { AiSearchSection } from './components/AiSearchSection';
import { AiRecommendationsSection } from './components/AiRecommendationsSection';
import { UserDiaryView } from './components/UserDiaryView';
import { Tv, Sparkles, Filter, RefreshCw, Star, Film, CheckCircle, TrendingUp } from 'lucide-react';

const STORAGE_KEY = 'streamtrack_india_diary_v1';

export default function App() {
  const [activeTab, setActiveTab] = useState<ActiveTab>('explore');
  const [movies] = useState<Movie[]>(INDIAN_MOVIES_DATABASE);
  
  // User Diary Records Map: movieId -> UserWatchRecord
  const [userRecords, setUserRecords] = useState<Record<string, UserWatchRecord>>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) return JSON.parse(saved);
    } catch (e) {
      console.error('Failed to load diary from localStorage', e);
    }
    // Pre-populate with sample entries so the diary is vibrant immediately!
    return {
      'm1': {
        movieId: 'm1',
        status: 'watched',
        rating: 5,
        review: 'Mind-blowing survival thriller! The atmospheric BGM and tension in the cave sequence had me on the edge of my seat.',
        watchedDate: '2026-07-12',
        updatedAt: new Date().toISOString()
      },
      'm2': {
        movieId: 'm2',
        status: 'want_to_watch',
        updatedAt: new Date().toISOString()
      },
      'm8': {
        movieId: 'm8',
        status: 'watched',
        rating: 5,
        review: 'Phulera village political satire at its finest. Hilarious performances by Pankaj Tripathi and Rajkummar Rao!',
        watchedDate: '2026-07-01',
        updatedAt: new Date().toISOString()
      }
    };
  });

  // Filter States
  const [selectedPlatform, setSelectedPlatform] = useState<string>('All');
  const [selectedGenre, setSelectedGenre] = useState<string>('All');
  const [selectedLanguage, setSelectedLanguage] = useState<string>('All');
  const [searchQuery, setSearchQuery] = useState<string>('');

  // AI Search state
  const [aiMatchedIds, setAiMatchedIds] = useState<string[] | null>(null);
  const [aiSummary, setAiSummary] = useState<string>('');

  // Modal State
  const [selectedMovieForModal, setSelectedMovieForModal] = useState<Movie | null>(null);

  // Sync to local storage
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(userRecords));
    } catch (e) {
      console.error('Failed to save diary to localStorage', e);
    }
  }, [userRecords]);

  // Handle user record updates
  const handleUpdateRecord = (movieId: string, status: WatchStatus, rating?: number, review?: string) => {
    setUserRecords(prev => ({
      ...prev,
      [movieId]: {
        movieId,
        status,
        rating: rating !== undefined ? rating : prev[movieId]?.rating,
        review: review !== undefined ? review : prev[movieId]?.review,
        watchedDate: status === 'watched' ? (prev[movieId]?.watchedDate || new Date().toISOString().split('T')[0]) : prev[movieId]?.watchedDate,
        updatedAt: new Date().toISOString()
      }
    }));
  };

  const handleRemoveRecord = (movieId: string) => {
    setUserRecords(prev => {
      const copy = { ...prev };
      delete copy[movieId];
      return copy;
    });
  };

  // Filter Logic
  const filteredMovies = useMemo(() => {
    let result = [...movies];

    if (activeTab === 'new_releases') {
      result = result.filter(m => m.isNewRelease);
    }

    if (aiMatchedIds !== null) {
      result = result.filter(m => aiMatchedIds.includes(m.id));
    }

    if (selectedPlatform !== 'All') {
      result = result.filter(m => m.ottPlatforms.includes(selectedPlatform as OttPlatform));
    }

    if (selectedGenre !== 'All') {
      result = result.filter(m => m.genres.includes(selectedGenre as Genre));
    }

    if (selectedLanguage !== 'All') {
      result = result.filter(m => m.language === selectedLanguage as Language);
    }

    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase().trim();
      result = result.filter(m => 
        m.title.toLowerCase().includes(q) ||
        (m.originalTitle && m.originalTitle.toLowerCase().includes(q)) ||
        m.director.toLowerCase().includes(q) ||
        m.cast.some(c => c.toLowerCase().includes(q)) ||
        m.genres.some(g => g.toLowerCase().includes(q)) ||
        m.language.toLowerCase().includes(q)
      );
    }

    return result;
  }, [movies, activeTab, aiMatchedIds, selectedPlatform, selectedGenre, selectedLanguage, searchQuery]);

  // AI search callbacks
  const handleAiSearchResults = (summary: string, movieIds: string[]) => {
    setAiSummary(summary);
    setAiMatchedIds(movieIds);
  };

  const handleClearAiSearch = () => {
    setAiSummary('');
    setAiMatchedIds(null);
  };

  return (
    <div className="min-h-screen bg-zinc-950 font-sans text-zinc-100 antialiased selection:bg-red-600 selection:text-white">
      {/* Header */}
      <Navbar
        activeTab={activeTab}
        setActiveTab={(tab) => {
          setActiveTab(tab);
          if (tab === 'new_releases') {
            setSelectedPlatform('All');
            setSelectedGenre('All');
          }
        }}
        searchQuery={searchQuery}
        setSearchQuery={setSearchQuery}
        trackedCount={Object.keys(userRecords).length}
      />

      <main className="mx-auto max-w-7xl px-4 py-6 sm:px-6 space-y-8">
        
        {/* Hero Welcome Banner */}
        <div className="relative overflow-hidden rounded-3xl border border-zinc-800 bg-gradient-to-r from-zinc-900 via-zinc-950 to-red-950/40 p-6 sm:p-8 shadow-2xl">
          <div className="relative z-10 max-w-2xl space-y-3">
            <div className="inline-flex items-center gap-2 rounded-full border border-red-500/40 bg-red-950/60 px-3 py-1 text-xs font-bold text-red-300 backdrop-blur-md">
              <Tv className="h-3.5 w-3.5" />
              Unified Indian OTT Tracker & AI Discovery
            </div>
            <h1 className="text-2xl sm:text-4xl font-black tracking-tight text-white leading-tight">
              Track What You Watch. <br className="hidden sm:inline" />
              <span className="bg-gradient-to-r from-red-500 via-amber-400 to-pink-500 bg-clip-text text-transparent">
                Discover Fresh OTT Releases.
              </span>
            </h1>
            <p className="text-xs sm:text-sm text-zinc-400 leading-relaxed">
              One central portal for Netflix, Prime Video, Disney+ Hotstar, JioCinema, Zee5 & SonyLIV. Log reviews, rate titles, and let Gemini AI curate your personal daily film picks.
            </p>
          </div>

          <div className="absolute top-0 right-0 -mr-16 -mt-16 h-64 w-64 rounded-full bg-red-600/10 blur-3xl pointer-events-none" />
          <div className="absolute bottom-0 right-20 h-48 w-48 rounded-full bg-amber-500/10 blur-3xl pointer-events-none" />
        </div>

        {/* AI Curator View */}
        {activeTab === 'ai_curator' && (
          <div className="space-y-8 animate-fade-in">
            <AiSearchSection
              onSearchResults={handleAiSearchResults}
              onClearAiSearch={handleClearAiSearch}
              isAiFiltered={aiMatchedIds !== null}
              aiSummary={aiSummary}
            />

            <AiRecommendationsSection
              userRecords={userRecords}
              movies={movies}
              onOpenDetails={setSelectedMovieForModal}
            />
          </div>
        )}

        {/* My Diary View */}
        {activeTab === 'my_diary' && (
          <div className="animate-fade-in">
            <UserDiaryView
              userRecords={userRecords}
              movies={movies}
              onUpdateStatus={(id, status) => handleUpdateRecord(id, status)}
              onOpenDetails={setSelectedMovieForModal}
              onRemoveRecord={handleRemoveRecord}
            />
          </div>
        )}

        {/* Explore & New Releases Views */}
        {(activeTab === 'explore' || activeTab === 'new_releases') && (
          <div className="space-y-6">
            
            {/* AI Search Assistant Widget embedded on top */}
            <AiSearchSection
              onSearchResults={handleAiSearchResults}
              onClearAiSearch={handleClearAiSearch}
              isAiFiltered={aiMatchedIds !== null}
              aiSummary={aiSummary}
            />

            {/* Filter Bar Controls */}
            <div className="rounded-2xl border border-zinc-800 bg-zinc-900/60 p-4 space-y-4 backdrop-blur-md">
              <div className="flex items-center justify-between gap-2 border-b border-zinc-800/80 pb-3">
                <div className="flex items-center gap-2 text-xs font-bold text-zinc-300">
                  <Filter className="h-4 w-4 text-red-500" />
                  <span>Filter OTT Platform, Genre & Language</span>
                </div>

                {(selectedPlatform !== 'All' || selectedGenre !== 'All' || selectedLanguage !== 'All' || searchQuery) && (
                  <button
                    onClick={() => {
                      setSelectedPlatform('All');
                      setSelectedGenre('All');
                      setSelectedLanguage('All');
                      setSearchQuery('');
                    }}
                    className="flex items-center gap-1 text-[11px] font-semibold text-red-400 hover:underline"
                  >
                    <RefreshCw className="h-3 w-3" />
                    Reset Filters
                  </button>
                )}
              </div>

              {/* Platform Chips */}
              <div>
                <span className="text-[11px] font-bold text-zinc-400 uppercase tracking-wider block mb-2">
                  OTT Platforms:
                </span>
                <div className="flex flex-wrap items-center gap-1.5">
                  <button
                    onClick={() => setSelectedPlatform('All')}
                    className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-all ${
                      selectedPlatform === 'All'
                        ? 'bg-red-600 text-white shadow-md'
                        : 'bg-zinc-800/80 text-zinc-400 hover:text-zinc-200'
                    }`}
                  >
                    All Platforms
                  </button>
                  {ALL_OTT_PLATFORMS.map((platform) => (
                    <button
                      key={platform}
                      onClick={() => setSelectedPlatform(platform)}
                      className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-all border ${
                        selectedPlatform === platform
                          ? 'bg-zinc-800 text-white border-amber-500 shadow-md ring-1 ring-amber-500/50'
                          : 'bg-zinc-900/80 text-zinc-400 border-zinc-800 hover:border-zinc-700 hover:text-zinc-200'
                      }`}
                    >
                      {platform}
                    </button>
                  ))}
                </div>
              </div>

              {/* Genre & Language Row */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2 border-t border-zinc-800/60">
                {/* Genres */}
                <div>
                  <span className="text-[11px] font-bold text-zinc-400 uppercase tracking-wider block mb-1.5">
                    Genre:
                  </span>
                  <select
                    id="select-genre"
                    value={selectedGenre}
                    onChange={(e) => setSelectedGenre(e.target.value)}
                    className="w-full rounded-xl border border-zinc-800 bg-zinc-900 py-2 px-3 text-xs text-zinc-200 focus:border-red-500 focus:outline-none"
                  >
                    <option value="All">All Genres</option>
                    {ALL_GENRES.map(g => (
                      <option key={g} value={g}>{g}</option>
                    ))}
                  </select>
                </div>

                {/* Languages */}
                <div>
                  <span className="text-[11px] font-bold text-zinc-400 uppercase tracking-wider block mb-1.5">
                    Language:
                  </span>
                  <select
                    id="select-language"
                    value={selectedLanguage}
                    onChange={(e) => setSelectedLanguage(e.target.value)}
                    className="w-full rounded-xl border border-zinc-800 bg-zinc-900 py-2 px-3 text-xs text-zinc-200 focus:border-red-500 focus:outline-none"
                  >
                    <option value="All">All Languages (Hindi, Malayalam, Tamil, etc.)</option>
                    {ALL_LANGUAGES.map(l => (
                      <option key={l} value={l}>{l}</option>
                    ))}
                  </select>
                </div>
              </div>
            </div>

            {/* Catalog Section Title & Results Counter */}
            <div className="flex items-center justify-between gap-4 pt-2">
              <div className="flex items-center gap-2">
                <TrendingUp className="h-5 w-5 text-red-500" />
                <h2 className="text-xl font-black text-white">
                  {activeTab === 'new_releases' ? 'New Releases This Week on OTT' : 'Catalog Movies & Shows'}
                </h2>
                <span className="rounded-full bg-zinc-800 px-2.5 py-0.5 text-xs font-bold text-zinc-300">
                  {filteredMovies.length}
                </span>
              </div>
            </div>

            {/* Movie Grid */}
            {filteredMovies.length > 0 ? (
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6 gap-4">
                {filteredMovies.map((movie) => (
                  <MovieCard
                    key={movie.id}
                    movie={movie}
                    userRecord={userRecords[movie.id]}
                    onUpdateStatus={(id, status) => handleUpdateRecord(id, status)}
                    onOpenDetails={setSelectedMovieForModal}
                    onOpenReviewModal={setSelectedMovieForModal}
                  />
                ))}
              </div>
            ) : (
              <div className="text-center py-16 rounded-2xl border border-dashed border-zinc-800 bg-zinc-900/30">
                <Film className="h-10 w-10 text-zinc-600 mx-auto mb-3" />
                <h3 className="text-base font-bold text-zinc-300">No matching movies found</h3>
                <p className="text-xs text-zinc-500 mt-1">Try clearing some filters or searching for different keywords.</p>
                <button
                  onClick={() => {
                    setSelectedPlatform('All');
                    setSelectedGenre('All');
                    setSelectedLanguage('All');
                    setSearchQuery('');
                    handleClearAiSearch();
                  }}
                  className="mt-4 rounded-lg bg-zinc-800 px-4 py-2 text-xs font-semibold text-zinc-200 hover:bg-zinc-700"
                >
                  Reset All Filters
                </button>
              </div>
            )}
          </div>
        )}
      </main>

      {/* Movie Details & Review Modal */}
      <MovieModal
        movie={selectedMovieForModal}
        userRecord={selectedMovieForModal ? userRecords[selectedMovieForModal.id] : undefined}
        onClose={() => setSelectedMovieForModal(null)}
        onSaveRecord={handleUpdateRecord}
      />
    </div>
  );
}
