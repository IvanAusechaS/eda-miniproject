# Event-Driven Architecture - System Design

## Overview

This project demonstrates an Event-Driven Architecture (EDA) using microservices for an e-commerce order processing system.

## Architecture Diagram

```
┌─────────────────────────────────────────────────────────────────┐
│                          Frontend (Next.js)                      │
│                     http://localhost:3000                        │
└──────────────────────────┬──────────────────────────────────────┘
                           │ HTTP
                           ▼
┌─────────────────────────────────────────────────────────────────┐
│                       API Gateway (Express)                      │
│                        Port: 4000                                │
└──────────────────────────┬──────────────────────────────────────┘
                           │ HTTP
                           ▼
┌─────────────────────────────────────────────────────────────────┐
│                      Order Service (Express)                     │
│                           Port: 4001                             │
│                      Database: MongoDB (orders)                  │
└──────────────────┬───────────────────────────────────────────────┘
                   │ Publish Event: OrderCreated
                   ▼
┌─────────────────────────────────────────────────────────────────┐
│                      Apache Kafka (Event Bus)                    │
│                    broker:9092 (internal)                        │
│                    localhost:9093 (external)                     │
└───────────┬────────────────┬────────────────┬────────────────────┘
            │                │                │
            ▼                ▼                ▼
┌───────────────────┐  ┌────────────────┐  ┌────────────────────┐
│ Payment Service   │  │Inventory Service│  │Notification Service│
│   Port: 4002      │  │   Port: 4003    │  │    Port: 4004      │
│   DB: payments    │  │   DB: inventory │  │  DB: notifications │
└───────────────────┘  └────────────────┘  └────────────────────┘
```

## Event Flow

1. **User Action**: User creates order via frontend form
2. **HTTP Request**: Frontend → API Gateway → Order Service
3. **Order Creation**: Order Service saves order to MongoDB
4. **Event Publishing**: Order Service publishes `OrderCreated` event to Kafka
5. **Event Consumption**: All subscribed services receive the event
   - Payment Service: Processes payment
   - Inventory Service: Updates stock
   - Notification Service: Sends confirmation
6. **Response**: Order Service returns order details to frontend

## Microservices

### API Gateway
- **Purpose**: Single entry point for frontend requests
- **Port**: 4000
- **Responsibilities**: Route requests to appropriate services

### Order Service
- **Purpose**: Manage order lifecycle
- **Port**: 4001
- **Database**: orders collection
- **Events Published**: OrderCreated
- **Events Consumed**: None

### Payment Service
- **Purpose**: Process payments for orders
- **Port**: 4002
- **Database**: payments collection
- **Events Published**: None (could publish PaymentProcessed if extended)
- **Events Consumed**: OrderCreated

### Inventory Service
- **Purpose**: Manage product inventory
- **Port**: 4003
- **Database**: inventory collection
- **Events Published**: None (could publish StockUpdated if extended)
- **Events Consumed**: OrderCreated

### Notification Service
- **Purpose**: Send notifications to users
- **Port**: 4004
- **Database**: notifications collection
- **Events Published**: None
- **Events Consumed**: OrderCreated

## Technology Stack

- **Backend Framework**: Node.js with Express
- **Frontend Framework**: Next.js (React)
- **Database**: MongoDB
- **Event Broker**: Apache Kafka
- **Message Library**: KafkaJS
- **Containerization**: Docker & Docker Compose

## Database Design

Each service maintains its own database collection (Database-per-Service pattern):

### orders
```json
{
  "_id": "ObjectId",
  "orderId": "string",
  "product": "string",
  "quantity": "number",
  "price": "number",
  "status": "string",
  "createdAt": "Date"
}
```

### payments
```json
{
  "_id": "ObjectId",
  "orderId": "string",
  "amount": "number",
  "status": "string",
  "processedAt": "Date"
}
```

### inventory
```json
{
  "_id": "ObjectId",
  "orderId": "string",
  "product": "string",
  "quantityReduced": "number",
  "updatedAt": "Date"
}
```

### notifications
```json
{
  "_id": "ObjectId",
  "orderId": "string",
  "type": "string",
  "message": "string",
  "sentAt": "Date"
}
```

## Event Schema

### OrderCreated
```json
{
  "eventType": "OrderCreated",
  "timestamp": "2026-03-09T10:00:00Z",
  "data": {
    "orderId": "uuid",
    "product": "string",
    "quantity": "number",
    "price": "number"
  }
}
```

## Deployment Architecture

### Local Development
- All services run via Docker Compose
- Command: `docker compose up`
- Frontend: http://localhost:3000
- API Gateway: http://localhost:4000

### Production Deployment

**Backend Services (Render)**
- Deploy each microservice as separate Web Service
- Environment variables for MongoDB Atlas and Confluent Cloud Kafka
- Each service exposed on different URLs

**Frontend (Vercel)**
- Deploy Next.js application
- Configure API_GATEWAY_URL environment variable

## Key Design Principles

1. **Loose Coupling**: Services communicate via events, not direct calls
2. **High Cohesion**: Each service has a single, well-defined responsibility
3. **Database Independence**: Each service owns its data
4. **Eventual Consistency**: Services process events asynchronously
5. **Scalability**: Services can be scaled independently
6. **Resilience**: Failure in one service doesn't bring down others

## Benefits of This Architecture

- **Decoupling**: Services don't need to know about each other
- **Scalability**: Scale services independently based on load
- **Flexibility**: Add new services without modifying existing ones
- **Resilience**: Services continue working if others fail
- **Technology Diversity**: Each service can use different tech (if needed)
