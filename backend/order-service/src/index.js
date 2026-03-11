const express = require('express');
const cors = require('cors');
const { v4: uuidv4 } = require('uuid');
const { connectDB, insertOrder, findOrderById } = require('./db/mongodb');
const { publishOrderCreatedEvent } = require('./kafka/producer');

const app = express();
const PORT = process.env.PORT || 4001;

app.use(cors());
app.use(express.json());

app.get('/health', (req, res) => {
  res.json({ status: 'healthy', service: 'order-service' });
});

app.post('/orders', async (req, res) => {
  try {
    const { product, quantity, price, paymentMethod } = req.body;
    
    if (!product || !quantity || !price) {
      return res.status(400).json({ 
        error: 'Missing required fields: product, quantity, price' 
      });
    }
    
    const orderId = uuidv4();
    const order = {
      orderId,
      product,
      quantity,
      price,
      paymentMethod: paymentMethod || 'cash',
      status: 'created',
      createdAt: new Date()
    };
    
    await insertOrder(order);
    console.log(`[ORDER SERVICE] Order created with id ${orderId} - Payment: ${paymentMethod || 'cash'}`);
    
    await publishOrderCreatedEvent({
      orderId,
      product,
      quantity,
      price,
      paymentMethod: paymentMethod || 'cash'
    });
    
    res.status(201).json({
      success: true,
      order: {
        orderId,
        product,
        quantity,
        price,
        paymentMethod: paymentMethod || 'cash',
        status: 'created'
      }
    });
  } catch (error) {
    console.error('[ORDER SERVICE] Error creating order:', error);
    res.status(500).json({ 
      error: 'Failed to create order',
      message: error.message 
    });
  }
});

app.get('/orders/:orderId', async (req, res) => {
  try {
    const { orderId } = req.params;
    const order = await findOrderById(orderId);
    
    if (!order) {
      return res.status(404).json({ error: 'Order not found' });
    }
    
    res.json(order);
  } catch (error) {
    console.error('[ORDER SERVICE] Error fetching order:', error);
    res.status(500).json({ 
      error: 'Failed to fetch order',
      message: error.message 
    });
  }
});

async function start() {
  try {
    await connectDB();
    
    app.listen(PORT, () => {
      console.log(`[ORDER SERVICE] Server running on port ${PORT}`);
    });
  } catch (error) {
    console.error('[ORDER SERVICE] Failed to start:', error);
    process.exit(1);
  }
}

start();
