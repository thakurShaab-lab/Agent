# SiteRevive AI - Setup Guide

Complete setup instructions for the AI-powered website audit and lead generation platform.

## Prerequisites

- Node.js (v18 or higher)
- MongoDB (v6 or higher)
- Redis (for BullMQ job queue - optional for basic functionality)
- Gmail account with App Password (for email sending)

## Installation Steps

### 1. Install Dependencies

From the root directory:

```bash
npm install
cd server
npm install
cd ../client
npm install
```

Or use the convenience script:

```bash
npm run install:all
```

### 2. Configure Environment Variables

Copy the example environment file:

```bash
cp .env.example .env
```

Edit the `.env` file with your configuration:

```env
# MongoDB
MONGODB_URI=mongodb://localhost:27017/siterevive

# JWT Secret
JWT_SECRET=your_super_secret_jwt_key_here_change_this

# Server
PORT=5000
NODE_ENV=development

# Email (Gmail SMTP)
EMAIL_HOST=smtp.gmail.com
EMAIL_PORT=587
EMAIL_USER=your_email@gmail.com
EMAIL_PASSWORD=your_app_password

# Frontend URL
CLIENT_URL=http://localhost:3000

# Redis (for job queue - optional)
REDIS_HOST=localhost
REDIS_PORT=6379
```

### 3. Set Up Gmail App Password

1. Go to your Google Account settings
2. Enable 2-factor authentication
3. Go to Security > App Passwords
4. Generate a new app password for "Mail"
5. Use this password in the `EMAIL_PASSWORD` field

### 4. Start MongoDB

Make sure MongoDB is running:

```bash
# On Windows (if using MongoDB as service)
# MongoDB should be running automatically

# Or start manually
mongod
```

### 5. Start Redis (Optional - for job queue)

If you want to use the background job queue features:

```bash
# On Windows
redis-server
```

### 6. Start the Application

#### Development Mode (Recommended)

Terminal 1 - Backend:
```bash
cd server
npm run dev
```

Terminal 2 - Frontend:
```bash
cd client
npm run dev
```

Or use the convenience script (requires concurrently):
```bash
npm run dev
```

#### Production Mode

Build the frontend:
```bash
cd client
npm run build
```

Start the backend:
```bash
cd server
npm start
```

### 7. Access the Application

- Frontend: http://localhost:3000
- Backend API: http://localhost:5000
- API Health Check: http://localhost:5000/api/health

## Usage Guide

### 1. Create an Account

1. Navigate to http://localhost:3000
2. Click "Get Started Free"
3. Fill in your name, email, and password
4. Click "Create Account"

### 2. Discover Websites

1. Go to Dashboard
2. Click "Discover Websites"
3. Enter a keyword (e.g., "restaurants")
4. Enter a location (e.g., "Delhi")
5. Click "Search"

### 3. Run Audits

1. Go to Leads page
2. Select websites you want to audit
3. Click "Audit Selected"
4. Wait for audits to complete (may take 1-3 minutes per website)

### 4. View Audit Results

1. Click on any lead in the Leads table
2. View detailed audit scores, issues, and recommendations
3. Check extracted contact information

### 5. Send Outreach Emails

1. From the Lead Detail page
2. Click "Send Email"
3. The system will generate a personalized email
4. Attach the audit report as PDF
5. Send via your configured Gmail account

## Features Overview

### Website Discovery
- Google search integration
- Business directory scraping
- CSV upload support
- Keyword + location search

### Automated Audits
- Google Lighthouse integration
- Performance metrics (LCP, FCP, CLS, TTI)
- SEO analysis
- Accessibility checks
- Mobile optimization testing
- UI/UX analysis with Puppeteer

### Contact Extraction
- Email extraction with regex patterns
- Phone number detection
- Social media profile links
- Contact form detection
- Obfuscated email handling

### Report Generation
- Professional HTML reports
- PDF export capability
- AI-powered summaries
- Visual score breakdowns
- Issue categorization

### Email Automation
- AI-generated personalized emails
- Template system
- Bulk email sending
- PDF attachment support
- Email tracking

### Analytics Dashboard
- Performance trends
- Industry breakdown
- Score distribution
- Email analytics
- Conversion tracking

## Project Structure

```
Agent/
├── client/                 # React frontend
│   ├── src/
│   │   ├── components/     # Reusable components
│   │   ├── context/        # React context (Auth, Theme)
│   │   └── pages/          # Page components
│   ├── package.json
│   └── vite.config.js
├── server/                 # Express backend
│   ├── controllers/        # Route controllers
│   ├── models/            # MongoDB schemas
│   ├── routes/            # API routes
│   ├── services/          # Business logic
│   │   ├── websiteDiscovery.js
│   │   ├── contactExtractor.js
│   │   ├── lighthouseAudit.js
│   │   ├── uiAnalyzer.js
│   │   ├── reportGenerator.js
│   │   ├── emailGenerator.js
│   │   └── emailService.js
│   ├── jobs/              # Background jobs
│   ├── middleware/        # Express middleware
│   └── server.js
├── .env.example
├── package.json
└── README.md
```

## API Endpoints

### Authentication
- POST `/api/auth/register` - Register new user
- POST `/api/auth/login` - Login user
- GET `/api/auth/profile` - Get user profile

### Websites
- POST `/api/websites/discover` - Discover websites
- POST `/api/websites` - Add website manually
- GET `/api/websites` - Get all websites
- GET `/api/websites/:id` - Get website details
- POST `/api/websites/:id/audit` - Run audit
- POST `/api/websites/bulk-audit` - Bulk audit
- DELETE `/api/websites/:id` - Delete website

### Audits
- GET `/api/audits` - Get all audits
- GET `/api/audits/:id` - Get audit details
- GET `/api/audits/stats` - Get audit statistics

### Contacts
- GET `/api/contacts` - Get all contacts
- GET `/api/contacts/leads` - Get leads with contact info
- GET `/api/contacts/:id` - Get contact details

### Emails
- POST `/api/emails/send` - Send email
- POST `/api/emails/bulk-send` - Bulk send emails
- GET `/api/emails` - Get email history
- GET `/api/emails/stats` - Get email statistics
- GET `/api/emails/test` - Test email connection

### Analytics
- GET `/api/analytics/dashboard` - Dashboard stats
- GET `/api/analytics/trends` - Performance trends
- GET `/api/analytics/industry` - Industry breakdown
- GET `/api/analytics/score-distribution` - Score distribution
- GET `/api/analytics/email` - Email analytics

## Troubleshooting

### MongoDB Connection Error
- Ensure MongoDB is running
- Check the MONGODB_URI in .env
- Verify MongoDB is accessible on the specified port

### Puppeteer/Lighthouse Errors
- Ensure Chrome/Chromium is installed
- Some systems may require additional dependencies
- On Windows, Puppeteer should work out of the box

### Email Sending Errors
- Verify Gmail App Password is correct
- Check that 2FA is enabled on your Google account
- Ensure SMTP settings are correct in .env

### Redis Connection Error (Optional)
- Redis is only required for background job queue
- The app will work without Redis for manual operations
- To use job queues, install and start Redis

### Tailwind CSS Warnings
- These are expected in development
- Will resolve after running `npm install` in client directory
- Not a critical issue for functionality

## Production Deployment

### Environment Variables
Set production-specific values:
- Strong JWT_SECRET
- Production MongoDB URI (e.g., MongoDB Atlas)
- Production email credentials
- Production Redis URL

### Build for Production

```bash
# Build frontend
cd client
npm run build

# The build output will be in client/dist
```

### Serve with PM2 (Recommended)

```bash
# Install PM2
npm install -g pm2

# Start backend
cd server
pm2 start server.js --name siterevive-api

# Start frontend (serve static files)
pm2 serve client/dist 3000 --name siterevive-client --spa
```

### Nginx Configuration (Optional)

Configure Nginx as a reverse proxy:

```nginx
server {
    listen 80;
    server_name your-domain.com;

    location / {
        proxy_pass http://localhost:3000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
    }

    location /api {
        proxy_pass http://localhost:5000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
    }
}
```

## Security Best Practices

1. **Never commit .env files** - They're already in .gitignore
2. **Use strong JWT secrets** in production
3. **Enable HTTPS** in production
4. **Rate limiting** is already implemented
5. **Input validation** is implemented on all endpoints
6. **Helmet.js** is configured for security headers
7. **Password hashing** with bcryptjs

## Support

For issues or questions:
- Check the troubleshooting section
- Review API endpoint documentation
- Ensure all dependencies are installed
- Verify environment variables are set correctly

## License

MIT License - See LICENSE file for details
