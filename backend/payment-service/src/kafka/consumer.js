const { Kafka } = require('kafkajs');
const { insertPayment } = require('../db/mongodb');

const KAFKA_BROKERS = (process.env.KAFKA_BROKERS || 'localhost:9092').split(',');
const KAFKA_CLIENT_ID = process.env.KAFKA_CLIENT_ID || 'payment-service';
const KAFKA_GROUP_ID = process.env.KAFKA_GROUP_ID || 'payment-service-group';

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
    console.log('[PAYMENT SERVICE] Kafka consumer connected');
    
    await consumer.subscribe({ topic: 'order-events', fromBeginning: false });
    console.log('[PAYMENT SERVICE] Subscribed to order-events topic');
    
    await consumer.run({
      eachMessage: async ({ topic, partition, message }) => {
        try {
          const event = JSON.parse(message.value.toString());
          
          if (event.eventType === 'OrderCreated') {
            await processOrderCreatedEvent(event.data);
          }
        } catch (error) {
          console.error('[PAYMENT SERVICE] Error processing message:', error);
        }
      }
    });
  } catch (error) {
    console.error('[PAYMENT SERVICE] Error starting consumer:', error);
    throw error;
  }
}

async function processOrderCreatedEvent(orderData) {
  const { orderId, price, quantity, paymentMethod } = orderData;
  const amount = price * quantity;
  const method = paymentMethod || 'cash';
  
  console.log(`[PAYMENT SERVICE] Processing ${method} payment for order ${orderId}`);
  
  const payment = {
    orderId,
    amount,
    paymentMethod: method,
    status: 'completed',
    processedAt: new Date()
  };
  
  await insertPayment(payment);
  console.log(`[PAYMENT SERVICE] ${method.toUpperCase()} payment completed: $${amount} for order ${orderId}`);
}

async function stopConsumer() {
  await consumer.disconnect();
  console.log('[PAYMENT SERVICE] Kafka consumer disconnected');
}

module.exports = {
  startConsumer,
  stopConsumer
};
