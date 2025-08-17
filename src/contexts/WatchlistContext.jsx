import React, { createContext, useContext, useState, useEffect } from 'react';
import { useAuth } from './AuthContext';

const WatchlistContext = createContext();

export const useWatchlist = () => {
  const context = useContext(WatchlistContext);
  if (!context) {
    throw new Error('useWatchlist must be used within a WatchlistProvider');
  }
  return context;
};

export const WatchlistProvider = ({ children }) => {
  const [watchlist, setWatchlist] = useState([]);
  const { user } = useAuth();

  useEffect(() => {
    if (user) {
      // Load user's watchlist from localStorage
      const savedWatchlist = localStorage.getItem(`movieTracker_watchlist_${user.id}`);
      if (savedWatchlist) {
        setWatchlist(JSON.parse(savedWatchlist));
      }
    } else {
      setWatchlist([]);
    }
  }, [user]);

  const saveWatchlist = (newWatchlist) => {
    if (user) {
      localStorage.setItem(`movieTracker_watchlist_${user.id}`, JSON.stringify(newWatchlist));
    }
  };

  const addToWatchlist = (movie) => {
    if (!user) return false;
    
    const isAlreadyInWatchlist = watchlist.some(item => item.imdbID === movie.imdbID);
    if (isAlreadyInWatchlist) return false;

    const newWatchlist = [...watchlist, { ...movie, addedAt: new Date().toISOString() }];
    setWatchlist(newWatchlist);
    saveWatchlist(newWatchlist);
    return true;
  };

  const removeFromWatchlist = (movieId) => {
    if (!user) return;
    
    const newWatchlist = watchlist.filter(item => item.imdbID !== movieId);
    setWatchlist(newWatchlist);
    saveWatchlist(newWatchlist);
  };

  const isInWatchlist = (movieId) => {
    return watchlist.some(item => item.imdbID === movieId);
  };

  const clearWatchlist = () => {
    setWatchlist([]);
    if (user) {
      localStorage.removeItem(`movieTracker_watchlist_${user.id}`);
    }
  };

  const value = {
    watchlist,
    addToWatchlist,
    removeFromWatchlist,
    isInWatchlist,
    clearWatchlist
  };

  return (
    <WatchlistContext.Provider value={value}>
      {children}
    </WatchlistContext.Provider>
  );
};

