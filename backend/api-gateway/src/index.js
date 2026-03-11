const express = require('express');
const cors = require('cors');
const axios = require('axios');

const app = express();
const PORT = process.env.PORT || 4000;
const ORDER_SERVICE_URL = process.env.ORDER_SERVICE_URL || 'http://localhost:4001';

app.use(cors());
app.use(express.json());

app.use((req, res, next) => {
  console.log(`[API GATEWAY] ${req.method} ${req.path}`);
  next();
});

app.get('/health', (req, res) => {
  res.json({ status: 'healthy', service: 'api-gateway' });
});

app.post('/orders', async (req, res) => {
  try {
    console.log('[API GATEWAY] Forwarding order creation request to Order Service');
    
    const response = await axios.post(`${ORDER_SERVICE_URL}/orders`, req.body);
    
    console.log('[API GATEWAY] Order created successfully');
    res.status(201).json(response.data);
  } catch (error) {
    console.error('[API GATEWAY] Error forwarding request:', error.message);
    res.status(500).json({ 
      error: 'Failed to create order',
      message: error.message 
    });
  }
});

app.get('/orders/:orderId', async (req, res) => {
  try {
    const { orderId } = req.params;
    console.log(`[API GATEWAY] Fetching order ${orderId}`);
    
    const response = await axios.get(`${ORDER_SERVICE_URL}/orders/${orderId}`);
    
    res.json(response.data);
  } catch (error) {
    console.error('[API GATEWAY] Error fetching order:', error.message);
    res.status(500).json({ 
      error: 'Failed to fetch order',
      message: error.message 
    });
  }
});

app.listen(PORT, () => {
  console.log(`[API GATEWAY] Server running on port ${PORT}`);
  console.log(`[API GATEWAY] Order Service URL: ${ORDER_SERVICE_URL}`);
});
