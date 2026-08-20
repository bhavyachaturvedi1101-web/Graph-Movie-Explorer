# Movie Explorer - Graph Database Application

This is a Next.js web application backed by CognoDB (a managed Neo4j graph database). It was built as a take-home assignment to demonstrate data modeling, multi-hop graph querying, and modern UI development.

## Screenshots

### Homepage
![Homepage Dashboard](public/screenshots/home-top.png)

### Movie Detail & Recommendations
![Movie Recommendations](public/screenshots/movie-detail.png)

## Why a Graph Database?

For this use case (a movie recommendation engine), a graph database provides significant advantages over a traditional relational schema. 
In a relational database (SQL), answering a question like *"Find users who rated this movie highly, find what OTHER movies they rated highly, and rank them by frequency"* requires multiple `JOIN` operations across massive tables (`Users`, `Ratings`, `Movies`). This becomes exponentially slower and more complex as the dataset grows and the depth of the recommendation ("hops") increases.

In a graph database, these relationships (the `RATED` connections between `User` and `Movie` nodes) are treated as first-class citizens and stored natively. The multi-hop traversal is extremely fast and intuitive to write using Cypher, allowing real-time recommendation engines to scale effortlessly.

## Data Model

The graph consists of three Node types and three Relationship types:

```mermaid
graph TD
    User((User)) -- "RATED {rating: Int}" --> Movie((Movie))
    Person((Person)) -- "DIRECTED" --> Movie
    Person -- "ACTED_IN {role: String}" --> Movie
```

## Setup Instructions

1. **Prerequisites:** You must have Node.js installed.
2. **Database:** 
   - Sign up for [CognoDB Cloud](https://console.cognodb.com/signup).
   - Create a free (c0) instance.
   - Save your connection URI and the generated password.
3. **Environment Variables:**
   Create a `.env` file in the root of the repository with your credentials:
   ```env
   COGNODB_URI="bolt+s://<your-instance>.databases.cognodb.cloud"
   COGNODB_USER="cognodb"
   COGNODB_PASSWORD="<your-password>"
   ```
4. **Install Dependencies:**
   ```bash
   npm install
   ```
5. **Seed the Database:**
   Run the included script to load the realistic sample dataset into your database.
   ```bash
   npm run db:seed
   ```
6. **Run the Application:**
   ```bash
   npm run dev
   ```
   Open [http://localhost:3000](http://localhost:3000) in your browser.

## Cypher Queries Explained

### 1. The Multi-hop Recommendation Query (Awkward in SQL)
This query powers the "Because you liked..." section on the Movie Details page. It is a 2-hop traversal that finds overlap in user ratings.

```cypher
MATCH (m:Movie {id: $movieId})<-[r1:RATED]-(u:User)-[r2:RATED]->(rec:Movie)
WHERE r1.rating >= 4 AND r2.rating >= 4
RETURN rec, count(u) AS score, collect(u.name) AS recommendedBy
ORDER BY score DESC
LIMIT 5
```

### 2. Fetching Movies with Cast & Directors
```cypher
MATCH (m:Movie)
OPTIONAL MATCH (d:Person)-[:DIRECTED]->(m)
OPTIONAL MATCH (a:Person)-[:ACTED_IN]->(m)
RETURN m, collect(DISTINCT d.name) AS directors, collect(DISTINCT a.name) AS actors
ORDER BY m.releaseYear DESC
```
