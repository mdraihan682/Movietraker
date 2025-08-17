import React, { useState } from 'react';
import { Link, Navigate } from 'react-router-dom';
import { Heart, Trash2, Calendar, Grid, List, Search, Filter, SortAsc, SortDesc } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent } from '@/components/ui/card';
import { useAuth } from '../contexts/AuthContext';
import { useWatchlist } from '../contexts/WatchlistContext';

export const Watchlist = () => {
  const [searchQuery, setSearchQuery] = useState('');
  const [viewMode, setViewMode] = useState('grid');
  const [sortBy, setSortBy] = useState('addedAt');
  const [sortOrder, setSortOrder] = useState('desc');
  const { user } = useAuth();
  const { watchlist, removeFromWatchlist, clearWatchlist } = useWatchlist();

  // Redirect if not logged in
  if (!user) {
    return <Navigate to="/login" replace />;
  }

  // Filter and sort watchlist
  const filteredAndSortedWatchlist = watchlist
    .filter(movie => 
      movie.Title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      movie.Year.includes(searchQuery)
    )
    .sort((a, b) => {
      let aValue, bValue;
      
      switch (sortBy) {
        case 'title':
          aValue = a.Title.toLowerCase();
          bValue = b.Title.toLowerCase();
          break;
        case 'year':
          aValue = parseInt(a.Year);
          bValue = parseInt(b.Year);
          break;
        case 'addedAt':
        default:
          aValue = new Date(a.addedAt);
          bValue = new Date(b.addedAt);
          break;
      }

      if (sortOrder === 'asc') {
        return aValue > bValue ? 1 : -1;
      } else {
        return aValue < bValue ? 1 : -1;
      }
    });

  const handleRemove = (movieId) => {
    removeFromWatchlist(movieId);
  };

  const handleClearAll = () => {
    if (window.confirm('Are you sure you want to clear your entire watchlist?')) {
      clearWatchlist();
    }
  };

  const toggleSort = (field) => {
    if (sortBy === field) {
      setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc');
    } else {
      setSortBy(field);
      setSortOrder('desc');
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
            <Button
              size="sm"
              variant="destructive"
              onClick={() => handleRemove(movie.imdbID)}
              className="bg-destructive/80 backdrop-blur-sm hover:bg-destructive"
            >
              <Trash2 className="h-4 w-4" />
            </Button>
          </div>
        </div>
        <div className="absolute top-2 right-2 bg-primary text-primary-foreground rounded-full p-1">
          <Heart className="h-4 w-4 fill-current" />
        </div>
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
        <div className="text-xs text-muted-foreground mt-1">
          Added {new Date(movie.addedAt).toLocaleDateString()}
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
            <div className="absolute top-1 right-1 bg-primary text-primary-foreground rounded-full p-1">
              <Heart className="h-3 w-3 fill-current" />
            </div>
          </div>
          <div className="flex-1 min-w-0">
            <h3 className="font-semibold text-lg mb-1 line-clamp-2">{movie.Title}</h3>
            <div className="flex items-center space-x-4 text-sm text-muted-foreground mb-2">
              <span className="flex items-center">
                <Calendar className="h-4 w-4 mr-1" />
                {movie.Year}
              </span>
              <span className="capitalize">{movie.Type}</span>
            </div>
            <div className="text-sm text-muted-foreground mb-3">
              Added on {new Date(movie.addedAt).toLocaleDateString()}
            </div>
            <div className="flex space-x-2">
              <Button asChild size="sm">
                <Link to={`/movie/${movie.imdbID}`}>View Details</Link>
              </Button>
              <Button
                size="sm"
                variant="destructive"
                onClick={() => handleRemove(movie.imdbID)}
              >
                <Trash2 className="h-4 w-4 mr-1" />
                Remove
              </Button>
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
          <h1 className="text-3xl font-bold flex items-center">
            <Heart className="h-8 w-8 mr-3 text-primary fill-current" />
            My Watchlist
          </h1>
          <p className="text-muted-foreground">
            {watchlist.length} {watchlist.length === 1 ? 'movie' : 'movies'} saved
          </p>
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

      {/* Controls */}
      {watchlist.length > 0 && (
        <Card>
          <CardContent className="p-6">
            <div className="flex flex-col md:flex-row gap-4">
              {/* Search */}
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  type="text"
                  placeholder="Search your watchlist..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-10"
                />
              </div>

              {/* Sort Controls */}
              <div className="flex space-x-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => toggleSort('addedAt')}
                  className={sortBy === 'addedAt' ? 'bg-primary/10' : ''}
                >
                  Date Added
                  {sortBy === 'addedAt' && (
                    sortOrder === 'asc' ? <SortAsc className="h-4 w-4 ml-1" /> : <SortDesc className="h-4 w-4 ml-1" />
                  )}
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => toggleSort('title')}
                  className={sortBy === 'title' ? 'bg-primary/10' : ''}
                >
                  Title
                  {sortBy === 'title' && (
                    sortOrder === 'asc' ? <SortAsc className="h-4 w-4 ml-1" /> : <SortDesc className="h-4 w-4 ml-1" />
                  )}
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => toggleSort('year')}
                  className={sortBy === 'year' ? 'bg-primary/10' : ''}
                >
                  Year
                  {sortBy === 'year' && (
                    sortOrder === 'asc' ? <SortAsc className="h-4 w-4 ml-1" /> : <SortDesc className="h-4 w-4 ml-1" />
                  )}
                </Button>
              </div>

              {/* Clear All */}
              {watchlist.length > 0 && (
                <Button
                  variant="destructive"
                  size="sm"
                  onClick={handleClearAll}
                >
                  Clear All
                </Button>
              )}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Empty State */}
      {watchlist.length === 0 && (
        <Card>
          <CardContent className="p-12 text-center">
            <Heart className="h-16 w-16 text-muted-foreground mx-auto mb-4" />
            <h3 className="text-xl font-semibold mb-2">Your watchlist is empty</h3>
            <p className="text-muted-foreground mb-6">
              Start building your movie collection by browsing and adding movies you want to watch.
            </p>
            <Button asChild>
              <Link to="/catalog">Browse Movies</Link>
            </Button>
          </CardContent>
        </Card>
      )}

      {/* No Search Results */}
      {watchlist.length > 0 && filteredAndSortedWatchlist.length === 0 && searchQuery && (
        <Card>
          <CardContent className="p-8 text-center">
            <Search className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
            <h3 className="font-semibold mb-2">No movies found</h3>
            <p className="text-muted-foreground">
              No movies in your watchlist match "{searchQuery}".
            </p>
          </CardContent>
        </Card>
      )}

      {/* Movies Grid/List */}
      {filteredAndSortedWatchlist.length > 0 && (
        <div className={
          viewMode === 'grid' 
            ? 'grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4'
            : 'space-y-4'
        }>
          {filteredAndSortedWatchlist.map((movie) => 
            viewMode === 'grid' 
              ? <MovieGridCard key={movie.imdbID} movie={movie} />
              : <MovieListCard key={movie.imdbID} movie={movie} />
          )}
        </div>
      )}

      {/* Stats */}
      {watchlist.length > 0 && (
        <Card>
          <CardContent className="p-6">
            <h3 className="font-semibold mb-4">Watchlist Statistics</h3>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-center">
              <div>
                <div className="text-2xl font-bold text-primary">{watchlist.length}</div>
                <div className="text-sm text-muted-foreground">Total Movies</div>
              </div>
              <div>
                <div className="text-2xl font-bold text-primary">
                  {new Set(watchlist.map(m => m.Year)).size}
                </div>
                <div className="text-sm text-muted-foreground">Different Years</div>
              </div>
              <div>
                <div className="text-2xl font-bold text-primary">
                  {watchlist.filter(m => m.Type === 'movie').length}
                </div>
                <div className="text-sm text-muted-foreground">Movies</div>
              </div>
              <div>
                <div className="text-2xl font-bold text-primary">
                  {watchlist.filter(m => m.Type === 'series').length}
                </div>
                <div className="text-sm text-muted-foreground">Series</div>
              </div>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
};

