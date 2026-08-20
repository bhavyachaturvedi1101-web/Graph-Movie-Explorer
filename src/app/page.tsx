"use client";

import { useEffect, useState } from 'react';
import Link from 'next/link';

interface Movie {
  id: string;
  title: string;
  releaseYear: number;
  poster?: string;
  directors: string[];
  actors: string[];
}

export default function Home() {
  const [movies, setMovies] = useState<Movie[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    fetch('/api/movies')
      .then((res) => {
        if (!res.ok) throw new Error('Failed to fetch movies');
        return res.json();
      })
      .then((data) => {
        if (data.error) throw new Error(data.error);
        setMovies(data);
        setLoading(false);
      })
      .catch((err) => {
        setError(err.message);
        setLoading(false);
      });
  }, []);

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-500"></div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-8">
        <div className="bg-red-50 text-red-600 p-4 rounded-lg border border-red-200">
          <h2 className="text-lg font-semibold mb-2">Database Connection Error</h2>
          <p>{error}</p>
          <p className="mt-2 text-sm">Please ensure CognoDB is reachable and credentials are correct.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="p-8 max-w-6xl mx-auto">
      <div className="mb-14 text-center">
        <h1 className="text-5xl font-extrabold tracking-tight sm:text-6xl mb-6 text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-emerald-400 drop-shadow-sm">
          Graph Movie Explorer
        </h1>
        <p className="text-xl text-slate-400 max-w-2xl mx-auto font-light">
          A demonstration of Neo4j/CognoDB graph database capabilities, featuring multi-hop recommendation engines.
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
        {movies.map((movie, idx) => (
          <Link href={`/movies/${movie.id}`} key={movie.id} className="group outline-none" style={{ animationDelay: `${idx * 100}ms` }}>
            <div className="bg-slate-800/50 backdrop-blur-sm rounded-2xl shadow-xl hover:shadow-2xl hover:shadow-blue-500/20 transition-all duration-300 border border-slate-700 hover:border-blue-400 overflow-hidden h-full flex flex-col transform hover:-translate-y-1.5 hover:ring-2 hover:ring-blue-500/30 animate-fade-in-up opacity-0 [animation-fill-mode:forwards]">
              <div className="h-[420px] bg-slate-900 relative overflow-hidden flex items-center justify-center">
                 {movie.poster ? (
                   <img src={movie.poster} alt={movie.title} className="w-full h-full object-cover object-top opacity-80 group-hover:opacity-100 group-hover:scale-105 transition-all duration-500" />
                 ) : (
                   <div className="absolute inset-0 bg-gradient-to-br from-indigo-900/80 to-slate-900 group-hover:from-blue-600/80 group-hover:to-purple-700/80 transition-colors"></div>
                 )}
                 <div className="absolute inset-0 bg-gradient-to-t from-slate-900 via-slate-900/40 to-transparent"></div>
              </div>
              <div className="p-6 flex-grow flex flex-col relative z-10 -mt-8">
                <div className="flex justify-between items-start mb-4">
                  <h2 className="text-2xl font-bold text-slate-100 group-hover:text-blue-400 transition-colors">
                    {movie.title}
                  </h2>
                  <span className="bg-blue-500/20 text-blue-300 text-xs font-bold px-3 py-1 rounded-full border border-blue-500/30">
                    {movie.releaseYear}
                  </span>
                </div>
                <div className="mt-auto space-y-3 text-sm text-slate-400">
                  {movie.directors.length > 0 && (
                    <p><span className="font-medium text-slate-300">Directed by:</span> {movie.directors.join(', ')}</p>
                  )}
                  {movie.actors.length > 0 && (
                    <p className="line-clamp-2"><span className="font-medium text-slate-300">Cast:</span> {movie.actors.join(', ')}</p>
                  )}
                </div>
              </div>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}
