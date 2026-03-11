const { Kafka } = require('kafkajs');
const { insertNotification } = require('../db/mongodb');

const KAFKA_BROKERS = (process.env.KAFKA_BROKERS || 'localhost:9092').split(',');
const KAFKA_CLIENT_ID = process.env.KAFKA_CLIENT_ID || 'notification-service';
const KAFKA_GROUP_ID = process.env.KAFKA_GROUP_ID || 'notification-service-group';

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
    console.log('[NOTIFICATION SERVICE] Kafka consumer connected');
    
    await consumer.subscribe({ topic: 'order-events', fromBeginning: false });
    console.log('[NOTIFICATION SERVICE] Subscribed to order-events topic');
    
    await consumer.run({
      eachMessage: async ({ topic, partition, message }) => {
        try {
          const event = JSON.parse(message.value.toString());
          
          if (event.eventType === 'OrderCreated') {
            await processOrderCreatedEvent(event.data);
          }
        } catch (error) {
          console.error('[NOTIFICATION SERVICE] Error processing message:', error);
        }
      }
    });
  } catch (error) {
    console.error('[NOTIFICATION SERVICE] Error starting consumer:', error);
    throw error;
  }
}

async function processOrderCreatedEvent(orderData) {
  const { orderId, product, quantity, price, paymentMethod } = orderData;
  const total = (price * quantity).toFixed(2);
  const method = paymentMethod === 'cash' ? 'Cash' : 'Card';
  
  console.log(`[NOTIFICATION SERVICE] Sending confirmation for order ${orderId}`);
  
  const notification = {
    orderId,
    type: 'order_confirmation',
    message: `Order confirmed! ${quantity}x ${product} - Total: $${total} (Payment: ${method})`,
    sentAt: new Date()
  };
  
  await insertNotification(notification);
  console.log(`[NOTIFICATION SERVICE] Email confirmation sent for order ${orderId} - ${method} payment`);
}

async function stopConsumer() {
  await consumer.disconnect();
  console.log('[NOTIFICATION SERVICE] Kafka consumer disconnected');
}

module.exports = {
  startConsumer,
  stopConsumer
};
