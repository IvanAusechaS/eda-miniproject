const { Kafka } = require('kafkajs');

const KAFKA_BROKERS = (process.env.KAFKA_BROKERS || 'localhost:9092').split(',');
const KAFKA_CLIENT_ID = process.env.KAFKA_CLIENT_ID || 'order-service';

const kafka = new Kafka({
  clientId: KAFKA_CLIENT_ID,
  brokers: KAFKA_BROKERS,
  retry: {
    initialRetryTime: 300,
    retries: 10
  }
});

const producer = kafka.producer();

let isConnected = false;

async function connectProducer() {
  if (!isConnected) {
    await producer.connect();
    isConnected = true;
    console.log('[ORDER SERVICE] Kafka producer connected');
  }
}

async function publishOrderCreatedEvent(orderData) {
  try {
    await connectProducer();
    
    const event = {
      eventType: 'OrderCreated',
      timestamp: new Date().toISOString(),
      data: orderData
    };
    
    await producer.send({
      topic: 'order-events',
      messages: [
        {
          key: orderData.orderId,
          value: JSON.stringify(event)
        }
      ]
    });
    
    console.log(`[EVENT BUS] Event published: OrderCreated for order ${orderData.orderId}`);
    return true;
  } catch (error) {
    console.error('[ORDER SERVICE] Error publishing event:', error);
    throw error;
  }
}

async function disconnectProducer() {
  if (isConnected) {
    await producer.disconnect();
    isConnected = false;
    console.log('[ORDER SERVICE] Kafka producer disconnected');
  }
}

module.exports = {
  publishOrderCreatedEvent,
  disconnectProducer
};
