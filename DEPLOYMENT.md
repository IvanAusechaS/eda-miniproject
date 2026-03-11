# Deployment Guide

This guide explains how to deploy the EDA Microservices Demo to production environments.

## Deployment Architecture

### Development
- Local Docker Compose

### Production
- **Backend**: Render (5 Web Services)
- **Frontend**: Vercel
- **Database**: MongoDB Atlas
- **Event Broker**: Confluent Cloud (Kafka)

## Prerequisites for Production

1. **MongoDB Atlas Account**
   - Sign up at https://www.mongodb.com/cloud/atlas
   - Create a free M0 cluster
   - Note your connection string

2. **Confluent Cloud Account**
   - Sign up at https://confluent.cloud
   - Create a Basic cluster (free tier available)
   - Create API keys
   - Note broker endpoints

3. **Render Account**
   - Sign up at https://render.com
   - Connect your GitHub repository

4. **Vercel Account**
   - Sign up at https://vercel.com
   - Connect your GitHub repository

## Step 1: Setup MongoDB Atlas

1. Create a new project in MongoDB Atlas
2. Build a Database (choose M0 Free tier)
3. Create a database user:
   - Username: `eda-user`
   - Password: [Generate strong password]
4. Add IP whitelist: `0.0.0.0/0` (allow from anywhere)
5. Get connection string:
   ```
   mongodb+srv://eda-user:<password>@cluster0.xxxxx.mongodb.net/eda-demo
   ```

## Step 2: Setup Confluent Cloud (Kafka)

1. Create a new Kafka cluster (Basic tier)
2. Create a topic named `order-events`:
   - Partitions: 3
   - Retention: 7 days
3. Create API Key & Secret:
   - Note the API Key
   - Note the API Secret (shown only once)
4. Get broker endpoint:
   ```
   pkc-xxxxx.us-east-1.aws.confluent.cloud:9092
   ```

## Step 3: Deploy Backend to Render

Deploy each microservice as a separate Web Service:

### Order Service

1. Create new Web Service
2. Connect GitHub repository
3. Configuration:
   - **Name**: `eda-order-service`
   - **Root Directory**: `backend/order-service`
   - **Environment**: `Node`
   - **Build Command**: `npm install`
   - **Start Command**: `npm start`
   - **Plan**: Free
4. Environment Variables:
   ```
   PORT=4001
   MONGODB_URI=mongodb+srv://eda-user:password@cluster0.xxxxx.mongodb.net/eda-demo
   KAFKA_BROKERS=pkc-xxxxx.us-east-1.aws.confluent.cloud:9092
   KAFKA_CLIENT_ID=order-service
   KAFKA_USERNAME=YOUR_API_KEY
   KAFKA_PASSWORD=YOUR_API_SECRET
   KAFKA_SASL_MECHANISM=PLAIN
   KAFKA_SECURITY_PROTOCOL=SASL_SSL
   ```

### Payment Service

1. Create new Web Service
2. Configuration:
   - **Name**: `eda-payment-service`
   - **Root Directory**: `backend/payment-service`
   - **Environment**: `Node`
   - **Build Command**: `npm install`
   - **Start Command**: `npm start`
3. Environment Variables:
   ```
   PORT=4002
   MONGODB_URI=mongodb+srv://eda-user:password@cluster0.xxxxx.mongodb.net/eda-demo
   KAFKA_BROKERS=pkc-xxxxx.us-east-1.aws.confluent.cloud:9092
   KAFKA_CLIENT_ID=payment-service
   KAFKA_GROUP_ID=payment-service-group
   KAFKA_USERNAME=YOUR_API_KEY
   KAFKA_PASSWORD=YOUR_API_SECRET
   KAFKA_SASL_MECHANISM=PLAIN
   KAFKA_SECURITY_PROTOCOL=SASL_SSL
   ```

### Inventory Service

1. Create new Web Service
2. Configuration:
   - **Name**: `eda-inventory-service`
   - **Root Directory**: `backend/inventory-service`
   - **Environment**: `Node`
   - **Build Command**: `npm install`
   - **Start Command**: `npm start`
3. Environment Variables: (same as Payment Service, change CLIENT_ID and GROUP_ID)

### Notification Service

1. Create new Web Service
2. Configuration:
   - **Name**: `eda-notification-service`
   - **Root Directory**: `backend/notification-service`
   - **Environment**: `Node`
   - **Build Command**: `npm install`
   - **Start Command**: `npm start`
3. Environment Variables: (same as Payment Service, change CLIENT_ID and GROUP_ID)

### API Gateway

1. Create new Web Service
2. Configuration:
   - **Name**: `eda-api-gateway`
   - **Root Directory**: `backend/api-gateway`
   - **Environment**: `Node`
   - **Build Command**: `npm install`
   - **Start Command**: `npm start`
3. Environment Variables:
   ```
   PORT=4000
   ORDER_SERVICE_URL=https://eda-order-service.onrender.com
   ```

Note the API Gateway URL (e.g., `https://eda-api-gateway.onrender.com`)

## Step 4: Deploy Frontend to Vercel

1. Import project from GitHub
2. Configure:
   - **Framework Preset**: Next.js
   - **Root Directory**: `frontend`
   - **Build Command**: `npm run build`
   - **Output Directory**: `.next`
3. Environment Variables:
   ```
   NEXT_PUBLIC_API_URL=https://eda-api-gateway.onrender.com
   ```
4. Deploy

## Step 5: Update Kafka Producer/Consumer for Production

If using Confluent Cloud, update the Kafka configuration in services to support SASL authentication.

### Update Order Service Producer

Edit `backend/order-service/src/kafka/producer.js`:

```javascript
const kafka = new Kafka({
  clientId: KAFKA_CLIENT_ID,
  brokers: KAFKA_BROKERS.split(','),
  ssl: true,
  sasl: process.env.KAFKA_USERNAME ? {
    mechanism: 'plain',
    username: process.env.KAFKA_USERNAME,
    password: process.env.KAFKA_PASSWORD
  } : undefined,
  retry: {
    initialRetryTime: 300,
    retries: 10
  }
});
```

### Update Consumer Services

Apply the same changes to:
- `backend/payment-service/src/kafka/consumer.js`
- `backend/inventory-service/src/kafka/consumer.js`
- `backend/notification-service/src/kafka/consumer.js`

## Step 6: Test Production Deployment

1. Open your Vercel frontend URL
2. Create a test order
3. Check Render logs for each service:
   ```
   [ORDER SERVICE] Order created with id xxx
   [EVENT BUS] Event published: OrderCreated
   [PAYMENT SERVICE] Payment processed for order xxx
   [INVENTORY SERVICE] Stock updated for order xxx
   [NOTIFICATION SERVICE] Confirmation notification sent for order xxx
   ```

## Cost Estimation

### Free Tier (Recommended for Demo)
- **MongoDB Atlas**: M0 Free forever
- **Confluent Cloud**: $0-10/month for Basic cluster
- **Render**: Free tier (services may sleep after 15 min inactivity)
- **Vercel**: Free for personal projects
- **Total**: ~$0-10/month

### Production Tier
- **MongoDB Atlas**: M10 starts at $57/month
- **Confluent Cloud**: Basic cluster ~$100/month
- **Render**: Starter plan $7/service = $35/month
- **Vercel**: Pro $20/month
- **Total**: ~$212/month

## Monitoring

### Render
- View logs in Render dashboard
- Set up health check alerts
- Monitor service status

### MongoDB Atlas
- Monitor database operations
- Set up performance alerts
- View slow queries

### Confluent Cloud
- Monitor topic throughput
- View consumer lag
- Set up alerts for issues

## Troubleshooting Production

### Services keep restarting
- Check Render logs for errors
- Verify environment variables
- Ensure MongoDB Atlas IP whitelist includes `0.0.0.0/0`
- Check Kafka credentials

### Events not being consumed
- Verify Kafka topic exists
- Check consumer group status in Confluent Cloud
- Verify SASL credentials
- Check consumer logs for connection errors

### Frontend can't reach API
- Verify API Gateway URL in Vercel environment variables
- Check CORS settings in API Gateway
- Test API Gateway directly with Postman

### Database connection errors
- Verify MongoDB connection string
- Check database user permissions
- Ensure IP whitelist is configured

## Rollback Strategy

If deployment fails:

1. Keep Docker Compose version running locally
2. Revert to previous Git commit
3. Redeploy from working commit
4. Check service-specific logs for errors

## Best Practices

1. **Environment Variables**: Never commit sensitive credentials
2. **Monitoring**: Set up uptime monitoring (e.g., UptimeRobot)
3. **Backups**: Enable MongoDB automated backups
4. **Logging**: Use centralized logging (e.g., LogDNA, Papertrail)
5. **CI/CD**: Set up automatic deployments on Git push
6. **Health Checks**: Implement `/health` endpoints (already included)

## Additional Resources

- [Render Documentation](https://render.com/docs)
- [Vercel Documentation](https://vercel.com/docs)
- [MongoDB Atlas Documentation](https://docs.atlas.mongodb.com)
- [Confluent Cloud Documentation](https://docs.confluent.io/cloud)

## Support

For issues specific to this deployment guide, check:
1. Service logs in Render dashboard
2. MongoDB Atlas monitoring
3. Confluent Cloud metrics
4. Vercel deployment logs
