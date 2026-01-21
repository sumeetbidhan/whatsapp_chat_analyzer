# WhatsApp Group Engagement Analyzer

A simple Next.js application that analyzes WhatsApp group chat exports and displays engagement metrics for the last 7 days.

## Features

- **Daily Active Users**: Count of unique users who sent messages each day
- **Daily New Users**: Count of users who joined the group each day
- **Highly Active Users**: Users active on 4+ days in the last 7 days
- **Interactive Date Filter**: Select any reference date to analyze different time periods

## Tech Stack

- Next.js 16 (App Router)
- TypeScript
- Tailwind CSS
- Server Components & API Routes

## Getting Started

### Prerequisites

- Node.js 18+ installed
- npm or yarn

### Installation

1. Clone the repository:
```bash
git clone https://github.com/sumeetbidhan/whatsapp_chat_analyzer.git
cd whatsapp_chat_analyzer
```

2. Install dependencies:
```bash
npm install
```

3. Run the development server:
```bash
npm run dev
```

4. Open [http://localhost:3000](http://localhost:3000) in your browser

## How It Works

The application fetches WhatsApp chat data from a GitHub repository and parses it to extract:
- Message timestamps
- User names
- Message types (user messages vs system messages like joins)

It then calculates engagement metrics for the last 7 days from a selected reference date and displays them in a clean dashboard with a bar chart.

## Project Structure

```
├── app/
│   ├── api/analyze/route.ts    # API endpoint for data processing
│   ├── page.tsx                 # Main dashboard page
│   └── layout.tsx               # Root layout
├── components/
│   └── BarChart.tsx             # Bar chart component
├── lib/
│   ├── parser.ts                # WhatsApp chat parsing logic
│   └── analytics.ts             # Analytics calculations
└── ...
```

## Usage

1. Select a reference date using the date picker (defaults to the last date in the sample data)
2. The dashboard will automatically show analytics for the 7 days ending on that date
3. View the bar chart showing daily active users (blue) and new users (orange)
4. See the list of highly active users below the chart

## License

MIT
