'use client';

import { useState } from 'react';

const TECH_PRODUCTS = [
  { id: 'laptop-dell-xps', name: 'Dell XPS 15 Laptop', price: 1899.99, image: '' },
  { id: 'laptop-macbook-pro', name: 'MacBook Pro 16"', price: 2499.99, image: '' },
  { id: 'phone-iphone-15', name: 'iPhone 15 Pro', price: 1199.99, image: '' },
  { id: 'phone-samsung-s24', name: 'Samsung Galaxy S24 Ultra', price: 1299.99, image: '' },
  { id: 'tablet-ipad-pro', name: 'iPad Pro 12.9"', price: 1099.99, image: '' },
  { id: 'headphones-airpods', name: 'AirPods Pro 2', price: 249.99, image: '' },
  { id: 'headphones-sony', name: 'Sony WH-1000XM5', price: 399.99, image: '' },
  { id: 'watch-apple', name: 'Apple Watch Series 9', price: 429.99, image: '' },
  { id: 'monitor-lg', name: 'LG UltraWide 34" Monitor', price: 699.99, image: '' },
  { id: 'keyboard-mechanical', name: 'Mechanical Gaming Keyboard', price: 149.99, image: '' },
  { id: 'mouse-logitech', name: 'Logitech MX Master 3S', price: 99.99, image: '' },
  { id: 'speaker-sonos', name: 'Sonos One Speaker', price: 219.99, image: '' },
];

const PAYMENT_METHODS = [
  { id: 'cash', name: 'Efectivo', icon: '' },
  { id: 'card', name: 'Tarjeta', icon: '' },
];

export default function OrderForm({ onOrderCreated }) {
  const [formData, setFormData] = useState({
    productId: '',
    quantity: '1',
    paymentMethod: ''
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const selectedProduct = TECH_PRODUCTS.find(p => p.id === formData.productId);

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000';
      
      const product = TECH_PRODUCTS.find(p => p.id === formData.productId);
      
      const response = await fetch(`${API_URL}/orders`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          product: product.name,
          quantity: parseInt(formData.quantity),
          price: product.price,
          paymentMethod: formData.paymentMethod
        })
      });

      if (!response.ok) {
        throw new Error('Failed to create order');
      }

      const data = await response.json();
      
      if (data.success) {
        onOrderCreated(data.order);
        
        setFormData({
          productId: '',
          quantity: '1',
          paymentMethod: ''
        });
      }
    } catch (err) {
      setError(err.message);
      console.error('Error creating order:', err);
    } finally {
      setLoading(false);
    }
  };

  const totalPrice = selectedProduct ? (selectedProduct.price * parseInt(formData.quantity || 1)).toFixed(2) : '0.00';

  return (
    <div className="card">
      <h2>Create Order</h2>
      
      {error && (
        <div className="error-message">
          {error}
        </div>
      )}
      
      <form onSubmit={handleSubmit}>
        <div className="form-group">
          <label htmlFor="productId">Select Product</label>
          <select
            id="productId"
            name="productId"
            value={formData.productId}
            onChange={handleChange}
            required
            className="product-select"
          >
            <option value="">-- Choose a product --</option>
            {TECH_PRODUCTS.map(product => (
              <option key={product.id} value={product.id}>
                {product.name} - ${product.price}
              </option>
            ))}
          </select>
        </div>

        {selectedProduct && (
          <div className="product-preview">
            <div className="product-preview-info">
              <strong>{selectedProduct.name}</strong>
              <p>Price: ${selectedProduct.price}</p>
            </div>
          </div>
        )}

        <div className="form-group">
          <label htmlFor="quantity">Quantity</label>
          <input
            type="number"
            id="quantity"
            name="quantity"
            value={formData.quantity}
            onChange={handleChange}
            min="1"
            max="99"
            required
          />
        </div>

        <div className="form-group">
          <label htmlFor="paymentMethod">Payment Method</label>
          <select
            id="paymentMethod"
            name="paymentMethod"
            value={formData.paymentMethod}
            onChange={handleChange}
            required
            className="payment-select"
          >
            <option value="">-- Select payment method --</option>
            {PAYMENT_METHODS.map(method => (
              <option key={method.id} value={method.id}>
                {method.icon} {method.name}
              </option>
            ))}
          </select>
        </div>

        {selectedProduct && (
          <div className="order-summary">
            <div className="order-summary-row">
              <span>Subtotal:</span>
              <span>${totalPrice}</span>
            </div>
            <div className="order-summary-row total">
              <span>Total:</span>
              <span>${totalPrice}</span>
            </div>
          </div>
        )}

        <button type="submit" className="button" disabled={loading || !formData.productId || !formData.paymentMethod}>
          {loading ? 'Creating Order...' : 'Place Order'}
        </button>
      </form>
    </div>
  );
}
