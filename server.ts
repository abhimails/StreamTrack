import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, Type } from "@google/genai";
import { INDIAN_MOVIES_DATABASE } from "./src/data/movies.js";

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  // Initialize Gemini API client safely
  const getGeminiClient = () => {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      console.warn("GEMINI_API_KEY is missing from environment variables.");
      return null;
    }
    return new GoogleGenAI({
      apiKey,
      httpOptions: {
        headers: {
          "User-Agent": "aistudio-build",
        },
      },
    });
  };

  // API Route: Get movies with filtering
  app.get("/api/movies", (req, res) => {
    let result = [...INDIAN_MOVIES_DATABASE];
    const { platform, genre, language, newReleases, query } = req.query;

    if (platform && typeof platform === 'string' && platform !== 'All') {
      result = result.filter(m => m.ottPlatforms.includes(platform as any));
    }

    if (genre && typeof genre === 'string' && genre !== 'All') {
      result = result.filter(m => m.genres.includes(genre as any));
    }

    if (language && typeof language === 'string' && language !== 'All') {
      result = result.filter(m => m.language.toLowerCase() === language.toLowerCase());
    }

    if (newReleases === 'true') {
      result = result.filter(m => m.isNewRelease);
    }

    if (query && typeof query === 'string' && query.trim()) {
      const q = query.toLowerCase().trim();
      result = result.filter(m => 
        m.title.toLowerCase().includes(q) ||
        (m.originalTitle && m.originalTitle.toLowerCase().includes(q)) ||
        m.director.toLowerCase().includes(q) ||
        m.cast.some(c => c.toLowerCase().includes(q)) ||
        m.genres.some(g => g.toLowerCase().includes(q)) ||
        m.language.toLowerCase().includes(q)
      );
    }

    res.json(result);
  });

  // API Route: AI Natural Language Search
  app.post("/api/ai/search", async (req, res) => {
    try {
      const { userQuery } = req.body;
      if (!userQuery || typeof userQuery !== "string") {
        return res.status(400).json({ error: "userQuery string is required" });
      }

      const ai = getGeminiClient();

      if (!ai) {
        // Fallback simple search if key is not configured
        const q = userQuery.toLowerCase();
        const matches = INDIAN_MOVIES_DATABASE.filter(m => 
          m.title.toLowerCase().includes(q) ||
          m.genres.some(g => q.includes(g.toLowerCase())) ||
          m.language.toLowerCase().includes(q.toLowerCase()) ||
          m.ottPlatforms.some(p => q.includes(p.toLowerCase()))
        );
        return res.json({
          summary: `Showing top matches for "${userQuery}"`,
          matchedMovieIds: matches.map(m => m.id),
          customAiSuggestions: []
        });
      }

      const catalogSummary = INDIAN_MOVIES_DATABASE.map(m => ({
        id: m.id,
        title: m.title,
        language: m.language,
        genres: m.genres.join(", "),
        ottPlatforms: m.ottPlatforms.join(", "),
        director: m.director,
        cast: m.cast.join(", "),
        releaseYear: m.releaseYear,
        synopsis: m.synopsis
      }));

      const prompt = `You are StreamTrack India's AI Movie Curator. A user asked: "${userQuery}".
Analyze our movie catalog and select the best matching movie IDs from the provided catalog.
Also provide a warm 1-2 sentence cinephile summary explaining your selections.

Catalog:
${JSON.stringify(catalogSummary, null, 2)}`;

      const response = await ai.models.generateContent({
        model: "gemini-3.6-flash",
        contents: prompt,
        config: {
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              summary: { type: Type.STRING, description: "Warm explanation of why these match" },
              matchedMovieIds: { 
                type: Type.ARRAY, 
                items: { type: Type.STRING },
                description: "Array of matching movie IDs from the catalog"
              },
            },
            required: ["summary", "matchedMovieIds"]
          }
        }
      });

      const responseText = response.text || "{}";
      const parsed = JSON.parse(responseText);

      return res.json({
        summary: parsed.summary || `Found matches for "${userQuery}"`,
        matchedMovieIds: parsed.matchedMovieIds || [],
      });

    } catch (err: any) {
      console.error("AI Search Error:", err);
      return res.status(500).json({ 
        error: "Failed to perform AI search",
        details: err?.message || String(err)
      });
    }
  });

  // API Route: AI Personalized Recommendations
  app.post("/api/ai/recommend", async (req, res) => {
    try {
      const { userDiaryRecords } = req.body;
      const ai = getGeminiClient();

      if (!ai) {
        // Fallback default picks
        return res.json({
          recommendations: [
            {
              movieId: 'm1',
              title: 'Manjummel Boys',
              ottPlatform: 'Disney+ Hotstar',
              language: 'Malayalam',
              genre: 'Thriller',
              matchScore: 98,
              reasoning: 'Based on your interest in edge-of-seat survival drama and high ratings.',
              whyYouWillLoveIt: 'A masterclass in tension, atmospheric sound design, and friendship.'
            },
            {
              movieId: 'm6',
              title: 'Maharaja',
              ottPlatform: 'Netflix',
              language: 'Tamil',
              genre: 'Crime',
              matchScore: 95,
              reasoning: 'Matches your preference for intense non-linear revenge thrillers.',
              whyYouWillLoveIt: 'Vijay Sethupathi gives a career-best performance in a brilliantly structured screenplay.'
            }
          ]
        });
      }

      // Merge user diary entries with catalog titles
      const diarySummary = (userDiaryRecords || []).map((rec: any) => {
        const movie = INDIAN_MOVIES_DATABASE.find(m => m.id === rec.movieId);
        return {
          title: movie ? movie.title : rec.movieId,
          language: movie?.language,
          genres: movie?.genres,
          status: rec.status,
          rating: rec.rating || 'Not rated',
          review: rec.review || ''
        };
      });

      const catalog = INDIAN_MOVIES_DATABASE.map(m => ({
        id: m.id,
        title: m.title,
        language: m.language,
        genres: m.genres,
        ottPlatforms: m.ottPlatforms,
        director: m.director,
        synopsis: m.synopsis
      }));

      const prompt = `You are StreamTrack India's AI Personal Film Recommendation Engine.
Analyze the user's movie tracking diary (their watched films, 1-5 star ratings, and review notes) to curate 3 personalized movie recommendations from the catalog.

User Diary:
${JSON.stringify(diarySummary, null, 2)}

Available Catalog:
${JSON.stringify(catalog, null, 2)}

For each recommended movie:
1. Provide matchScore (integer 85 to 99).
2. Write a concise personalized reasoning based on their specific taste, ratings, and reviews.
3. Highlight "whyYouWillLoveIt" in 1 catchy sentence.`;

      const response = await ai.models.generateContent({
        model: "gemini-3.6-flash",
        contents: prompt,
        config: {
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              recommendations: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    movieId: { type: Type.STRING },
                    title: { type: Type.STRING },
                    ottPlatform: { type: Type.STRING },
                    language: { type: Type.STRING },
                    genre: { type: Type.STRING },
                    matchScore: { type: Type.NUMBER },
                    reasoning: { type: Type.STRING },
                    whyYouWillLoveIt: { type: Type.STRING }
                  },
                  required: ["movieId", "title", "ottPlatform", "language", "genre", "matchScore", "reasoning", "whyYouWillLoveIt"]
                }
              }
            },
            required: ["recommendations"]
          }
        }
      });

      const responseText = response.text || "{}";
      const parsed = JSON.parse(responseText);

      return res.json(parsed);

    } catch (err: any) {
      console.error("AI Recommend Error:", err);
      return res.status(500).json({ error: "Failed to generate AI recommendations", details: err.message });
    }
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`StreamTrack India server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
