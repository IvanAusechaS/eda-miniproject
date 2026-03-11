# Repository Structure

```
eda-microservices-demo/
│
├── backend/
│   │
│   ├── api-gateway/
│   │   ├── src/
│   │   │   └── index.js
│   │   ├── package.json
│   │   ├── Dockerfile
│   │   └── .dockerignore
│   │
│   ├── order-service/
│   │   ├── src/
│   │   │   ├── index.js
│   │   │   ├── kafka/
│   │   │   │   └── producer.js
│   │   │   └── db/
│   │   │       └── mongodb.js
│   │   ├── package.json
│   │   ├── Dockerfile
│   │   └── .dockerignore
│   │
│   ├── payment-service/
│   │   ├── src/
│   │   │   ├── index.js
│   │   │   ├── kafka/
│   │   │   │   └── consumer.js
│   │   │   └── db/
│   │   │       └── mongodb.js
│   │   ├── package.json
│   │   ├── Dockerfile
│   │   └── .dockerignore
│   │
│   ├── inventory-service/
│   │   ├── src/
│   │   │   ├── index.js
│   │   │   ├── kafka/
│   │   │   │   └── consumer.js
│   │   │   └── db/
│   │   │       └── mongodb.js
│   │   ├── package.json
│   │   ├── Dockerfile
│   │   └── .dockerignore
│   │
│   └── notification-service/
│       ├── src/
│       │   ├── index.js
│       │   ├── kafka/
│       │   │   └── consumer.js
│       │   └── db/
│       │       └── mongodb.js
│       ├── package.json
│       ├── Dockerfile
│       └── .dockerignore
│
├── frontend/
│   ├── src/
│   │   ├── app/
│   │   │   ├── page.js
│   │   │   ├── layout.js
│   │   │   └── globals.css
│   │   └── components/
│   │       ├── OrderForm.js
│   │       └── OrderStatus.js
│   ├── public/
│   ├── package.json
│   ├── next.config.js
│   ├── Dockerfile
│   └── .dockerignore
│
├── docker-compose.yml
├── .env.example
├── README.md
├── ARCHITECTURE.md
└── .gitignore
```

## File Descriptions

### Backend Services

#### API Gateway
- **src/index.js**: Express server that routes requests to microservices

#### Order Service
- **src/index.js**: Express server with order endpoints
- **src/kafka/producer.js**: Kafka producer for publishing OrderCreated events
- **src/db/mongodb.js**: MongoDB connection and operations

#### Payment Service
- **src/index.js**: Express server with health check
- **src/kafka/consumer.js**: Kafka consumer for OrderCreated events
- **src/db/mongodb.js**: MongoDB connection and operations

#### Inventory Service
- **src/index.js**: Express server with health check
- **src/kafka/consumer.js**: Kafka consumer for OrderCreated events
- **src/db/mongodb.js**: MongoDB connection and operations

#### Notification Service
- **src/index.js**: Express server with health check
- **src/kafka/consumer.js**: Kafka consumer for OrderCreated events
- **src/db/mongodb.js**: MongoDB connection and operations

### Frontend

#### Next.js Application
- **src/app/page.js**: Main page component
- **src/app/layout.js**: Root layout
- **src/app/globals.css**: Global styles
- **src/components/OrderForm.js**: Form to create orders
- **src/components/OrderStatus.js**: Display order status

### Infrastructure

#### Docker
- **docker-compose.yml**: Orchestrates all services
- **Dockerfile**: Container definition for each service
- **.dockerignore**: Files to exclude from Docker build

#### Configuration
- **.env.example**: Environment variables template
- **.gitignore**: Files to exclude from Git
- **package.json**: Node.js dependencies for each service

### Documentation
- **README.md**: Project overview and instructions
- **ARCHITECTURE.md**: Detailed architecture documentation

## Total File Count
- **Backend**: ~30 files (5 services × 6 files each)
- **Frontend**: ~12 files
- **Config**: ~5 files
- **Docs**: 2 files
- **Total**: ~49 files
