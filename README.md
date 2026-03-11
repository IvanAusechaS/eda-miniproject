# Event-Driven Architecture Microservices Demo

A complete demonstration of Event-Driven Architecture (EDA) using microservices, Apache Kafka, MongoDB, and Docker. This project showcases how independent services communicate through events in a decoupled architecture.

![Architecture](https://img.shields.io/badge/Architecture-Event--Driven-blue)
![Node.js](https://img.shields.io/badge/Node.js-18-green)
![Next.js](https://img.shields.io/badge/Next.js-14-black)
![Kafka](https://img.shields.io/badge/Kafka-7.5-orange)
![MongoDB](https://img.shields.io/badge/MongoDB-7.0-green)
![Docker](https://img.shields.io/badge/Docker-Compose-blue)

## What is Event-Driven Architecture?

Event-Driven Architecture (EDA) is a software design pattern where services communicate through events rather than direct calls. When something happens in one service (like an order being created), it publishes an event to an event broker. Other services that are interested in that event can subscribe and react accordingly.

### Key Benefits

- **Decoupling**: Services don't need to know about each other
- **Scalability**: Services can be scaled independently
- **Flexibility**: New services can be added without modifying existing ones
- **Resilience**: If one service fails, others continue working
- **Asynchronous Processing**: Services process events at their own pace

## System Architecture

```
┌──────────────┐
│   Frontend   │
│   Next.js    │
└──────┬───────┘
       │ HTTP
       ▼
┌──────────────┐
│ API Gateway  │
│   Express    │
└──────┬───────┘
       │ HTTP
       ▼
┌──────────────────┐
│  Order Service   │
│  Creates Orders  │
└──────┬───────────┘
       │ Publish Event
       ▼
┌─────────────────────────────┐
│      Apache Kafka           │
│      (Event Broker)         │
└─────┬──────┬───────┬────────┘
      │      │       │
      ▼      ▼       ▼
┌─────────┐ ┌──────────┐ ┌──────────────┐
│ Payment │ │Inventory │ │Notification  │
│ Service │ │ Service  │ │  Service     │
└─────────┘ └──────────┘ └──────────────┘
```

## Project Structure

```
eda-microservices-demo/
│
├── backend/
│   ├── api-gateway/           # Routes requests to services
│   ├── order-service/         # Handles order creation
│   ├── payment-service/       # Processes payments
│   ├── inventory-service/     # Updates inventory
│   └── notification-service/  # Sends notifications
│
├── frontend/                  # Next.js React application
│
├── docker-compose.yml         # Orchestrates all services
├── .env.example               # Environment variables template
└── README.md                  # This file
```

## Services Overview

### API Gateway (Port 4000)
- Entry point for all HTTP requests
- Routes requests to appropriate microservices

### Order Service (Port 4001)
- Creates orders and stores them in MongoDB
- Publishes `OrderCreated` event to Kafka
- **Database Collection**: `orders`

### Payment Service (Port 4002)
- Listens for `OrderCreated` events
- Processes payments for orders
- **Database Collection**: `payments`

### Inventory Service (Port 4003)
- Listens for `OrderCreated` events
- Updates product inventory
- **Database Collection**: `inventory`

### Notification Service (Port 4004)
- Listens for `OrderCreated` events
- Sends confirmation notifications
- **Database Collection**: `notifications`

### Frontend (Port 3000)
- Simple Next.js interface to create orders
- Displays order status
- Communicates with API Gateway

## Technology Stack

| Component | Technology |
|-----------|------------|
| Backend Framework | Node.js + Express |
| Frontend Framework | Next.js 14 (React) |
| Event Broker | Apache Kafka 7.5 |
| Database | MongoDB 7.0 |
| Message Library | KafkaJS 2.2 |
| Containerization | Docker + Docker Compose |

## Getting Started

### Prerequisites

- Docker Desktop installed
- Docker Compose installed
- Git installed

### Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd eda-microservices-demo
   ```

2. **Start all services**
   ```bash
   docker compose up
   ```

   This will start:
   - Zookeeper (Kafka dependency)
   - Kafka (Event broker)
   - MongoDB (Database)
   - All 5 microservices
   - Frontend application

3. **Wait for all services to be ready**
   
   Watch the logs until you see:
   ```
   [ORDER SERVICE] Server running on port 4001
   [PAYMENT SERVICE] Server running on port 4002
   [INVENTORY SERVICE] Server running on port 4003
   [NOTIFICATION SERVICE] Server running on port 4004
   [API GATEWAY] Server running on port 4000
   ```

4. **Access the application**
   
   Open your browser and navigate to: http://localhost:3000

### Quick Test

Create an order using curl:

```bash
curl -X POST http://localhost:4000/orders \
  -H "Content-Type: application/json" \
  -d '{
    "product": "Laptop",
    "quantity": 1,
    "price": 1200
  }'
```

Watch the Docker logs to see the event flow:

```
[ORDER SERVICE] Order created with id abc-123
[EVENT BUS] Event published: OrderCreated for order abc-123
[PAYMENT SERVICE] Payment processed for order abc-123
[INVENTORY SERVICE] Stock updated for order abc-123
[NOTIFICATION SERVICE] Confirmation notification sent for order abc-123
```

## Event Flow Demonstration

1. **User creates order** via frontend form
2. **API Gateway** forwards request to Order Service
3. **Order Service** saves order to MongoDB
4. **Order Service** publishes `OrderCreated` event to Kafka topic `order-events`
5. **Payment Service** receives event and processes payment
6. **Inventory Service** receives event and updates stock
7. **Notification Service** receives event and sends confirmation
8. **Frontend** displays order confirmation

All services process the event independently and asynchronously.

## Environment Variables

The project uses the following environment variables (see `.env.example`):

```bash
# MongoDB
MONGODB_URI=mongodb://mongodb:27017/eda-demo

# Kafka
KAFKA_BROKERS=kafka:9092
KAFKA_CLIENT_ID=eda-microservices

# Frontend
NEXT_PUBLIC_API_URL=http://localhost:4000
```

## API Endpoints

### Create Order
```http
POST /orders
Content-Type: application/json

{
  "product": "Laptop",
  "quantity": 1,
  "price": 1200
}
```

**Response:**
```json
{
  "success": true,
  "order": {
    "orderId": "uuid",
    "product": "Laptop",
    "quantity": 1,
    "price": 1200,
    "status": "created"
  }
}
```

### Get Order by ID
```http
GET /orders/:orderId
```

## Development

### Run individual services locally

Each service can be run independently:

```bash
cd backend/order-service
npm install
npm run dev
```

Make sure MongoDB and Kafka are running first.

### View logs for specific service

```bash
docker compose logs -f order-service
docker compose logs -f payment-service
docker compose logs -f inventory-service
docker compose logs -f notification-service
```

### Restart a single service

```bash
docker compose restart order-service
```

### Stop all services

```bash
docker compose down
```

### Clean up (including volumes)

```bash
docker compose down -v
```

## Production Deployment

### Backend Services - Render

1. Create a new Web Service for each microservice
2. Connect your GitHub repository
3. Configure build settings:
   - Build Command: `cd backend/[service-name] && npm install`
   - Start Command: `cd backend/[service-name] && npm start`
4. Set environment variables:
   - `MONGODB_URI` - MongoDB Atlas connection string
   - `KAFKA_BROKERS` - Confluent Cloud Kafka brokers
   - `KAFKA_USERNAME` - Kafka API key
   - `KAFKA_PASSWORD` - Kafka API secret

### Frontend - Vercel

1. Import your GitHub repository
2. Select the `frontend` directory as root
3. Set environment variable:
   - `NEXT_PUBLIC_API_URL` - Your API Gateway URL on Render

### External Services

- **MongoDB**: Use MongoDB Atlas (free tier available)
- **Kafka**: Use Confluent Cloud (free tier available)

## Project Highlights

### Clean Architecture
- Each service has its own database collection
- Clear separation of concerns
- No tight coupling between services

### Professional Logging
- Consistent log format across services
- Clear event flow visibility
- Easy to debug and monitor

### Docker-First Approach
- One command to start everything
- Reproducible environment
- Easy to share and demonstrate

### Production-Ready
- Health check endpoints
- Proper error handling
- Environment variable configuration
- Ready for cloud deployment

## Common Issues & Solutions

### Kafka connection errors
- Wait 20-30 seconds after starting for Kafka to be fully ready
- Check logs: `docker compose logs kafka`

### Port already in use
- Check if ports 3000, 4000-4004, 9092, 27017 are available
- Stop conflicting services or change ports in docker-compose.yml

### Services restarting
- Check service logs for errors
- Ensure sufficient Docker resources (CPU/Memory)

## Educational Use

This project is designed for academic presentations and demonstrations of:
- Event-Driven Architecture concepts
- Microservices patterns
- Apache Kafka usage
- Docker Compose orchestration
- Full-stack JavaScript development
- Database-per-service pattern

## License

MIT License - free to use for educational purposes.

## Author

Created for university coursework on Event-Driven Architecture and Microservices Design.

---

**Questions or Issues?**

Check the [ARCHITECTURE.md](ARCHITECTURE.md) file for detailed architecture documentation.
