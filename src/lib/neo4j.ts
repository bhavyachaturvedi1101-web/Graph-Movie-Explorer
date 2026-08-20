import neo4j, { Driver } from 'neo4j-driver';

// Maintain a single driver instance across hot-reloads during development
declare global {
  var neo4jDriver: Driver | undefined;
}

const uri = process.env.COGNODB_URI;
const user = process.env.COGNODB_USER;
const password = process.env.COGNODB_PASSWORD;

if (!uri || !user || !password) {
  throw new Error('Missing CognoDB environment variables (COGNODB_URI, COGNODB_USER, COGNODB_PASSWORD)');
}

export const driver =
  global.neo4jDriver ||
  neo4j.driver(uri, neo4j.auth.basic(user, password), {
    disableLosslessIntegers: true, // For easier handling of numbers in JS
  });

if (process.env.NODE_ENV !== 'production') {
  global.neo4jDriver = driver;
}

export async function closeDriver() {
  await driver.close();
}
