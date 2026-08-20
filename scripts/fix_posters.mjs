import fs from 'fs';
import path from 'path';

const missingPosters = {
  'm2': 'https://images.unsplash.com/photo-1534447677768-be436bb09401?q=80&w=500&auto=format&fit=crop',
  'm3': 'https://images.unsplash.com/photo-1446776811953-b23d57bd21aa?q=80&w=500&auto=format&fit=crop',
  'm5': 'https://images.unsplash.com/photo-1515549832467-8783363e19b6?q=80&w=500&auto=format&fit=crop',
  'm6': 'https://images.unsplash.com/photo-1595311091535-6eecc696be8c?q=80&w=500&auto=format&fit=crop'
};

const dir = path.join(process.cwd(), 'public', 'posters');

async function downloadMissing() {
  for (const [id, url] of Object.entries(missingPosters)) {
    const filePath = path.join(dir, `${id}.jpg`);
    try {
      const response = await fetch(url);
      if (!response.ok) throw new Error(`Status ${response.status}`);
      const arrayBuffer = await response.arrayBuffer();
      const buffer = Buffer.from(arrayBuffer);
      fs.writeFileSync(filePath, buffer);
      console.log(`Downloaded ${id}.jpg successfully (${buffer.length} bytes)`);
    } catch (err) {
      console.error(`Failed to download ${id}:`, err.message);
    }
  }
}

downloadMissing();
