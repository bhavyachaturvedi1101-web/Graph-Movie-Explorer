"use client";

import { useEffect, useState, use } from 'react';
import Link from 'next/link';

interface Recommendation {
  id: string;
  title: string;
  releaseYear: number;
  poster?: string;
  score: number;
  recommendedBy: string[];
}

interface Movie {
  id: string;
  title: string;
  releaseYear: number;
  poster?: string;
  directors: string[];
  actors: string[];
}

export default function MovieDetail({ params }: { params: Promise<{ id: string }> }) {
  // Unwrapping params for Next.js 15+
  const resolvedParams = use(params);
  const { id } = resolvedParams;

  const [movie, setMovie] = useState<Movie | null>(null);
  const [recommendations, setRecommendations] = useState<Recommendation[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Fetch all movies just to find the current one (simplification for the demo)
    fetch('/api/movies')
      .then((res) => res.json())
      .then((data) => {
        const found = data.find((m: Movie) => m.id === id);
        if (found) setMovie(found);
      });

    // Fetch recommendations for this specific movie
    fetch(`/api/movies/${id}/recommendations`)
      .then((res) => res.json())
      .then((data) => {
        if (!data.error) {
          setRecommendations(data);
        }
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, [id]);

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-500"></div>
      </div>
    );
  }

  if (!movie) {
    return <div className="p-8 text-center text-xl text-gray-600">Movie not found.</div>;
  }

  return (
    <div className="p-8 max-w-5xl mx-auto">
      <Link href="/" className="inline-flex items-center text-blue-400 hover:text-blue-300 mb-8 font-medium transition-colors">
        ← Back to all movies
      </Link>
      
      <div className="bg-slate-800/40 backdrop-blur-md rounded-2xl shadow-2xl border border-slate-700/50 overflow-hidden mb-12 animate-fade-in-up [animation-fill-mode:forwards]">
        <div className="h-64 bg-slate-900 flex items-end p-8 relative overflow-hidden">
          {movie.poster ? (
             <img src={movie.poster} alt={movie.title} className="absolute inset-0 w-full h-full object-cover opacity-40 blur-sm scale-110" />
          ) : (
             <div className="absolute inset-0 bg-gradient-to-r from-blue-600 to-emerald-600"></div>
          )}
          <div className="absolute inset-0 bg-gradient-to-t from-slate-900 via-slate-900/60 to-transparent"></div>
          <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/stardust.png')] opacity-30"></div>
          
          <div className="flex items-end gap-6 relative z-10">
            {movie.poster && (
              <img src={movie.poster} alt={movie.title} className="w-32 rounded-lg shadow-2xl border-2 border-slate-700/50 hidden sm:block" />
            )}
            <div>
              <h1 className="text-4xl font-extrabold text-white tracking-tight drop-shadow-lg">
                {movie.title} <span className="font-light opacity-80 text-3xl ml-2">({movie.releaseYear})</span>
              </h1>
            </div>
          </div>
        </div>
        <div className="p-8">
          <div className="mb-8">
            <h3 className="text-xs uppercase tracking-widest text-slate-400 font-bold mb-3">Directed By</h3>
            <p className="text-xl text-slate-100 font-medium">{movie.directors.join(', ') || 'Unknown'}</p>
          </div>
          <div>
            <h3 className="text-xs uppercase tracking-widest text-slate-400 font-bold mb-3">Cast</h3>
            <div className="flex flex-wrap gap-2">
              {movie.actors.map((actor) => (
                <span key={actor} className="bg-slate-700/50 border border-slate-600 text-slate-200 px-4 py-1.5 rounded-full text-sm font-medium">
                  {actor}
                </span>
              ))}
            </div>
          </div>
        </div>
      </div>

      <div>
        <h2 className="text-3xl font-bold text-slate-100 mb-3 flex items-center">
          <span className="bg-gradient-to-br from-blue-500 to-emerald-400 text-slate-900 p-2.5 rounded-xl mr-4 shadow-lg shadow-blue-500/20">
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M13 10V3L4 14h7v7l9-11h-7z" /></svg>
          </span>
          Because you liked {movie.title}...
        </h2>
        <p className="text-slate-400 mb-10 max-w-2xl text-lg font-light">
          Powered by a 2-hop graph traversal. This finds users who gave this movie a high rating, and recommends other movies they also loved.
        </p>

        {recommendations.length === 0 ? (
          <div className="bg-slate-800/30 rounded-2xl p-10 text-center text-slate-400 border border-slate-700/50">
            No strong recommendations found for this movie yet.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {recommendations.map((rec, index) => (
              <Link href={`/movies/${rec.id}`} key={rec.id} className="group outline-none animate-fade-in-up opacity-0 [animation-fill-mode:forwards]" style={{ animationDelay: `${index * 150}ms` }}>
                <div className="bg-slate-800/50 backdrop-blur-sm p-6 rounded-2xl border border-slate-700 shadow-lg hover:shadow-xl hover:shadow-blue-900/20 hover:border-blue-500/50 transition-all transform hover:-translate-y-1 flex gap-4">
                  {rec.poster && (
                    <img src={rec.poster} className="w-16 h-24 object-cover object-top rounded shadow-md group-hover:scale-105 transition-transform" />
                  )}
                  <div className="flex-grow">
                    <div className="flex justify-between items-start mb-2">
                      <h3 className="text-xl font-bold text-slate-100 group-hover:text-blue-400 transition-colors">
                        {rec.title} <span className="text-slate-500 font-normal text-sm ml-1">({rec.releaseYear})</span>
                      </h3>
                    </div>
                    <div className="flex gap-1 mb-3 text-yellow-400 text-xs">
                      {Array.from({ length: Math.min(5, rec.score) }).map((_, i) => (
                         <span key={i}>⭐</span>
                      ))}
                      <span className="text-slate-500 ml-2">({rec.score} overlaps)</span>
                    </div>
                    <div className="text-xs text-slate-400 line-clamp-1">
                      <span className="font-semibold text-slate-300">Recommended by:</span> {rec.recommendedBy.join(', ')}
                    </div>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
