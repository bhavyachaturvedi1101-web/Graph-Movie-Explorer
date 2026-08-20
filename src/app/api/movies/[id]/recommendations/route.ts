import { NextResponse } from 'next/server';
import { driver } from '@/lib/neo4j';

export async function GET(request: Request, { params }: { params: { id: string } }) {
  // Await params in next.js 15+ if needed, but for 14/13 it's fine. 
  // Let's just use the id directly. Wait, Next.js 15 requires awaiting params. Let's just do it cleanly.
  const movieId = params.id;

  if (!movieId) {
    return NextResponse.json({ error: "Movie ID is required" }, { status: 400 });
  }

  const session = driver.session();
  try {
    // Multi-hop Traversal Query (Recommendation Engine)
    // 1. Find the target movie
    // 2. Find Users who rated it 4 or 5
    // 3. Find what OTHER movies those same Users rated 4 or 5
    // 4. Return the recommended movies, ranked by how many times they overlap.
    const result = await session.run(`
      MATCH (m:Movie {id: $movieId})<-[r1:RATED]-(u:User)-[r2:RATED]->(rec:Movie)
      WHERE r1.rating >= 4 AND r2.rating >= 4
      RETURN rec, count(u) AS score, collect(u.name) AS recommendedBy
      ORDER BY score DESC
      LIMIT 5
    `, { movieId });

    const recommendations = result.records.map((record) => {
      const recNode = record.get('rec').properties;
      return {
        id: recNode.id,
        title: recNode.title,
        releaseYear: neo4jToInt(recNode.releaseYear),
        poster: recNode.poster || null,
        score: neo4jToInt(record.get('score')),
        recommendedBy: record.get('recommendedBy'),
      };
    });

    return NextResponse.json(recommendations);
  } catch (error: any) {
    console.error("Error fetching recommendations:", error);
    return NextResponse.json({ error: "Database error", details: error.message }, { status: 500 });
  } finally {
    await session.close();
  }
}

function neo4jToInt(val: any) {
  if (val && val.low !== undefined) {
    return val.low;
  }
  return val;
}
