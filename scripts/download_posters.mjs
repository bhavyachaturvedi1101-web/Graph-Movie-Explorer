import fs from 'fs';
import https from 'https';
import path from 'path';

const posters = {
  'm1': 'https://image.tmdb.org/t/p/w500/f89U3ADr1oiB1s9GkdPOEpXUk5H.jpg',
  'm2': 'https://image.tmdb.org/t/p/w500/9gk7adHYeDvHkCSEqAvQQsV5ZXl.jpg',
  'm3': 'https://image.tmdb.org/t/p/w500/gEU2QlsUUHXjNpeMacAjZc74M21.jpg',
  'm4': 'https://image.tmdb.org/t/p/w500/qJ2tW6WMUDux911r6m7haRef0WH.jpg',
  'm5': 'https://image.tmdb.org/t/p/w500/uQhsyjbscP8H541s5C4lZk9B67r.jpg',
  'm6': 'https://image.tmdb.org/t/p/w500/d5iIlFn5s0ImszYzBPbOYKQmG_F.jpg',
  'm7': 'https://image.tmdb.org/t/p/w500/6oom5QYQ2yQTMJIbnvbkBL9cHo6.jpg',
  'm8': 'https://image.tmdb.org/t/p/w500/3bhkrj58Vtu7enYsRolD1fZdja1.jpg',
  'm9': 'https://image.tmdb.org/t/p/w500/or06FN3Dka5tukK1e9sl16pB3iy.jpg',
  'm10': 'https://image.tmdb.org/t/p/w500/9i3plLl89DHMz7mahksDaAo7HIS.jpg'
};

const dir = path.join(process.cwd(), 'public', 'posters');
if (!fs.existsSync(dir)) {
  fs.mkdirSync(dir, { recursive: true });
}

Object.entries(posters).forEach(([id, url]) => {
  const filePath = path.join(dir, `${id}.jpg`);
  const file = fs.createWriteStream(filePath);
  
  https.get(url, (response) => {
    response.pipe(file);
    file.on('finish', () => {
      file.close();
      console.log(`Downloaded ${id}.jpg`);
    });
  }).on('error', (err) => {
    fs.unlink(filePath, () => {});
    console.error(`Error downloading ${id}: ${err.message}`);
  });
});
