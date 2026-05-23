# SiteRevive AI

AI-powered website audit and lead generation SaaS platform for freelancers and agencies.

## Features

- **Website Discovery**: Automatically discover websites from Google search, business directories, and more
- **Automated Audits**: Performance, UI/UX, SEO, accessibility, and mobile optimization analysis
- **Contact Extraction**: Extract emails, phone numbers, and social media profiles
- **AI Reports**: Generate professional audit reports with PDF export
- **Lead Management**: CRM dashboard with filtering and analytics
- **Email Automation**: AI-generated personalized outreach emails with report attachments
- **Data Visualization**: Interactive charts and analytics dashboard

## Tech Stack

- **Frontend**: React.js, Tailwind CSS, Recharts
- **Backend**: Node.js, Express.js
- **Database**: MongoDB
- **Scraping**: Puppeteer, Cheerio
- **Performance**: Google Lighthouse
- **Email**: Nodemailer
- **PDF**: PDFKit
- **Auth**: JWT
- **Queue**: BullMQ

## Installation

1. Clone the repository
2. Copy `.env.example` to `.env` and configure environment variables
3. Install dependencies:
   ```bash
   npm run install:all
   ```
4. Start development servers:
   ```bash
   npm run dev
   ```

## Project Structure

```
├── client/          # React frontend
├── server/          # Express backend
└── README.md
```

## Usage

1. Register a new account
2. Enter keywords and location to discover websites
3. System automatically audits discovered websites
4. View leads in the dashboard
5. Generate and send personalized outreach emails

## License

MIT
