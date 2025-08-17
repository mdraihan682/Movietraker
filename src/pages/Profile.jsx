import React, { useState } from 'react';
import { Navigate, Link } from 'react-router-dom';
import { User, Heart, Calendar, Film, Settings, LogOut, Edit2, Save, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { useAuth } from '../contexts/AuthContext';
import { useWatchlist } from '../contexts/WatchlistContext';

export const Profile = () => {
  const { user, logout } = useAuth();
  const { watchlist } = useWatchlist();
  const [isEditing, setIsEditing] = useState(false);
  const [editedName, setEditedName] = useState(user?.name || '');

  // Redirect if not logged in
  if (!user) {
    return <Navigate to="/login" replace />;
  }

  const handleSave = () => {
    // In a real app, this would update the user's profile via API
    // For demo purposes, we'll just update localStorage
    const updatedUser = { ...user, name: editedName };
    localStorage.setItem('movieTracker_user', JSON.stringify(updatedUser));
    
    // Update the auth context (in a real app, this would be handled by the API response)
    window.location.reload();
  };

  const handleCancel = () => {
    setEditedName(user.name);
    setIsEditing(false);
  };

  const handleLogout = () => {
    logout();
  };

  // Calculate user stats
  const totalMovies = watchlist.length;
  const moviesByYear = watchlist.reduce((acc, movie) => {
    acc[movie.Year] = (acc[movie.Year] || 0) + 1;
    return acc;
  }, {});
  const favoriteYear = Object.keys(moviesByYear).reduce((a, b) => 
    moviesByYear[a] > moviesByYear[b] ? a : b, 
    Object.keys(moviesByYear)[0]
  );
  const movieTypes = watchlist.reduce((acc, movie) => {
    acc[movie.Type] = (acc[movie.Type] || 0) + 1;
    return acc;
  }, {});

  const recentMovies = watchlist
    .sort((a, b) => new Date(b.addedAt) - new Date(a.addedAt))
    .slice(0, 6);

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Profile Header */}
      <Card>
        <CardContent className="p-8">
          <div className="flex flex-col md:flex-row items-center md:items-start space-y-4 md:space-y-0 md:space-x-6">
            {/* Avatar */}
            <div className="relative">
              <img
                src={user.avatar}
                alt={user.name}
                className="w-24 h-24 rounded-full border-4 border-primary/20"
              />
              <div className="absolute -bottom-2 -right-2 bg-primary text-primary-foreground rounded-full p-2">
                <User className="h-4 w-4" />
              </div>
            </div>

            {/* User Info */}
            <div className="flex-1 text-center md:text-left">
              {isEditing ? (
                <div className="space-y-3">
                  <Input
                    value={editedName}
                    onChange={(e) => setEditedName(e.target.value)}
                    className="text-2xl font-bold text-center md:text-left"
                    placeholder="Enter your name"
                  />
                  <div className="flex justify-center md:justify-start space-x-2">
                    <Button size="sm" onClick={handleSave}>
                      <Save className="h-4 w-4 mr-1" />
                      Save
                    </Button>
                    <Button size="sm" variant="outline" onClick={handleCancel}>
                      <X className="h-4 w-4 mr-1" />
                      Cancel
                    </Button>
                  </div>
                </div>
              ) : (
                <div>
                  <div className="flex items-center justify-center md:justify-start space-x-2 mb-2">
                    <h1 className="text-2xl font-bold">{user.name}</h1>
                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={() => setIsEditing(true)}
                    >
                      <Edit2 className="h-4 w-4" />
                    </Button>
                  </div>
                  <p className="text-muted-foreground mb-4">{user.email}</p>
                  <div className="flex flex-wrap justify-center md:justify-start gap-2">
                    <span className="bg-primary/10 text-primary px-3 py-1 rounded-full text-sm">
                      Movie Enthusiast
                    </span>
                    <span className="bg-secondary text-secondary-foreground px-3 py-1 rounded-full text-sm">
                      Member since {new Date(user.id).toLocaleDateString()}
                    </span>
                  </div>
                </div>
              )}
            </div>

            {/* Actions */}
            <div className="flex space-x-2">
              <Button variant="outline" onClick={handleLogout}>
                <LogOut className="h-4 w-4 mr-2" />
                Logout
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-6 text-center">
            <div className="text-2xl font-bold text-primary mb-1">{totalMovies}</div>
            <div className="text-sm text-muted-foreground">Movies in Watchlist</div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-6 text-center">
            <div className="text-2xl font-bold text-primary mb-1">
              {Object.keys(moviesByYear).length || 0}
            </div>
            <div className="text-sm text-muted-foreground">Different Years</div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-6 text-center">
            <div className="text-2xl font-bold text-primary mb-1">
              {movieTypes.movie || 0}
            </div>
            <div className="text-sm text-muted-foreground">Movies</div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-6 text-center">
            <div className="text-2xl font-bold text-primary mb-1">
              {movieTypes.series || 0}
            </div>
            <div className="text-sm text-muted-foreground">TV Series</div>
          </CardContent>
        </Card>
      </div>

      {/* Watchlist Overview */}
      <div className="grid md:grid-cols-2 gap-6">
        {/* Recent Additions */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center">
              <Heart className="h-5 w-5 mr-2 text-primary" />
              Recent Additions
            </CardTitle>
          </CardHeader>
          <CardContent>
            {recentMovies.length > 0 ? (
              <div className="space-y-3">
                {recentMovies.map((movie) => (
                  <div key={movie.imdbID} className="flex items-center space-x-3">
                    <img
                      src={movie.Poster !== 'N/A' ? movie.Poster : '/api/placeholder/40/60'}
                      alt={movie.Title}
                      className="w-10 h-14 object-cover rounded"
                    />
                    <div className="flex-1 min-w-0">
                      <Link
                        to={`/movie/${movie.imdbID}`}
                        className="font-medium text-sm hover:text-primary line-clamp-1"
                      >
                        {movie.Title}
                      </Link>
                      <p className="text-xs text-muted-foreground">
                        {movie.Year} • Added {new Date(movie.addedAt).toLocaleDateString()}
                      </p>
                    </div>
                  </div>
                ))}
                <Button variant="outline" size="sm" asChild className="w-full mt-4">
                  <Link to="/watchlist">View All</Link>
                </Button>
              </div>
            ) : (
              <div className="text-center py-8">
                <Heart className="h-12 w-12 text-muted-foreground mx-auto mb-2" />
                <p className="text-muted-foreground">No movies in watchlist yet</p>
                <Button asChild size="sm" className="mt-2">
                  <Link to="/catalog">Browse Movies</Link>
                </Button>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Preferences */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center">
              <Settings className="h-5 w-5 mr-2 text-primary" />
              Your Preferences
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {favoriteYear && (
              <div>
                <h4 className="font-medium mb-2">Favorite Year</h4>
                <div className="flex items-center space-x-2">
                  <Calendar className="h-4 w-4 text-muted-foreground" />
                  <span className="text-sm">{favoriteYear}</span>
                  <span className="text-xs text-muted-foreground">
                    ({moviesByYear[favoriteYear]} movies)
                  </span>
                </div>
              </div>
            )}

            <div>
              <h4 className="font-medium mb-2">Content Types</h4>
              <div className="space-y-1">
                {Object.entries(movieTypes).map(([type, count]) => (
                  <div key={type} className="flex items-center justify-between text-sm">
                    <span className="capitalize">{type}s</span>
                    <span className="text-muted-foreground">{count}</span>
                  </div>
                ))}
              </div>
            </div>

            <div>
              <h4 className="font-medium mb-2">Account</h4>
              <div className="space-y-2 text-sm">
                <div className="flex items-center justify-between">
                  <span>Email</span>
                  <span className="text-muted-foreground">{user.email}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span>Member since</span>
                  <span className="text-muted-foreground">
                    {new Date(user.id).toLocaleDateString()}
                  </span>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Quick Actions */}
      <Card>
        <CardHeader>
          <CardTitle>Quick Actions</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <Button variant="outline" asChild>
              <Link to="/catalog">
                <Film className="h-4 w-4 mr-2" />
                Browse Movies
              </Link>
            </Button>
            <Button variant="outline" asChild>
              <Link to="/watchlist">
                <Heart className="h-4 w-4 mr-2" />
                My Watchlist
              </Link>
            </Button>
            <Button variant="outline" asChild>
              <Link to="/search">
                <Film className="h-4 w-4 mr-2" />
                Search Movies
              </Link>
            </Button>
            <Button variant="outline" onClick={handleLogout}>
              <LogOut className="h-4 w-4 mr-2" />
              Sign Out
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

