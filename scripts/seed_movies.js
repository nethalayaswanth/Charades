import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import dotenv from 'dotenv';
import fetch from 'node-fetch';

// Load environment variables from .env file
dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const API_KEY = process.env.TMDB_API_KEY;

if (!API_KEY || API_KEY === 'your_api_key_here') {
  console.error('\n❌ ERROR: TMDB_API_KEY is missing or invalid in the .env file!');
  console.error('Please get a free API key from https://www.themoviedb.org/settings/api');
  console.error('and paste it into the .env file in the root of the project.\n');
  process.exit(1);
}

const TOTAL_PAGES_TO_FETCH = 100; // 20 results per page = 2000 movies
const OUTPUT_FILE = path.join(__dirname, '../src/data/movies.json');

async function delay(ms) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

async function fetchMovies() {
  console.log(`🎬 Fetching up to ${TOTAL_PAGES_TO_FETCH * 20} popular Telugu movies from TMDB...`);
  
  let allMovies = [];
  let page = 1;
  let totalFetched = 0;

  try {
    while (page <= TOTAL_PAGES_TO_FETCH) {
      console.log(`Fetching page ${page}/${TOTAL_PAGES_TO_FETCH}...`);
      
      const url = `https://api.themoviedb.org/3/discover/movie?api_key=${API_KEY}&language=en-US&sort_by=popularity.desc&include_adult=false&include_video=false&page=${page}&primary_release_date.gte=2000-01-01&with_original_language=te`;
      
      let response;
      try {
        response = await fetch(url);
      } catch (e) {
        if (e.code === 'ECONNRESET') {
          console.log(`Connection reset on page ${page}, retrying with alternative domain...`);
          const altUrl = `https://api.tmdb.org/3/discover/movie?api_key=${API_KEY}&language=en-US&sort_by=popularity.desc&include_adult=false&include_video=false&page=${page}&primary_release_date.gte=2000-01-01&with_original_language=te`;
          response = await fetch(altUrl);
        } else {
          throw e;
        }
      }
      
      if (!response.ok) {
        throw new Error(`API Error: ${response.status} ${response.statusText}`);
      }
      
      const data = await response.json();
      
      if (!data.results || data.results.length === 0) {
        console.log('No more results found. Stopping early.');
        break;
      }

      for (const movie of data.results) {
        // Skip movies without posters
        if (!movie.poster_path) continue;
        
        allMovies.push({
          id: `m${movie.id}`,
          type: 'movie',
          title: movie.title,
          image: `https://image.tmdb.org/t/p/w500${movie.poster_path}`,
          subtitle: movie.release_date ? movie.release_date.split('-')[0] : ''
        });
      }
      
      totalFetched += data.results.length;
      page++;
      
      // Prevent hitting rate limits (TMDB allows 50 req/sec, but just to be safe)
      await delay(100); 
    }

    // Deduplicate just in case
    const uniqueMovies = Array.from(new Map(allMovies.map(item => [item.id, item])).values());
    
    console.log(`\n✅ Successfully fetched ${uniqueMovies.length} movies!`);
    
    fs.writeFileSync(OUTPUT_FILE, JSON.stringify(uniqueMovies, null, 2), 'utf-8');
    console.log(`💾 Saved directly to ${OUTPUT_FILE}`);
    
  } catch (error) {
    console.error('\n❌ Failed to fetch movies:');
    console.error(error);
    process.exit(1);
  }
}

fetchMovies();
