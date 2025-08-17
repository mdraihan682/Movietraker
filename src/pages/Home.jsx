import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Play, Star, Calendar, Clock, TrendingUp, Heart } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { movieApi } from '../services/movieApi';
import { useAuth } from '../contexts/AuthContext';
import { useWatchlist } from '../contexts/WatchlistContext';

export const Home = () => {
  const [popularMovies, setPopularMovies] = useState([]);
  const [trendingMovies, setTrendingMovies] = useState([]);
  const [loading, setLoading] = useState(true);
  const { user } = useAuth();
  const { addToWatchlist, isInWatchlist } = useWatchlist();

  useEffect(() => {
    const fetchMovies = async () => {
      try {
        const [popular, trending] = await Promise.all([
          movieApi.getPopularMovies(),
          movieApi.getTrendingMovies()
        ]);
        setPopularMovies(popular);
        setTrendingMovies(trending);
      } catch (error) {
        console.error('Error fetching movies:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchMovies();
  }, []);

  const handleAddToWatchlist = (movie) => {
    if (user) {
      addToWatchlist(movie);
    }
  };

  const MovieCard = ({ movie, showAddToWatchlist = true }) => (
    <Card className="group overflow-hidden hover:shadow-lg transition-all duration-300 hover:-translate-y-1">
      <div className="relative aspect-[2/3] overflow-hidden">
        <img
          src={movie.Poster !== 'N/A' ? movie.Poster : '/api/placeholder/300/450'}
          alt={movie.Title}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
        />
        <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-center justify-center">
          <div className="flex space-x-2">
            <Button asChild size="sm" className="bg-white/20 backdrop-blur-sm hover:bg-white/30">
              <Link to={`/movie/${movie.imdbID}`}>
                <Play className="h-4 w-4 mr-1" />
                Details
              </Link>
            </Button>
            {user && showAddToWatchlist && !isInWatchlist(movie.imdbID) && (
              <Button
                size="sm"
                variant="secondary"
                onClick={() => handleAddToWatchlist(movie)}
                className="bg-white/20 backdrop-blur-sm hover:bg-white/30"
              >
                <Heart className="h-4 w-4" />
              </Button>
            )}
          </div>
        </div>
      </div>
      <CardContent className="p-4">
        <h3 className="font-semibold text-sm mb-1 line-clamp-2">{movie.Title}</h3>
        <div className="flex items-center justify-between text-xs text-muted-foreground">
          <span className="flex items-center">
            <Calendar className="h-3 w-3 mr-1" />
            {movie.Year}
          </span>
          <span className="capitalize">{movie.Type}</span>
        </div>
      </CardContent>
    </Card>
  );

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
      </div>
    );
  }

  return (
    <div className="space-y-12">
      {/* Hero Section */}
      <section className="relative bg-gradient-to-r from-primary/10 via-primary/5 to-transparent rounded-2xl p-8 md:p-12">
        <div className="max-w-2xl">
          <h1 className="text-4xl md:text-6xl font-bold mb-4 bg-gradient-to-r from-primary to-primary/70 bg-clip-text text-transparent">
            Your Personal Movie Universe
          </h1>
          <p className="text-lg text-muted-foreground mb-8">
            Discover, track, and organize your favorite movies. Build your ultimate watchlist and never miss a great film again.
          </p>
          <div className="flex flex-col sm:flex-row gap-4">
            <Button asChild size="lg" className="text-lg px-8">
              <Link to="/catalog">
                <Play className="h-5 w-5 mr-2" />
                Browse Movies
              </Link>
            </Button>
            {!user && (
              <Button asChild variant="outline" size="lg" className="text-lg px-8">
                <Link to="/register">
                  <Heart className="h-5 w-5 mr-2" />
                  Start Your Watchlist
                </Link>
              </Button>
            )}
          </div>
        </div>
      </section>

      {/* Popular Movies */}
      <section>
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center space-x-2">
            <Star className="h-6 w-6 text-primary" />
            <h2 className="text-2xl font-bold">Popular Movies</h2>
          </div>
          <Button variant="ghost" asChild>
            <Link to="/catalog">View All</Link>
          </Button>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-4">
          {popularMovies.map((movie) => (
            <MovieCard key={movie.imdbID} movie={movie} />
          ))}
        </div>
      </section>

      {/* Trending Movies */}
      <section>
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center space-x-2">
            <TrendingUp className="h-6 w-6 text-primary" />
            <h2 className="text-2xl font-bold">Trending Now</h2>
          </div>
          <Button variant="ghost" asChild>
            <Link to="/catalog">View All</Link>
          </Button>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
          {trendingMovies.map((movie) => (
            <MovieCard key={movie.imdbID} movie={movie} />
          ))}
        </div>
      </section>

      {/* Features Section */}
      <section className="bg-card rounded-2xl p-8">
        <h2 className="text-2xl font-bold text-center mb-8">Why Choose MovieTracker?</h2>
        <div className="grid md:grid-cols-3 gap-8">
          <div className="text-center">
            <div className="bg-primary/10 rounded-full w-16 h-16 flex items-center justify-center mx-auto mb-4">
              <Play className="h-8 w-8 text-primary" />
            </div>
            <h3 className="font-semibold mb-2">Discover Movies</h3>
            <p className="text-muted-foreground text-sm">
              Browse through thousands of movies with detailed information, ratings, and reviews.
            </p>
          </div>
          <div className="text-center">
            <div className="bg-primary/10 rounded-full w-16 h-16 flex items-center justify-center mx-auto mb-4">
              <Heart className="h-8 w-8 text-primary" />
            </div>
            <h3 className="font-semibold mb-2">Build Your Watchlist</h3>
            <p className="text-muted-foreground text-sm">
              Save movies you want to watch and organize them in your personal collection.
            </p>
          </div>
          <div className="text-center">
            <div className="bg-primary/10 rounded-full w-16 h-16 flex items-center justify-center mx-auto mb-4">
              <Star className="h-8 w-8 text-primary" />
            </div>
            <h3 className="font-semibold mb-2">Track & Review</h3>
            <p className="text-muted-foreground text-sm">
              Keep track of what you've watched and share your thoughts with others.
            </p>
          </div>
        </div>
      </section>
    </div>
  );
};

