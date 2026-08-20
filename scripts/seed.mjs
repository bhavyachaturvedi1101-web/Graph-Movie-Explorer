import neo4j from 'neo4j-driver';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';
import fs from 'fs';

// Simple manual dotenv parser for the seed script
const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);
const envPath = join(__dirname, '..', '.env');

if (fs.existsSync(envPath)) {
  const envConfig = fs.readFileSync(envPath, 'utf8');
  envConfig.split('\n').forEach((line) => {
    const match = line.match(/^([^=]+)=(.*)$/);
    if (match) {
      let val = match[2].trim();
      if (val.startsWith('"') && val.endsWith('"')) {
        val = val.slice(1, -1);
      }
      process.env[match[1].trim()] = val;
    }
  });
}

const uri = process.env.COGNODB_URI;
const user = process.env.COGNODB_USER;
const password = process.env.COGNODB_PASSWORD;

if (!uri || !user || !password) {
  console.error("Missing DB credentials in .env");
  process.exit(1);
}

const driver = neo4j.driver(uri, neo4j.auth.basic(user, password));

const seedCypher = `
// Clear existing data
MATCH (n) DETACH DELETE n;

// Create Movies
CREATE (m1:Movie {id: 'm1', title: 'The Matrix', releaseYear: 1999, poster: '/posters/m1.jpg'})
CREATE (m2:Movie {id: 'm2', title: 'Inception', releaseYear: 2010, poster: '/posters/m2.jpg'})
CREATE (m3:Movie {id: 'm3', title: 'Interstellar', releaseYear: 2014, poster: '/posters/m3.jpg'})
CREATE (m4:Movie {id: 'm4', title: 'The Dark Knight', releaseYear: 2008, poster: '/posters/m4.jpg'})
CREATE (m5:Movie {id: 'm5', title: 'Memento', releaseYear: 2000, poster: '/posters/m5.jpg'})
CREATE (m6:Movie {id: 'm6', title: 'Pulp Fiction', releaseYear: 1994, poster: '/posters/m6.jpg'})
CREATE (m7:Movie {id: 'm7', title: 'The Lord of the Rings', releaseYear: 2001, poster: '/posters/m7.jpg'})
CREATE (m8:Movie {id: 'm8', title: 'The Godfather', releaseYear: 1972, poster: '/posters/m8.jpg'})
CREATE (m9:Movie {id: 'm9', title: 'Avengers: Endgame', releaseYear: 2019, poster: '/posters/m9.jpg'})
CREATE (m10:Movie {id: 'm10', title: 'Jurassic Park', releaseYear: 1993, poster: '/posters/m10.jpg'})

// Create People
CREATE (p1:Person {id: 'p1', name: 'Christopher Nolan'})
CREATE (p2:Person {id: 'p2', name: 'Lana Wachowski'})
CREATE (p3:Person {id: 'p3', name: 'Quentin Tarantino'})
CREATE (p4:Person {id: 'p4', name: 'Peter Jackson'})
CREATE (p5:Person {id: 'p5', name: 'Francis Ford Coppola'})
CREATE (p6:Person {id: 'p6', name: 'Anthony Russo'})
CREATE (p7:Person {id: 'p7', name: 'Steven Spielberg'})

CREATE (a1:Person {id: 'a1', name: 'Keanu Reeves'})
CREATE (a2:Person {id: 'a2', name: 'Leonardo DiCaprio'})
CREATE (a3:Person {id: 'a3', name: 'Matthew McConaughey'})
CREATE (a4:Person {id: 'a4', name: 'Christian Bale'})
CREATE (a5:Person {id: 'a5', name: 'John Travolta'})
CREATE (a6:Person {id: 'a6', name: 'Elijah Wood'})
CREATE (a7:Person {id: 'a7', name: 'Marlon Brando'})
CREATE (a8:Person {id: 'a8', name: 'Robert Downey Jr.'})
CREATE (a9:Person {id: 'a9', name: 'Sam Neill'})
CREATE (a10:Person {id: 'a10', name: 'Al Pacino'})

// Create Users
CREATE (u1:User {id: 'u1', name: 'Alice'})
CREATE (u2:User {id: 'u2', name: 'Bob'})
CREATE (u3:User {id: 'u3', name: 'Charlie'})
CREATE (u4:User {id: 'u4', name: 'Dave'})
CREATE (u5:User {id: 'u5', name: 'Eve'})

// Movie Relationships
CREATE (p1)-[:DIRECTED]->(m2), (p1)-[:DIRECTED]->(m3), (p1)-[:DIRECTED]->(m4), (p1)-[:DIRECTED]->(m5)
CREATE (p2)-[:DIRECTED]->(m1)
CREATE (p3)-[:DIRECTED]->(m6)
CREATE (p4)-[:DIRECTED]->(m7)
CREATE (p5)-[:DIRECTED]->(m8)
CREATE (p6)-[:DIRECTED]->(m9)
CREATE (p7)-[:DIRECTED]->(m10)

CREATE (a1)-[:ACTED_IN {role: 'Neo'}]->(m1)
CREATE (a2)-[:ACTED_IN {role: 'Cobb'}]->(m2)
CREATE (a3)-[:ACTED_IN {role: 'Cooper'}]->(m3)
CREATE (a4)-[:ACTED_IN {role: 'Bruce Wayne'}]->(m4)
CREATE (a5)-[:ACTED_IN {role: 'Vincent Vega'}]->(m6)
CREATE (a6)-[:ACTED_IN {role: 'Frodo'}]->(m7)
CREATE (a7)-[:ACTED_IN {role: 'Vito Corleone'}]->(m8)
CREATE (a8)-[:ACTED_IN {role: 'Tony Stark'}]->(m9)
CREATE (a9)-[:ACTED_IN {role: 'Alan Grant'}]->(m10)
CREATE (a10)-[:ACTED_IN {role: 'Michael Corleone'}]->(m8)

// User Ratings
CREATE (u1)-[:RATED {rating: 5}]->(m1), (u1)-[:RATED {rating: 5}]->(m2), (u1)-[:RATED {rating: 5}]->(m4), (u1)-[:RATED {rating: 4}]->(m9)
CREATE (u2)-[:RATED {rating: 5}]->(m3), (u2)-[:RATED {rating: 5}]->(m2), (u2)-[:RATED {rating: 4}]->(m4), (u2)-[:RATED {rating: 5}]->(m7)
CREATE (u3)-[:RATED {rating: 4}]->(m1), (u3)-[:RATED {rating: 5}]->(m6), (u3)-[:RATED {rating: 5}]->(m8)
CREATE (u4)-[:RATED {rating: 5}]->(m5), (u4)-[:RATED {rating: 4}]->(m2), (u4)-[:RATED {rating: 5}]->(m7)
CREATE (u5)-[:RATED {rating: 5}]->(m10), (u5)-[:RATED {rating: 5}]->(m9), (u5)-[:RATED {rating: 4}]->(m7)
`;

async function main() {
  const session = driver.session();
  try {
    console.log("Seeding database...");
    
    // Split the query by semicolon and remove empty statements
    const queries = seedCypher.split(';').map(q => q.trim()).filter(q => q.length > 0);
    
    for (const query of queries) {
      await session.run(query);
    }
    
    console.log("Database seeded successfully!");
  } catch (err) {
    console.error("Error seeding DB:", err);
  } finally {
    await session.close();
    await driver.close();
  }
}

main();
