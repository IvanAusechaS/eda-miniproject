const express = require('express');
const { connectDB } = require('./db/mongodb');
const { startConsumer } = require('./kafka/consumer');

const app = express();
const PORT = process.env.PORT || 4003;

app.use(express.json());

app.get('/health', (req, res) => {
  res.json({ status: 'healthy', service: 'inventory-service' });
});

async function start() {
  try {
    await connectDB();
    await startConsumer();
    
    app.listen(PORT, () => {
      console.log(`[INVENTORY SERVICE] Server running on port ${PORT}`);
    });
  } catch (error) {
    console.error('[INVENTORY SERVICE] Failed to start:', error);
    process.exit(1);
  }
}

start();
