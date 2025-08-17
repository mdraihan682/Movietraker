import React, { useState, useEffect } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import { Search, Heart, Calendar, Grid, List, ChevronLeft, ChevronRight } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent } from '@/components/ui/card';
import { movieApi } from '../services/movieApi';
import { useAuth } from '../contexts/AuthContext';
import { useWatchlist } from '../contexts/WatchlistContext';

export const SearchResults = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const [movies, setMovies] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [totalResults, setTotalResults] = useState(0);
  const [viewMode, setViewMode] = useState('grid');
  const [searchQuery, setSearchQuery] = useState('');
  const { user } = useAuth();
  const { addToWatchlist, isInWatchlist } = useWatchlist();

  const query = searchParams.get('q') || '';
  const moviesPerPage = 10;
  const totalPages = Math.ceil(totalResults / moviesPerPage);

  useEffect(() => {
    setSearchQuery(query);
    if (query) {
      handleSearch(query, 1);
    }
  }, [query]);

  const handleSearch = async (searchTerm, page = 1) => {
    if (!searchTerm.trim()) return;
    
    setLoading(true);
    setError('');
    
    try {
      const result = await movieApi.searchMovies(searchTerm, page);
      if (result.error) {
        setError(result.error);
        setMovies([]);
        setTotalResults(0);
      } else {
        setMovies(result.movies);
        setTotalResults(result.totalResults);
        setCurrentPage(page);
      }
    } catch (error) {
      setError('Failed to search movies. Please try again.');
      setMovies([]);
      setTotalResults(0);
    } finally {
      setLoading(false);
    }
  };

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      setSearchParams({ q: searchQuery.trim() });
    }
  };

  const handlePageChange = (newPage) => {
    if (newPage >= 1 && newPage <= totalPages) {
      handleSearch(query, newPage);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const handleAddToWatchlist = (movie) => {
    if (user) {
      addToWatchlist(movie);
    }
  };

  const MovieGridCard = ({ movie }) => (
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
              <Link to={`/movie/${movie.imdbID}`}>View Details</Link>
            </Button>
            {user && !isInWatchlist(movie.imdbID) && (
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
        {user && isInWatchlist(movie.imdbID) && (
          <div className="absolute top-2 right-2 bg-primary text-primary-foreground rounded-full p-1">
            <Heart className="h-4 w-4 fill-current" />
          </div>
        )}
      </div>
      <CardContent className="p-4">
        <h3 className="font-semibold text-sm mb-2 line-clamp-2">{movie.Title}</h3>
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

  const MovieListCard = ({ movie }) => (
    <Card className="group hover:shadow-md transition-all duration-300">
      <CardContent className="p-4">
        <div className="flex space-x-4">
          <div className="relative w-20 h-28 flex-shrink-0 overflow-hidden rounded-md">
            <img
              src={movie.Poster !== 'N/A' ? movie.Poster : '/api/placeholder/80/120'}
              alt={movie.Title}
              className="w-full h-full object-cover"
            />
            {user && isInWatchlist(movie.imdbID) && (
              <div className="absolute top-1 right-1 bg-primary text-primary-foreground rounded-full p-1">
                <Heart className="h-3 w-3 fill-current" />
              </div>
            )}
          </div>
          <div className="flex-1 min-w-0">
            <h3 className="font-semibold text-lg mb-1 line-clamp-2">{movie.Title}</h3>
            <div className="flex items-center space-x-4 text-sm text-muted-foreground mb-3">
              <span className="flex items-center">
                <Calendar className="h-4 w-4 mr-1" />
                {movie.Year}
              </span>
              <span className="capitalize">{movie.Type}</span>
            </div>
            <div className="flex space-x-2">
              <Button asChild size="sm">
                <Link to={`/movie/${movie.imdbID}`}>View Details</Link>
              </Button>
              {user && !isInWatchlist(movie.imdbID) && (
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => handleAddToWatchlist(movie)}
                >
                  <Heart className="h-4 w-4 mr-1" />
                  Add to Watchlist
                </Button>
              )}
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold">Search Results</h1>
          {query && (
            <p className="text-muted-foreground">
              Results for "{query}"
              {totalResults > 0 && ` (${totalResults} found)`}
            </p>
          )}
        </div>
        <div className="flex items-center space-x-2">
          <Button
            variant={viewMode === 'grid' ? 'default' : 'outline'}
            size="sm"
            onClick={() => setViewMode('grid')}
          >
            <Grid className="h-4 w-4" />
          </Button>
          <Button
            variant={viewMode === 'list' ? 'default' : 'outline'}
            size="sm"
            onClick={() => setViewMode('list')}
          >
            <List className="h-4 w-4" />
          </Button>
        </div>
      </div>

      {/* Search Bar */}
      <Card>
        <CardContent className="p-6">
          <form onSubmit={handleSearchSubmit} className="flex space-x-4">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                type="text"
                placeholder="Search for movies, actors, directors..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10"
              />
            </div>
            <Button type="submit" disabled={loading}>
              {loading ? 'Searching...' : 'Search'}
            </Button>
          </form>
        </CardContent>
      </Card>

      {/* Results Info */}
      {totalResults > 0 && (
        <div className="flex items-center justify-between">
          <p className="text-muted-foreground">
            Showing {movies.length} of {totalResults} results
          </p>
          <div className="text-sm text-muted-foreground">
            Page {currentPage} of {totalPages}
          </div>
        </div>
      )}

      {/* Error Message */}
      {error && (
        <Card className="border-destructive">
          <CardContent className="p-6">
            <p className="text-destructive">{error}</p>
          </CardContent>
        </Card>
      )}

      {/* Loading State */}
      {loading && (
        <div className="flex items-center justify-center py-12">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
        </div>
      )}

      {/* Movies Grid/List */}
      {!loading && movies.length > 0 && (
        <div className={
          viewMode === 'grid' 
            ? 'grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4'
            : 'space-y-4'
        }>
          {movies.map((movie) => 
            viewMode === 'grid' 
              ? <MovieGridCard key={movie.imdbID} movie={movie} />
              : <MovieListCard key={movie.imdbID} movie={movie} />
          )}
        </div>
      )}

      {/* No Results */}
      {!loading && movies.length === 0 && !error && query && (
        <Card>
          <CardContent className="p-12 text-center">
            <Search className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
            <h3 className="font-semibold mb-2">No movies found</h3>
            <p className="text-muted-foreground mb-4">
              No movies found for "{query}". Try searching with different keywords or check your spelling.
            </p>
            <Button asChild>
              <Link to="/catalog">Browse All Movies</Link>
            </Button>
          </CardContent>
        </Card>
      )}

      {/* No Query */}
      {!query && (
        <Card>
          <CardContent className="p-12 text-center">
            <Search className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
            <h3 className="font-semibold mb-2">Start Your Search</h3>
            <p className="text-muted-foreground mb-4">
              Enter a movie title, actor name, or director to find what you're looking for.
            </p>
            <Button asChild>
              <Link to="/catalog">Browse Popular Movies</Link>
            </Button>
          </CardContent>
        </Card>
      )}

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex items-center justify-center space-x-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() => handlePageChange(currentPage - 1)}
            disabled={currentPage === 1}
          >
            <ChevronLeft className="h-4 w-4" />
            Previous
          </Button>
          
          <div className="flex items-center space-x-1">
            {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
              let pageNum;
              if (totalPages <= 5) {
                pageNum = i + 1;
              } else if (currentPage <= 3) {
                pageNum = i + 1;
              } else if (currentPage >= totalPages - 2) {
                pageNum = totalPages - 4 + i;
              } else {
                pageNum = currentPage - 2 + i;
              }
              
              return (
                <Button
                  key={pageNum}
                  variant={currentPage === pageNum ? 'default' : 'outline'}
                  size="sm"
                  onClick={() => handlePageChange(pageNum)}
                  className="w-10"
                >
                  {pageNum}
                </Button>
              );
            })}
          </div>

          <Button
            variant="outline"
            size="sm"
            onClick={() => handlePageChange(currentPage + 1)}
            disabled={currentPage === totalPages}
          >
            Next
            <ChevronRight className="h-4 w-4" />
          </Button>
        </div>
      )}
    </div>
  );
};

