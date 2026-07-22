# StreamTrack India — Architecture Documentation

## 1. Executive Overview
**StreamTrack India** is a dedicated web portal and cinephile diary designed for Indian audience members subscribed to multiple OTT platforms (Netflix, Prime Video, Disney+ Hotstar, JioCinema, Zee5, SonyLIV). It solves decision fatigue by providing a single unified catalog, personal watch tracking, star ratings with review logs, and natural language AI curation via Google Gemini.

---

## 2. System Architecture

```
                                  ┌─────────────────────────┐
                                  │   User Web Browser      │
                                  │ (React 19 + Tailwind)   │
                                  └────────────┬────────────┘
                                               │
                                       HTTP / JSON APIs
                                               │
                                               ▼
                                  ┌─────────────────────────┐
                                  │   Node.js / Express     │
                                  │     Server Layer        │
                                  └──────┬───────────┬──────┘
                                         │           │
                     Local Database Catalog          │ Google GenAI SDK
                                         │           ▼
                                  ┌──────▼──┐ ┌─────────────┐
                                  │ Movies  │ │ Gemini API  │
                                  │ Data    │ │ (3.6-flash) │
                                  └─────────┘ └─────────────┘
```

---

## 3. Database Schema

### `movies` Collection / Entity
| Field | Type | Description |
|-------|------|-------------|
| `id` | `string` | Unique identifier (e.g. `m1`) |
| `title` | `string` | English release title |
| `originalTitle` | `string` (optional) | Native script title (e.g. `മഞ്ഞുമ്മൽ ബോയ്സ്`) |
| `posterUrl` | `string` | High-res poster image URL |
| `backdropUrl` | `string` | Hero banner image URL |
| `ottPlatforms` | `Array<OttPlatform>` | List: `['Netflix', 'Prime Video', 'Disney+ Hotstar', 'JioCinema', 'Zee5', 'SonyLIV']` |
| `genres` | `Array<Genre>` | `['Action', 'Thriller', 'Romance', 'Comedy', 'Drama', 'Crime', 'Horror', 'Sci-Fi', 'Family', 'Mystery', 'Historical']` |
| `language` | `Language` | `Hindi`, `Malayalam`, `Tamil`, `Telugu`, `Kannada`, `Bengali`, `Punjabi`, `Marathi` |
| `director` | `string` | Film director name |
| `cast` | `Array<string>` | Main cast names |
| `releaseYear` | `number` | Release year |
| `isNewRelease` | `boolean` | Flag for "New This Week" feed |
| `imdbRating` | `number` | IMDb score (e.g. `8.6`) |
| `durationMinutes` | `number` | Runtime in minutes |
| `synopsis` | `string` | Short plot summary |

### `user_watch_records` Entity (User Diary)
| Field | Type | Description |
|-------|------|-------------|
| `movieId` | `string` | Reference to `movies.id` |
| `status` | `enum` | `'want_to_watch' \| 'currently_watching' \| 'watched'` |
| `rating` | `number` (optional) | User rating from 1 to 5 stars |
| `review` | `string` (optional) | Personal written review / notes |
| `watchedDate` | `string` | ISO Date string when completed |
| `updatedAt` | `string` | Timestamp of last modification |

---

## 4. Backend API Specifications

### `GET /api/movies`
Retrieves movie catalog with support for multi-criteria query parameters:
- `platform`: Filter by specific OTT platform (e.g. `Prime Video`)
- `genre`: Filter by genre (e.g. `Thriller`)
- `language`: Filter by regional language (e.g. `Malayalam`)
- `newReleases`: `true` for fresh OTT additions
- `query`: Free text keyword search across titles, cast, directors

### `POST /api/ai/search`
Powered by **Google Gemini API (`gemini-3.6-flash`)**:
- Accepts natural language queries (e.g. *"Show me Malayalam thrillers on Prime Video"* or *"Lighthearted family comedy for weekend"*).
- Returns structured JSON with matching `movieIds` and a warm 1-2 sentence cinephile explanation summary.

### `POST /api/ai/recommend`
- Analyzes the user's active watch diary entries (ratings, reviews, completed films).
- Generates 3 personalized daily picks with match percentages, tailored reasoning, and *"Why You Will Love It"* highlights.

---

## 5. Frontend Structure
```
/src
 ├── components/
 │    ├── Navbar.tsx                   # Top navigation with global search & tab triggers
 │    ├── MovieCard.tsx                # Reusable film card component with OTT badges & quick actions
 │    ├── MovieModal.tsx               # Deep-dive details modal + star rating & review entry
 │    ├── OttBadge.tsx                 # Styled platform badges (Netflix, Hotstar, Prime, etc.)
 │    ├── AiSearchSection.tsx          # Gemini natural language query bar & suggestion chips
 │    ├── AiRecommendationsSection.tsx # AI personal film curator card grid
 │    └── UserDiaryView.tsx            # Personal watch history, stats dashboard & review feed
 ├── data/
 │    └── movies.ts                    # Curated catalog database of top Indian OTT releases
 ├── types.ts                          # Shared TypeScript interfaces & types
 ├── App.tsx                           # Main application layout and state orchestrator
 └── main.tsx                          # App root entry point
```
