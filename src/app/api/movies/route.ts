import { NextResponse } from 'next/server';
import { driver } from '@/lib/neo4j';

export async function GET() {
  const session = driver.session();
  try {
    const result = await session.run(`
      MATCH (m:Movie)
      OPTIONAL MATCH (d:Person)-[:DIRECTED]->(m)
      OPTIONAL MATCH (a:Person)-[:ACTED_IN]->(m)
      RETURN m, collect(DISTINCT d.name) AS directors, collect(DISTINCT a.name) AS actors
      ORDER BY m.releaseYear DESC
    `);

    const movies = result.records.map((record) => {
      const movieNode = record.get('m').properties;
      return {
        id: movieNode.id,
        title: movieNode.title,
        releaseYear: neo4jToInt(movieNode.releaseYear),
        poster: movieNode.poster || null,
        directors: record.get('directors'),
        actors: record.get('actors'),
      };
    });

    return NextResponse.json(movies);
  } catch (error: any) {
    console.error("Error fetching movies:", error);
    return NextResponse.json({ error: "Database error", details: error.message }, { status: 500 });
  } finally {
    await session.close();
  }
}

// Helper for Neo4j integers
function neo4jToInt(val: any) {
  if (val && val.low !== undefined) {
    return val.low; // handle 32-bit neo4j integers
  }
  return val;
}
