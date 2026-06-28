import express from 'express';
import cors from 'cors';
import fs from 'fs';
import path from 'path';

const app = express();
const PORT = 3000;

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.static('dist'));  // Serve webpack build
app.use('/images', express.static('images'));  // Serve images

// Places API
const placesPath = path.join(process.cwd(), 'places.json');

function readPlaces() {
  const data = fs.readFileSync(placesPath, 'utf-8');
  return JSON.parse(data);
}

app.get('/api/places', (req, res) => {
  try {
    const allPlaces = readPlaces();
    const { category, state } = req.query;
    let filtered = allPlaces;

    if (category) filtered = filtered.filter(p => p.category === category);
    if (state) filtered = filtered.filter(p => p.state === state);

    res.json(filtered);
  } catch (err) {
    res.status(500).json({ error: 'Failed to load places' });
  }
});

app.get('/api/places/:name', (req, res) => {
  try {
    const places = readPlaces();
    const place = places.find(p => p.name.toLowerCase() === req.params.name.toLowerCase());
    if (!place) return res.status(404).json({ error: 'Place not found' });
    res.json(place);
  } catch (err) {
    res.status(500).json({ error: 'Failed to load place' });
  }
});

// Fallback to index.html for SPA routing
// ✅ REGEX WILDCARD - Works in Express v5 (catches everything)
app.get(/.*/, (req, res) => {
  res.sendFile(path.join(process.cwd(), 'dist/index.html'));
});

app.listen(PORT, () => {
  console.log(`🚀 Full-stack app running at http://localhost:${PORT}`);
});
