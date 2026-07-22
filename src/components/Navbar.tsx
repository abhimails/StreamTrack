import React from 'react';
import { Film, Sparkles, BookmarkCheck, Search, Tv, Compass } from 'lucide-react';

export type ActiveTab = 'explore' | 'ai_curator' | 'my_diary' | 'new_releases';

interface NavbarProps {
  activeTab: ActiveTab;
  setActiveTab: (tab: ActiveTab) => void;
  searchQuery: string;
  setSearchQuery: (query: string) => void;
  trackedCount: number;
}

export const Navbar: React.FC<NavbarProps> = ({
  activeTab,
  setActiveTab,
  searchQuery,
  setSearchQuery,
  trackedCount,
}) => {
  return (
    <header id="main-header" className="sticky top-0 z-40 w-full border-b border-zinc-800/80 bg-zinc-950/80 backdrop-blur-xl">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3 sm:px-6">
        
        {/* Brand Logo */}
        <div 
          className="flex items-center gap-3 cursor-pointer group"
          onClick={() => setActiveTab('explore')}
        >
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-red-600 via-amber-600 to-pink-600 text-white shadow-lg shadow-red-950/40 group-hover:scale-105 transition-transform">
            <Film className="h-5 w-5" />
          </div>
          <div>
            <div className="flex items-center gap-1.5">
              <span className="text-lg font-black tracking-wider text-white">StreamTrack</span>
              <span className="rounded bg-gradient-to-r from-red-600 to-amber-600 px-1.5 py-0.5 text-[10px] font-extrabold text-white uppercase tracking-wider shadow-sm">
                India
              </span>
            </div>
            <p className="text-[10px] text-zinc-400 font-medium">OTT Movie Tracker & AI Curator</p>
          </div>
        </div>

        {/* Global Search Bar */}
        <div className="hidden md:flex flex-1 max-w-md items-center relative">
          <Search className="absolute left-3.5 h-4 w-4 text-zinc-400 pointer-events-none" />
          <input
            id="global-search-input"
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search movies, directors, cast, genres or languages..."
            className="w-full rounded-full border border-zinc-800 bg-zinc-900/90 py-2 pl-10 pr-4 text-xs text-zinc-200 placeholder-zinc-500 focus:border-red-500/80 focus:bg-zinc-900 focus:outline-none transition-all shadow-inner"
          />
          {searchQuery && (
            <button
              onClick={() => setSearchQuery('')}
              className="absolute right-3 text-xs text-zinc-500 hover:text-zinc-300"
            >
              Clear
            </button>
          )}
        </div>

        {/* Navigation Tabs */}
        <nav className="flex items-center gap-1 sm:gap-2">
          <button
            id="nav-tab-explore"
            onClick={() => setActiveTab('explore')}
            className={`flex items-center gap-1.5 rounded-lg px-3 py-2 text-xs font-semibold transition-all ${
              activeTab === 'explore'
                ? 'bg-zinc-800 text-white border border-zinc-700 shadow-md'
                : 'text-zinc-400 hover:text-zinc-200 hover:bg-zinc-900'
            }`}
          >
            <Compass className="h-4 w-4 text-amber-400" />
            <span className="hidden sm:inline">Explore Catalog</span>
          </button>

          <button
            id="nav-tab-new-releases"
            onClick={() => setActiveTab('new_releases')}
            className={`flex items-center gap-1.5 rounded-lg px-3 py-2 text-xs font-semibold transition-all ${
              activeTab === 'new_releases'
                ? 'bg-zinc-800 text-white border border-zinc-700 shadow-md'
                : 'text-zinc-400 hover:text-zinc-200 hover:bg-zinc-900'
            }`}
          >
            <Tv className="h-4 w-4 text-sky-400" />
            <span className="hidden sm:inline">New This Week</span>
          </button>

          <button
            id="nav-tab-ai-curator"
            onClick={() => setActiveTab('ai_curator')}
            className={`flex items-center gap-1.5 rounded-lg px-3 py-2 text-xs font-semibold transition-all ${
              activeTab === 'ai_curator'
                ? 'bg-gradient-to-r from-red-600/30 to-amber-600/30 text-amber-300 border border-amber-500/40 shadow-md'
                : 'text-zinc-400 hover:text-amber-300 hover:bg-zinc-900'
            }`}
          >
            <Sparkles className="h-4 w-4 text-amber-400 animate-pulse" />
            <span>AI Curator</span>
          </button>

          <button
            id="nav-tab-my-diary"
            onClick={() => setActiveTab('my_diary')}
            className={`flex items-center gap-1.5 rounded-lg px-3 py-2 text-xs font-semibold transition-all ${
              activeTab === 'my_diary'
                ? 'bg-zinc-800 text-white border border-zinc-700 shadow-md'
                : 'text-zinc-400 hover:text-zinc-200 hover:bg-zinc-900'
            }`}
          >
            <BookmarkCheck className="h-4 w-4 text-emerald-400" />
            <span>Diary</span>
            {trackedCount > 0 && (
              <span className="ml-1 rounded-full bg-emerald-500/20 border border-emerald-500/40 px-1.5 py-0.2 text-[10px] font-bold text-emerald-300">
                {trackedCount}
              </span>
            )}
          </button>
        </nav>
      </div>

      {/* Mobile Search Bar */}
      <div className="px-4 pb-3 md:hidden">
        <div className="flex items-center relative">
          <Search className="absolute left-3.5 h-4 w-4 text-zinc-400 pointer-events-none" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search Indian movies & OTTs..."
            className="w-full rounded-full border border-zinc-800 bg-zinc-900/90 py-2 pl-10 pr-4 text-xs text-zinc-200 placeholder-zinc-500 focus:border-red-500/80 focus:outline-none"
          />
        </div>
      </div>
    </header>
  );
};
