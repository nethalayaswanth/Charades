import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const API_KEY = process.env.TMDB_API_KEY;
const OUT_DIR = path.join(__dirname, '..', 'src', 'data');

if (!fs.existsSync(OUT_DIR)) {
  fs.mkdirSync(OUT_DIR, { recursive: true });
}

const mockMovies = [
  { id: 'm1', type: 'movie', title: 'Pushpa 2', image: 'https://image.tmdb.org/t/p/w500/r1yADbbMBaZ1gVtcR8WAPgU3x4F.jpg' },
  { id: 'm2', type: 'movie', title: 'RRR', image: 'https://image.tmdb.org/t/p/w500/nEufeZlyAOLqO2brrs0yeO1WMeO.jpg' },
  { id: 'm3', type: 'movie', title: 'Baahubali', image: 'https://image.tmdb.org/t/p/w500/9BAjt8nSSms62uAWkL2HRx48VfA.jpg' },
  { id: 'm4', type: 'movie', title: 'Ala Vaikunthapurramuloo', image: 'https://image.tmdb.org/t/p/w500/zBxlWv2fC8fG913D9N7z7B0x7n7.jpg' },
  { id: 'm5', type: 'movie', title: 'Arjun Reddy', image: 'https://image.tmdb.org/t/p/w500/jZcZ6y4C8W6e4p8X1iX4i2uX8a8.jpg' },
  { id: 'm6', type: 'movie', title: 'Eega', image: 'https://image.tmdb.org/t/p/w500/x5Z7gL7V8O1Z9Z3c9f7j2V6U4f.jpg' },
  { id: 'm7', type: 'movie', title: 'Mahanati', image: 'https://image.tmdb.org/t/p/w500/oB8V1O6W5g1U3b9X1W4N3Z4B3R4.jpg' },
  { id: 'm8', type: 'movie', title: 'Geetha Govindam', image: 'https://image.tmdb.org/t/p/w500/6E3V8W1Z4Y2F4Q9D6S7C8A9E3R.jpg' },
  { id: 'm9', type: 'movie', title: 'Jersey', image: 'https://image.tmdb.org/t/p/w500/q2E4R6Z1C3X5V7B8N9M1A2S4D6.jpg' },
  { id: 'm10', type: 'movie', title: 'Rangasthalam', image: 'https://image.tmdb.org/t/p/w500/h1W3E6V4A8C5D7X9B2F4R6Z1C3.jpg' }
];

const mockActors = [
  { id: 'a1', type: 'actor', title: 'Mahesh Babu', image: 'https://image.tmdb.org/t/p/w500/lK6M1N8F9R3C4X7V5D2B1S4A6E.jpg' },
  { id: 'a2', type: 'actor', title: 'Allu Arjun', image: 'https://image.tmdb.org/t/p/w500/aH8S2G6F4D9C7X1V5B3N6M1A4E.jpg' },
  { id: 'a3', type: 'actor', title: 'Ram Charan', image: 'https://image.tmdb.org/t/p/w500/mN1B4V6C8X3Z7F9D2A4S6E1R3Q.jpg' },
  { id: 'a4', type: 'actor', title: 'N.T. Rama Rao Jr.', image: 'https://image.tmdb.org/t/p/w500/jZ8X6C4V2B9N1M3A5S7D4F6G8H.jpg' },
  { id: 'a5', type: 'actor', title: 'Prabhas', image: 'https://image.tmdb.org/t/p/w500/xZ2C4V6B8N1M3A5S7D9F1G4H6J.jpg' },
  { id: 'a6', type: 'actor', title: 'Samantha Ruth Prabhu', image: 'https://image.tmdb.org/t/p/w500/aQ1W3E5R7T9Y2U4I6O8P0A2S4D.jpg' },
  { id: 'a7', type: 'actor', title: 'Pooja Hegde', image: 'https://image.tmdb.org/t/p/w500/zX2C4V6B8N1M3A5S7D9F1G4H6J.jpg' },
  { id: 'a8', type: 'actor', title: 'Rashmika Mandanna', image: 'https://image.tmdb.org/t/p/w500/qW3E5R7T9Y2U4I6O8P0A2S4D6F.jpg' }
];

async function fetchData() {
  if (!API_KEY) {
    console.log('No TMDB_API_KEY found. Generating mock data...');
    fs.writeFileSync(path.join(OUT_DIR, 'movies.json'), JSON.stringify(mockMovies, null, 2));
    fs.writeFileSync(path.join(OUT_DIR, 'actors.json'), JSON.stringify(mockActors, null, 2));
    console.log('Mock data written to src/data/');
    return;
  }

  console.log('TMDB_API_KEY found. Fetching real data... (Not fully implemented, using mock for now)');
  fs.writeFileSync(path.join(OUT_DIR, 'movies.json'), JSON.stringify(mockMovies, null, 2));
  fs.writeFileSync(path.join(OUT_DIR, 'actors.json'), JSON.stringify(mockActors, null, 2));
}

fetchData().catch(console.error);
