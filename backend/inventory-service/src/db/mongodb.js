const { MongoClient } = require('mongodb');

const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/eda-demo';
const DB_NAME = 'eda-demo';
const COLLECTION_NAME = 'inventory';

let db = null;
let collection = null;

async function connectDB() {
  try {
    const client = new MongoClient(MONGODB_URI);
    await client.connect();
    console.log('[INVENTORY SERVICE] Connected to MongoDB');
    
    db = client.db(DB_NAME);
    collection = db.collection(COLLECTION_NAME);
    
    return collection;
  } catch (error) {
    console.error('[INVENTORY SERVICE] MongoDB connection error:', error);
    throw error;
  }
}

async function getCollection() {
  if (!collection) {
    await connectDB();
  }
  return collection;
}

async function insertInventoryUpdate(update) {
  const coll = await getCollection();
  const result = await coll.insertOne(update);
  return result;
}

module.exports = {
  connectDB,
  insertInventoryUpdate
};
