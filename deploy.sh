#!/bin/bash

# BeepCare Deployment Script
# This script automates deployment to Heroku + Vercel

set -e

echo "🚀 BeepCare Deployment Script"
echo "=================================="

# Check if we're in the right directory
if [ ! -f "backend/package.json" ]; then
    echo "❌ Error: Must be run from BeepCare root directory"
    exit 1
fi

# Get app name
read -p "Enter Heroku app name (e.g., beepcare-backend): " HEROKU_APP
read -p "Enter Vercel project name (e.g., beepcare-frontend): " VERCEL_PROJECT

echo ""
echo "📦 Step 1: Deploy Backend to Heroku"
echo "===================================="

if command -v heroku &> /dev/null; then
    heroku create $HEROKU_APP 2>/dev/null || echo "App may already exist"

    echo "Adding PostgreSQL addon..."
    heroku addons:create heroku-postgresql:hobby-dev -a $HEROKU_APP 2>/dev/null || echo "Database may already exist"

    read -p "Enter Twilio Account SID: " TWILIO_SID
    read -p "Enter Twilio Auth Token: " TWILIO_TOKEN
    read -p "Enter Twilio Phone Number (e.g., +1234567890): " TWILIO_PHONE

    echo "Setting environment variables..."
    heroku config:set \
        JWT_SECRET=$(openssl rand -base64 32) \
        TWILIO_ACCOUNT_SID=$TWILIO_SID \
        TWILIO_AUTH_TOKEN=$TWILIO_TOKEN \
        TWILIO_PHONE_NUMBER=$TWILIO_PHONE \
        NODE_ENV=production \
        -a $HEROKU_APP

    echo "Running database migrations..."
    heroku run "psql \$DATABASE_URL < backend/schema.sql" -a $HEROKU_APP

    echo "Pushing code to Heroku..."
    git push heroku main

    echo "✅ Backend deployed!"
    BACKEND_URL="https://$HEROKU_APP.herokuapp.com"
    echo "Backend URL: $BACKEND_URL"
else
    echo "❌ Heroku CLI not found. Install with: npm install -g heroku"
fi

echo ""
echo "📦 Step 2: Deploy Frontend to Vercel"
echo "====================================="

if command -v vercel &> /dev/null; then
    cd frontend

    echo "Creating .env.production..."
    echo "REACT_APP_API_URL=$BACKEND_URL/api" > .env.production.local

    echo "Deploying to Vercel..."
    vercel --prod

    cd ..
    echo "✅ Frontend deployed!"
else
    echo "❌ Vercel CLI not found. Install with: npm install -g vercel"
    echo "Or deploy manually at vercel.com"
fi

echo ""
echo "✅ Deployment complete!"
echo ""
echo "Next steps:"
echo "1. Visit your frontend URL"
echo "2. Create admin account"
echo "3. Generate staff codes"
echo "4. Test staff login"
echo "5. Send test message"
