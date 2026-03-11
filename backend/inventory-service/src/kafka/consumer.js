const { Kafka } = require('kafkajs');
const { insertInventoryUpdate } = require('../db/mongodb');

const KAFKA_BROKERS = (process.env.KAFKA_BROKERS || 'localhost:9092').split(',');
const KAFKA_CLIENT_ID = process.env.KAFKA_CLIENT_ID || 'inventory-service';
const KAFKA_GROUP_ID = process.env.KAFKA_GROUP_ID || 'inventory-service-group';

const kafka = new Kafka({
  clientId: KAFKA_CLIENT_ID,
  brokers: KAFKA_BROKERS,
  retry: {
    initialRetryTime: 300,
    retries: 10
  }
});

const consumer = kafka.consumer({ groupId: KAFKA_GROUP_ID });

async function startConsumer() {
  try {
    await consumer.connect();
    console.log('[INVENTORY SERVICE] Kafka consumer connected');
    
    await consumer.subscribe({ topic: 'order-events', fromBeginning: false });
    console.log('[INVENTORY SERVICE] Subscribed to order-events topic');
    
    await consumer.run({
      eachMessage: async ({ topic, partition, message }) => {
        try {
          const event = JSON.parse(message.value.toString());
          
          if (event.eventType === 'OrderCreated') {
            await processOrderCreatedEvent(event.data);
          }
        } catch (error) {
          console.error('[INVENTORY SERVICE] Error processing message:', error);
        }
      }
    });
  } catch (error) {
    console.error('[INVENTORY SERVICE] Error starting consumer:', error);
    throw error;
  }
}

async function processOrderCreatedEvent(orderData) {
  const { orderId, product, quantity } = orderData;
  
  console.log(`[INVENTORY SERVICE] Processing inventory update for order ${orderId}`);
  
  const inventoryUpdate = {
    orderId,
    product,
    quantityReduced: quantity,
    updatedAt: new Date()
  };
  
  await insertInventoryUpdate(inventoryUpdate);
  console.log(`[INVENTORY SERVICE] Stock reduced: ${quantity} units of ${product} (Order: ${orderId})`);
}

async function stopConsumer() {
  await consumer.disconnect();
  console.log('[INVENTORY SERVICE] Kafka consumer disconnected');
}

module.exports = {
  startConsumer,
  stopConsumer
};
