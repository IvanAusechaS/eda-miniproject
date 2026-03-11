'use client';

import { useState, useEffect } from 'react';
import OrderForm from '../components/OrderForm';
import OrderStatus from '../components/OrderStatus';
import Toast from '../components/Toast';

export default function Home() {
  const [currentOrder, setCurrentOrder] = useState(null);
  const [notifications, setNotifications] = useState([]);

  const handleOrderCreated = (order) => {
    setCurrentOrder(order);
    
    addNotification({
      id: Date.now(),
      type: 'success',
      message: `Order ${order.orderId} created successfully! Payment via ${order.paymentMethod === 'cash' ? 'Cash' : 'Card'}`
    });

    setTimeout(() => {
      addNotification({
        id: Date.now() + 1,
        type: 'info',
        message: `Payment processed successfully for order ${order.orderId}`
      });
    }, 2000);

    setTimeout(() => {
      addNotification({
        id: Date.now() + 2,
        type: 'info',
        message: `Inventory updated for ${order.product}`
      });
    }, 3500);

    setTimeout(() => {
      addNotification({
        id: Date.now() + 3,
        type: 'success',
        message: `Order confirmation sent! Thank you for your purchase!`
      });
    }, 5000);
  };

  const addNotification = (notification) => {
    setNotifications(prev => [...prev, notification]);
  };

  const removeNotification = (id) => {
    setNotifications(prev => prev.filter(n => n.id !== id));
  };

  return (
    <>
      <div className="header">
        <div className="container">
          <h1>Event-Driven Architecture Demo</h1>
          <p>Microservices communicating through Apache Kafka</p>
        </div>
      </div>
      
      <div className="container">
        <OrderForm onOrderCreated={handleOrderCreated} />
        <OrderStatus order={currentOrder} />
      </div>

      {/* Toast Container */}
      <div className="toast-container">
        {notifications.map(notification => (
          <Toast
            key={notification.id}
            message={notification.message}
            type={notification.type}
            onClose={() => removeNotification(notification.id)}
          />
        ))}
      </div>
    </>
  );
}
