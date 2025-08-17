import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { ArrowLeft, Heart, Star, Calendar, Clock, Users, Award, Play, Share2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { movieApi } from '../services/movieApi';
import { useAuth } from '../contexts/AuthContext';
import { useWatchlist } from '../contexts/WatchlistContext';

export const MovieDetails = () => {
  const { id } = useParams();
  const [movie, setMovie] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const { user } = useAuth();
  const { addToWatchlist, removeFromWatchlist, isInWatchlist } = useWatchlist();

  useEffect(() => {
    const fetchMovieDetails = async () => {
      try {
        setLoading(true);
        const movieData = await movieApi.getMovieDetails(id);
        setMovie(movieData);
      } catch (error) {
        setError(error.message || 'Failed to load movie details');
      } finally {
        setLoading(false);
      }
    };

    if (id) {
      fetchMovieDetails();
    }
  }, [id]);

  const handleWatchlistToggle = () => {
    if (!user) return;
    
    if (isInWatchlist(movie.imdbID)) {
      removeFromWatchlist(movie.imdbID);
    } else {
      addToWatchlist({
        imdbID: movie.imdbID,
        Title: movie.Title,
        Year: movie.Year,
        Poster: movie.Poster,
        Type: movie.Type
      });
    }
  };

  const handleShare = async () => {
    if (navigator.share) {
      try {
        await navigator.share({
          title: movie.Title,
          text: `Check out ${movie.Title} (${movie.Year}) on MovieTracker`,
          url: window.location.href
        });
      } catch (error) {
        console.log('Sharing failed:', error);
      }
    } else {
      // Fallback: copy to clipboard
      navigator.clipboard.writeText(window.location.href);
      // You could show a toast notification here
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="max-w-2xl mx-auto">
        <Card className="border-destructive">
          <CardContent className="p-8 text-center">
            <h2 className="text-xl font-semibold mb-2 text-destructive">Error Loading Movie</h2>
            <p className="text-muted-foreground mb-4">{error}</p>
            <Button asChild>
              <Link to="/catalog">Back to Catalog</Link>
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (!movie) return null;

  const getRatingColor = (rating) => {
    const numRating = parseFloat(rating);
    if (numRating >= 8) return 'text-green-500';
    if (numRating >= 6) return 'text-yellow-500';
    return 'text-red-500';
  };

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      {/* Back Button */}
      <Button variant="ghost" asChild className="mb-4">
        <Link to="/catalog">
          <ArrowLeft className="h-4 w-4 mr-2" />
          Back to Catalog
        </Link>
      </Button>

      {/* Movie Header */}
      <div className="grid md:grid-cols-3 gap-8">
        {/* Poster */}
        <div className="md:col-span-1">
          <div className="relative aspect-[2/3] overflow-hidden rounded-lg shadow-lg">
            <img
              src={movie.Poster !== 'N/A' ? movie.Poster : '/api/placeholder/400/600'}
              alt={movie.Title}
              className="w-full h-full object-cover"
            />
          </div>
        </div>

        {/* Movie Info */}
        <div className="md:col-span-2 space-y-6">
          <div>
            <h1 className="text-3xl md:text-4xl font-bold mb-2">{movie.Title}</h1>
            <div className="flex flex-wrap items-center gap-4 text-muted-foreground mb-4">
              <span className="flex items-center">
                <Calendar className="h-4 w-4 mr-1" />
                {movie.Year}
              </span>
              <span className="flex items-center">
                <Clock className="h-4 w-4 mr-1" />
                {movie.Runtime}
              </span>
              <span className="capitalize">{movie.Type}</span>
              {movie.Rated && movie.Rated !== 'N/A' && (
                <span className="bg-primary/10 text-primary px-2 py-1 rounded text-sm">
                  {movie.Rated}
                </span>
              )}
            </div>

            {/* Genres */}
            {movie.Genre && movie.Genre !== 'N/A' && (
              <div className="flex flex-wrap gap-2 mb-4">
                {movie.Genre.split(', ').map((genre) => (
                  <span
                    key={genre}
                    className="bg-secondary text-secondary-foreground px-3 py-1 rounded-full text-sm"
                  >
                    {genre}
                  </span>
                ))}
              </div>
            )}

            {/* Ratings */}
            <div className="flex flex-wrap items-center gap-6 mb-6">
              {movie.imdbRating && movie.imdbRating !== 'N/A' && (
                <div className="flex items-center space-x-2">
                  <Star className={`h-5 w-5 ${getRatingColor(movie.imdbRating)}`} />
                  <span className="font-semibold">{movie.imdbRating}/10</span>
                  <span className="text-muted-foreground text-sm">IMDb</span>
                </div>
              )}
              {movie.Metascore && movie.Metascore !== 'N/A' && (
                <div className="flex items-center space-x-2">
                  <div className={`w-8 h-8 rounded flex items-center justify-center text-xs font-bold ${
                    parseInt(movie.Metascore) >= 70 ? 'bg-green-500 text-white' :
                    parseInt(movie.Metascore) >= 50 ? 'bg-yellow-500 text-black' :
                    'bg-red-500 text-white'
                  }`}>
                    {movie.Metascore}
                  </div>
                  <span className="text-muted-foreground text-sm">Metascore</span>
                </div>
              )}
            </div>

            {/* Action Buttons */}
            <div className="flex flex-wrap gap-3">
              {user && (
                <Button
                  onClick={handleWatchlistToggle}
                  variant={isInWatchlist(movie.imdbID) ? 'default' : 'outline'}
                  className="flex items-center space-x-2"
                >
                  <Heart className={`h-4 w-4 ${isInWatchlist(movie.imdbID) ? 'fill-current' : ''}`} />
                  <span>
                    {isInWatchlist(movie.imdbID) ? 'In Watchlist' : 'Add to Watchlist'}
                  </span>
                </Button>
              )}
              <Button variant="outline" onClick={handleShare}>
                <Share2 className="h-4 w-4 mr-2" />
                Share
              </Button>
            </div>
          </div>
        </div>
      </div>

      {/* Plot */}
      {movie.Plot && movie.Plot !== 'N/A' && (
        <Card>
          <CardHeader>
            <CardTitle>Plot</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-muted-foreground leading-relaxed">{movie.Plot}</p>
          </CardContent>
        </Card>
      )}

      {/* Cast & Crew */}
      <div className="grid md:grid-cols-2 gap-6">
        {movie.Director && movie.Director !== 'N/A' && (
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <Users className="h-5 w-5 mr-2" />
                Director
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-muted-foreground">{movie.Director}</p>
            </CardContent>
          </Card>
        )}

        {movie.Writer && movie.Writer !== 'N/A' && (
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <Users className="h-5 w-5 mr-2" />
                Writer
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-muted-foreground">{movie.Writer}</p>
            </CardContent>
          </Card>
        )}
      </div>

      {/* Cast */}
      {movie.Actors && movie.Actors !== 'N/A' && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center">
              <Users className="h-5 w-5 mr-2" />
              Cast
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex flex-wrap gap-2">
              {movie.Actors.split(', ').map((actor) => (
                <span
                  key={actor}
                  className="bg-secondary text-secondary-foreground px-3 py-2 rounded-lg"
                >
                  {actor}
                </span>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Awards */}
      {movie.Awards && movie.Awards !== 'N/A' && movie.Awards !== 'N/A' && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center">
              <Award className="h-5 w-5 mr-2" />
              Awards & Nominations
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-muted-foreground">{movie.Awards}</p>
          </CardContent>
        </Card>
      )}

      {/* Additional Info */}
      <div className="grid md:grid-cols-3 gap-6">
        {movie.Country && movie.Country !== 'N/A' && (
          <Card>
            <CardHeader>
              <CardTitle>Country</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-muted-foreground">{movie.Country}</p>
            </CardContent>
          </Card>
        )}

        {movie.Language && movie.Language !== 'N/A' && (
          <Card>
            <CardHeader>
              <CardTitle>Language</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-muted-foreground">{movie.Language}</p>
            </CardContent>
          </Card>
        )}

        {movie.BoxOffice && movie.BoxOffice !== 'N/A' && (
          <Card>
            <CardHeader>
              <CardTitle>Box Office</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-muted-foreground">{movie.BoxOffice}</p>
            </CardContent>
          </Card>
        )}
      </div>

      {/* Call to Action */}
      {!user && (
        <Card className="bg-primary/5 border-primary/20">
          <CardContent className="p-8 text-center">
            <h3 className="text-xl font-semibold mb-2">Want to save this movie?</h3>
            <p className="text-muted-foreground mb-4">
              Create an account to add movies to your personal watchlist and track what you want to watch.
            </p>
            <div className="flex justify-center space-x-4">
              <Button asChild>
                <Link to="/register">Sign Up</Link>
              </Button>
              <Button variant="outline" asChild>
                <Link to="/login">Login</Link>
              </Button>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
};

