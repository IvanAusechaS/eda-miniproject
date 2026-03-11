'use client';

export default function OrderStatus({ order }) {
  if (!order) {
    return (
      <div className="card">
        <h2>Order Status</h2>
        <p className="no-order-message">No order created yet. Place an order to see the status!</p>
      </div>
    );
  }

  const paymentMethodDisplay = order.paymentMethod === 'cash' ? 'Cash' : 'Card';

  return (
    <div className="card">
      <h2>Order Status</h2>
      
      <div className="status-item">
        <div className="status-row">
          <strong>Order ID:</strong>
          <span className="order-id">{order.orderId}</span>
        </div>
        
        <div className="status-row">
          <strong>Product:</strong>
          <span>{order.product}</span>
        </div>
        
        <div className="status-row">
          <strong>Quantity:</strong>
          <span>{order.quantity}</span>
        </div>
        
        <div className="status-row">
          <strong>Price per unit:</strong>
          <span>${order.price}</span>
        </div>
        
        <div className="status-row">
          <strong>Payment Method:</strong>
          <span>{paymentMethodDisplay}</span>
        </div>
        
        <div className="status-row total-row">
          <strong>Total:</strong>
          <span className="total-amount">${(order.price * order.quantity).toFixed(2)}</span>
        </div>
        
        <div className="status-row">
          <strong>Status:</strong>
          <span className={`status-badge ${order.status}`}>
            {order.status.toUpperCase()}
          </span>
        </div>
      </div>

      <div className="event-flow">
        <strong className="event-flow-title">Event Flow:</strong>
        <ul className="event-flow-list">
          <li className="event-item">Order created in Order Service</li>
          <li className="event-item">OrderCreated event published to Kafka</li>
          <li className="event-item">Payment Service processing payment ({paymentMethodDisplay})</li>
          <li className="event-item">Inventory Service updating stock</li>
          <li className="event-item">Notification Service sending confirmation</li>
        </ul>
        <p className="event-flow-footer">
          Check the Docker Compose logs to see the event flow in real-time.
        </p>
      </div>
    </div>
  );
}
