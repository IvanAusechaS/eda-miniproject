const { MongoClient } = require('mongodb');

const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/eda-demo';
const DB_NAME = 'eda-demo';
const COLLECTION_NAME = 'orders';

let db = null;
let collection = null;

async function connectDB() {
  try {
    const client = new MongoClient(MONGODB_URI);
    await client.connect();
    console.log('[ORDER SERVICE] Connected to MongoDB');
    
    db = client.db(DB_NAME);
    collection = db.collection(COLLECTION_NAME);
    
    return collection;
  } catch (error) {
    console.error('[ORDER SERVICE] MongoDB connection error:', error);
    throw error;
  }
}

async function getCollection() {
  if (!collection) {
    await connectDB();
  }
  return collection;
}

async function insertOrder(order) {
  const coll = await getCollection();
  const result = await coll.insertOne(order);
  return result;
}

async function findOrderById(orderId) {
  const coll = await getCollection();
  const order = await coll.findOne({ orderId });
  return order;
}

module.exports = {
  connectDB,
  insertOrder,
  findOrderById
};
