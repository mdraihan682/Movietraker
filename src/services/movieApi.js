// OMDB API service with fallback to mock data
const API_KEY = 'b9a5d8c7'; // Demo OMDB API key
const BASE_URL = 'https://www.omdbapi.com/';

// Mock data for when API is unavailable
const mockMovies = [
  {
    Title: "The Dark Knight",
    Year: "2008",
    imdbID: "tt0468569",
    Type: "movie",
    Poster: "https://m.media-amazon.com/images/M/MV5BMTMxNTMwODM0NF5BMl5BanBnXkFtZTcwODAyMTk2Mw@@._V1_SX300.jpg"
  },
  {
    Title: "Inception",
    Year: "2010",
    imdbID: "tt1375666",
    Type: "movie",
    Poster: "https://m.media-amazon.com/images/M/MV5BMjAxMzY3NjcxNF5BMl5BanBnXkFtZTcwNTI5OTM0Mw@@._V1_SX300.jpg"
  },
  {
    Title: "Interstellar",
    Year: "2014",
    imdbID: "tt0816692",
    Type: "movie",
    Poster: "https://m.media-amazon.com/images/M/MV5BZjdkOTU3MDktN2IxOS00OGEyLWFmMjktY2FiMmZkNWIyODZiXkEyXkFqcGdeQXVyMTMxODk2OTU@._V1_SX300.jpg"
  },
  {
    Title: "The Matrix",
    Year: "1999",
    imdbID: "tt0133093",
    Type: "movie",
    Poster: "https://m.media-amazon.com/images/M/MV5BNzQzOTk3OTAtNDQ0Zi00ZTVkLWI0MTEtMDllZjNkYzNjNTc4L2ltYWdlXkEyXkFqcGdeQXVyNjU0OTQ0OTY@._V1_SX300.jpg"
  },
  {
    Title: "Pulp Fiction",
    Year: "1994",
    imdbID: "tt0110912",
    Type: "movie",
    Poster: "https://m.media-amazon.com/images/M/MV5BNGNhMDIzZTUtNTBlZi00MTRlLWFjM2ItYzViMjE3YzI5MjljXkEyXkFqcGdeQXVyNzkwMjQ5NzM@._V1_SX300.jpg"
  },
  {
    Title: "The Shawshank Redemption",
    Year: "1994",
    imdbID: "tt0111161",
    Type: "movie",
    Poster: "https://m.media-amazon.com/images/M/MV5BNDE3ODcxYzMtY2YzZC00NmNlLWJiNDMtZDViZWM2MzIxZDYwXkEyXkFqcGdeQXVyNjAwNDUxODI@._V1_SX300.jpg"
  },
  {
    Title: "Forrest Gump",
    Year: "1994",
    imdbID: "tt0109830",
    Type: "movie",
    Poster: "https://m.media-amazon.com/images/M/MV5BNWIwODRlZTUtY2U3ZS00Yzg1LWJhNzYtMmZiYmEyNmU1NjMzXkEyXkFqcGdeQXVyMTQxNzMzNDI@._V1_SX300.jpg"
  },
  {
    Title: "The Godfather",
    Year: "1972",
    imdbID: "tt0068646",
    Type: "movie",
    Poster: "https://m.media-amazon.com/images/M/MV5BM2MyNjYxNmUtYTAwNi00MTYxLWJmNWYtYzZlODY3ZTk3OTFlXkEyXkFqcGdeQXVyNzkwMjQ5NzM@._V1_SX300.jpg"
  }
];

// Mock movie details
const mockMovieDetails = {
  "tt0468569": {
    Title: "The Dark Knight",
    Year: "2008",
    Rated: "PG-13",
    Released: "18 Jul 2008",
    Runtime: "152 min",
    Genre: "Action, Crime, Drama",
    Director: "Christopher Nolan",
    Writer: "Jonathan Nolan, Christopher Nolan, David S. Goyer",
    Actors: "Christian Bale, Heath Ledger, Aaron Eckhart",
    Plot: "When the menace known as the Joker wreaks havoc and chaos on the people of Gotham, Batman must accept one of the greatest psychological and physical tests of his ability to fight injustice.",
    Language: "English, Mandarin",
    Country: "United States, United Kingdom",
    Awards: "Won 2 Oscars. 159 wins & 163 nominations total",
    Poster: "https://m.media-amazon.com/images/M/MV5BMTMxNTMwODM0NF5BMl5BanBnXkFtZTcwODAyMTk2Mw@@._V1_SX300.jpg",
    Metascore: "84",
    imdbRating: "9.0",
    imdbVotes: "2,758,796",
    imdbID: "tt0468569",
    Type: "movie",
    BoxOffice: "$534,858,444",
    Response: "True"
  },
  "tt1375666": {
    Title: "Inception",
    Year: "2010",
    Rated: "PG-13",
    Released: "16 Jul 2010",
    Runtime: "148 min",
    Genre: "Action, Sci-Fi, Thriller",
    Director: "Christopher Nolan",
    Writer: "Christopher Nolan",
    Actors: "Leonardo DiCaprio, Marion Cotillard, Tom Hardy",
    Plot: "A thief who steals corporate secrets through the use of dream-sharing technology is given the inverse task of planting an idea into the mind of a C.E.O., but his tragic past may doom the project and his team to disaster.",
    Language: "English, Japanese, French",
    Country: "United States, United Kingdom",
    Awards: "Won 4 Oscars. 157 wins & 220 nominations total",
    Poster: "https://m.media-amazon.com/images/M/MV5BMjAxMzY3NjcxNF5BMl5BanBnXkFtZTcwNTI5OTM0Mw@@._V1_SX300.jpg",
    Metascore: "74",
    imdbRating: "8.8",
    imdbVotes: "2,417,878",
    imdbID: "tt1375666",
    Type: "movie",
    BoxOffice: "$292,587,330",
    Response: "True"
  }
};

export const movieApi = {
  // Search movies by title
  searchMovies: async (query, page = 1) => {
    try {
      const response = await fetch(
        `${BASE_URL}?apikey=${API_KEY}&s=${encodeURIComponent(query)}&page=${page}&type=movie`
      );
      const data = await response.json();
      
      if (data.Response === 'True') {
        return {
          movies: data.Search || [],
          totalResults: parseInt(data.totalResults) || 0,
          page: page
        };
      } else {
        // Fallback to mock data
        const filteredMockMovies = mockMovies.filter(movie => 
          movie.Title.toLowerCase().includes(query.toLowerCase()) ||
          movie.Year.includes(query)
        );
        return {
          movies: filteredMockMovies,
          totalResults: filteredMockMovies.length,
          page: page
        };
      }
    } catch (error) {
      console.error('Error searching movies:', error);
      // Fallback to mock data
      const filteredMockMovies = mockMovies.filter(movie => 
        movie.Title.toLowerCase().includes(query.toLowerCase()) ||
        movie.Year.includes(query)
      );
      return {
        movies: filteredMockMovies,
        totalResults: filteredMockMovies.length,
        page: page
      };
    }
  },

  // Get movie details by ID
  getMovieDetails: async (imdbId) => {
    try {
      const response = await fetch(
        `${BASE_URL}?apikey=${API_KEY}&i=${imdbId}&plot=full`
      );
      const data = await response.json();
      
      if (data.Response === 'True') {
        return data;
      } else {
        // Fallback to mock data
        if (mockMovieDetails[imdbId]) {
          return mockMovieDetails[imdbId];
        } else {
          throw new Error('Movie not found');
        }
      }
    } catch (error) {
      console.error('Error fetching movie details:', error);
      // Fallback to mock data
      if (mockMovieDetails[imdbId]) {
        return mockMovieDetails[imdbId];
      } else {
        throw new Error('Movie not found');
      }
    }
  },

  // Get popular movies (using predefined searches)
  getPopularMovies: async () => {
    try {
      const result = await movieApi.searchMovies('Marvel');
      if (result.movies.length > 0) {
        return result.movies.slice(0, 8);
      } else {
        // Fallback to mock data
        return mockMovies.slice(0, 8);
      }
    } catch (error) {
      console.error('Error fetching popular movies:', error);
      return mockMovies.slice(0, 8);
    }
  },

  // Get trending movies (using current year)
  getTrendingMovies: async () => {
    try {
      const result = await movieApi.searchMovies('action');
      if (result.movies.length > 0) {
        return result.movies.slice(0, 6);
      } else {
        // Fallback to mock data
        return mockMovies.slice(0, 6);
      }
    } catch (error) {
      console.error('Error fetching trending movies:', error);
      return mockMovies.slice(0, 6);
    }
  }
};

