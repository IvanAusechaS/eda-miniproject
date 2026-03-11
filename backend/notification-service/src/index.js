const express = require('express');
const { connectDB } = require('./db/mongodb');
const { startConsumer } = require('./kafka/consumer');

const app = express();
const PORT = process.env.PORT || 4004;

app.use(express.json());

app.get('/health', (req, res) => {
  res.json({ status: 'healthy', service: 'notification-service' });
});

async function start() {
  try {
    await connectDB();
    await startConsumer();
    
    app.listen(PORT, () => {
      console.log(`[NOTIFICATION SERVICE] Server running on port ${PORT}`);
    });
  } catch (error) {
    console.error('[NOTIFICATION SERVICE] Failed to start:', error);
    process.exit(1);
  }
}

start();
