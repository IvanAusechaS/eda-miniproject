const { MongoClient } = require('mongodb');

const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/eda-demo';
const DB_NAME = 'eda-demo';
const COLLECTION_NAME = 'notifications';

let db = null;
let collection = null;

async function connectDB() {
  try {
    const client = new MongoClient(MONGODB_URI);
    await client.connect();
    console.log('[NOTIFICATION SERVICE] Connected to MongoDB');
    
    db = client.db(DB_NAME);
    collection = db.collection(COLLECTION_NAME);
    
    return collection;
  } catch (error) {
    console.error('[NOTIFICATION SERVICE] MongoDB connection error:', error);
    throw error;
  }
}

async function getCollection() {
  if (!collection) {
    await connectDB();
  }
  return collection;
}

async function insertNotification(notification) {
  const coll = await getCollection();
  const result = await coll.insertOne(notification);
  return result;
}

module.exports = {
  connectDB,
  insertNotification
};
