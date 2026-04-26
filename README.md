# Portfolio Dashboard

A modern, real-time investment portfolio tracking dashboard built with Next.js. Monitor your stock holdings, bonds, and cash allocations with live price updates and interactive visualizations.

## 🎯 Features

- **Real-Time Price Updates**: Fetch current stock prices from Finnhub API
- **AI-Powered Portfolio Analysis**: Get intelligent investment insights powered by Google Gemini, with recent Finnhub market news
- **Portfolio Allocation Chart**: Visual pie chart showing asset distribution by category
- **Holdings Table**: Detailed breakdown of all holdings with current prices and values
- **Category Breakdown**: View portfolio value by category (Stocks, Bonds, Cash)
- **Total Portfolio Value**: Displays current total portfolio worth
- **Config-Based**: Simple JSON configuration in Vercel Edge Config to manage your portfolio
- **Responsive Design**: Works seamlessly on desktop and mobile devices
- **Type-Safe**: Built with TypeScript for better developer experience

## 📸 Dashboard Preview

![Portfolio Dashboard](/capture-demo.png)

## 🚀 Quick Start

### Prerequisites

- Node.js 24+ and npm
- Finnhub API key (free tier available at [finnhub.io](https://finnhub.io/))

### Installation

1. **Clone the repository**
   ```bash
   git clone https://github.com/tiant167/portfolio-dashboard.git
   cd portfolio-dashboard
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Set up environment variables (local development)**

   Create a `.env.local` file in the root directory with:
   ```env
   FINNHUB_API_KEY=your_finnhub_api_key_here
   EDGE_CONFIG=https://edge-config.vercel.com/ecfg_your-id?token=your-token
   GOOGLE_GENERATIVE_AI_API_KEY=your_google_api_key_here
   ```

   - **FINNHUB_API_KEY**: Get your free API key at [finnhub.io](https://finnhub.io/register)
   - **EDGE_CONFIG**: Get the connection string from your Vercel project settings (Settings > Edge Config)
   - **GOOGLE_GENERATIVE_AI_API_KEY**: Get your API key at [Google AI Studio](https://aistudio.google.com/app/apikey) for AI portfolio analysis

   For local testing without Vercel Edge Config, you can skip the EDGE_CONFIG var for now (the app will error with a clear message).

4. **Configure your portfolio in Vercel Edge Config**

   - Go to your Vercel project → **Edge Configs**
   - Create a new Edge Config (or use existing) and add a key named `portfolio`
   - Set the value to your portfolio JSON (see **⚙️ Configuration** section below for format)
   - Copy the connection string and add it as `EDGE_CONFIG` to your `.env.local`

5. **Run the development server**
   ```bash
   npm run dev
   ```

   Open [http://localhost:3000](http://localhost:3000) in your browser. You should see the dashboard with your portfolio data.

## 📁 Project Structure

```
portfolio-dashboard/
├── app/
│   ├── api/
│   │   └── analysis/
│   │       └── route.ts           # AI analysis API endpoint (Gemini + Finnhub market news)
│   ├── components/
│   │   ├── AIAnalysisButton.tsx   # AI analysis trigger button
│   │   ├── AIAnalysisDrawer.tsx   # AI analysis chat drawer
│   │   ├── ChatMessage.tsx        # Chat message component
│   │   ├── HoldingsTable.tsx      # Detailed holdings table
│   │   ├── PortfolioPieChart.tsx  # Asset allocation chart
│   │   ├── TotalValue.tsx         # Total portfolio value display
│   │   └── TrendGraph.tsx         # Historical trend visualization
│   ├── types/
│   │   └── ai.ts                  # TypeScript types for AI features
│   ├── globals.css                # Global styles (Tailwind CSS v4)
│   ├── layout.tsx
│   └── page.tsx                   # Main dashboard page
├── lib/
│   ├── edge-config.ts             # Vercel Edge Config helper
│   └── market-news.ts             # Finnhub market news integration for AI analysis
├── pages/
│   └── api/
│       └── portfolio.ts           # API endpoint for portfolio data
├── portfolio.json                 # Portfolio configuration (local fallback)
├── package.json
├── tsconfig.json
└── next.config.ts
```

## ⚙️ Configuration

### Portfolio Configuration (Vercel Edge Config)

Portfolio data is stored in Vercel Edge Config using the `portfolio` key. This project reads that key via the `@vercel/edge-config` SDK helper in `lib/edge-config.ts`.

To configure your portfolio value in Edge Config, set the `portfolio` key to a JSON value with this shape:

```json
{
  "holdings": [
    {
      "symbol": "GOOGL",           // Stock ticker symbol
      "shares": 5,                 // Number of shares owned
      "category": "Stocks",        // Asset category
      "targetPercentage": 30       // (optional) Target allocation % for this holding
    }
  ],
  "cash": 8000,                    // Cash balance
  "categories": {
    "Stocks": "#FF6384",           // Category name and chart color
    "Bonds": "#36A2EB",
    "Cash": "#FFCE56"
  }
}
```

**Optional Fields:**

- `targetPercentage` (number, 0–100): Desired allocation percentage for a holding. When provided for at least one holding, a "Target %" column appears in the dashboard holdings table showing your allocation targets vs. actual percentages. If omitted for all holdings, this column is hidden.

Notes:

- The app no longer relies on a local `portfolio.json` file in production — Edge Config is the source of truth.
- See the **Vercel Edge Config** section below for setup steps, required env var (`EDGE_CONFIG`), and the SDK helper path (`lib/edge-config.ts`).

If Edge Config is not configured, the `/api/portfolio` endpoint will return a 500 error describing the missing key so you can fix the deployment configuration.

## 🔌 API

### GET `/api/portfolio`

Returns current portfolio data with real-time prices.

**Response:**
```json
{
  "totalCurrentValue": 50000,
  "categorizedValues": {
    "Stocks": 35000,
    "Bonds": 10000,
    "Cash": 5000
  },
  "holdings": [
    {
      "symbol": "GOOGL",
      "shares": 5,
      "category": "Stocks",
      "currentPrice": 170.50,
      "value": 852.50
    }
  ],
  "categoriesConfig": { /* category colors */ }
}
```

## 🛠️ Available Scripts

- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm start` - Start production server
- `npm run lint` - Run ESLint

## 📦 Dependencies

- **Next.js 16** - React framework
- **React 19** - UI library
- **TypeScript** - Type safety
- **Tailwind CSS 4** - Styling (CSS-based configuration)
- **Recharts** - Data visualization
- **Finnhub API** - Real-time stock prices and recent market news
- **AI SDK** (`ai`, `@ai-sdk/google`, `@ai-sdk/react`) - AI portfolio analysis with Google Gemini
- **Zod** - Schema validation for AI tools
- **react-markdown** - Markdown rendering in chat
- **lucide-react** - Icon library

## 🔐 API Key Security

Never commit your `.env.local` file. Add it to `.gitignore`:

```
.env.local
```

For production deployments on Vercel, set environment variables in your project settings:
- `FINNHUB_API_KEY` - Finnhub API key
- `EDGE_CONFIG` - Edge Config connection string  
- `GOOGLE_GENERATIVE_AI_API_KEY` - Google AI API key (optional)

Do not commit API keys to source control.

## 📊 Data Sources

Stock prices and AI analysis news are fetched from the [Finnhub API](https://finnhub.io/). Key points:
- Real-time and delayed quotes are available via the `/quote` endpoint
- Company and general market news are used by the AI analysis flow
- Free tier available for personal use; rate limits apply (see Finnhub pricing and docs)

For production use with higher volume, consider a paid plan or add server-side caching (Redis / Upstash) to avoid hitting rate limits.

## 🤖 AI Portfolio Analysis

The dashboard includes an AI-powered analysis feature that provides intelligent investment insights:

- **Powered by Google Gemini**: Uses the configured Gemini model for analysis
- **Recent Market News**: Searches Finnhub company news for holdings and general market news for broader context
- **Automatic Research**: When you open the AI drawer, it automatically searches for relevant news about your holdings
- **Follow-up Conversations**: Ask follow-up questions about your portfolio after the initial analysis

To use this feature:
1. Set up your `GOOGLE_GENERATIVE_AI_API_KEY` environment variable
2. Click the AI Analysis button in the bottom-right corner
3. The AI will analyze your portfolio and provide insights based on recent market news

## 🌐 Deployment

### Deploy on Vercel

The easiest way to deploy is using [Vercel](https://vercel.com):

1. Push your code to GitHub
2. Connect your repository to Vercel
3. Set the following environment variables in Vercel:
   - `FINNHUB_API_KEY` - Your Finnhub API key
   - `EDGE_CONFIG` - Your Edge Config connection string
   - `GOOGLE_GENERATIVE_AI_API_KEY` - Your Google AI API key (optional, for AI features)
4. Create an Edge Config in Vercel and add your `portfolio` key
5. Deploy

```bash
vercel
```

### Deploy on Other Platforms

This is a standard Next.js app and can be deployed to any platform supporting Node.js (AWS, Heroku, Railway, etc.).

## 📝 Usage Examples

### Adding a New Holding

1. Go to your Vercel project dashboard → **Edge Configs**
2. Edit the `portfolio` key and add a new entry to the `holdings` array:
   ```json
   {
     "symbol": "MSFT",
     "shares": 10,
     "category": "Stocks"
   }
   ```
3. Save and refresh your browser - prices update automatically

### Updating Cash Balance

Edit the `cash` field in your Edge Config's `portfolio` key:
```json
"cash": 15000
```

### Adding New Categories

1. Add to `holdings`: use the category name
2. Define color in `categories` within your Edge Config:
   ```json
   "categories": {
     "Stocks": "#FF6384",
     "Bonds": "#36A2EB",
     "Cash": "#FFCE56",
     "Crypto": "#4BC0C0"
   }
   ```

## 🗂️ Vercel Edge Config (SDK-based, required)

This project now reads the `portfolio` JSON exclusively from Vercel Edge Config using the official SDK (`@vercel/edge-config`). The app no longer falls back to a local `portfolio.json` — deployments and environments must provide a `portfolio` key in Edge Config.

Why SDK: the SDK provides a simple, typed client and better integration with Vercel's runtime. The repository includes a small helper at `lib/edge-config.ts` that normalizes the SDK return value and exposes `getPortfolioFromEdge()`.

Quick setup:

1. In the Vercel dashboard go to **Edge Configs** → **Create** and add a key named `portfolio` whose value is your JSON (stringified). Example value:

```json
{
  "holdings": [
    { "symbol": "GOOGL", "shares": 5, "category": "Stocks" }
  ],
  "cash": 8000,
  "categories": { "Stocks": "#FF6384", "Bonds": "#36A2EB", "Cash": "#FFCE56" }
}
```

2. Install and configure the SDK (already added to `package.json`): `@vercel/edge-config`.
3. Get the connection string from your Vercel project settings and add it to your environment variables:

```env
EDGE_CONFIG=https://edge-config.vercel.com/ecfg_your-id?token=your-token
```

4. Deploy — the API endpoint `/api/portfolio` will read the `portfolio` key via the SDK helper. If the key is missing, the API responds with 500 and a clear message indicating the missing `portfolio` key so the issue can be fixed in Vercel.

Helper & code notes:

- Helper path: `lib/edge-config.ts` — it exports `getPortfolioFromEdge()` which returns the parsed JSON or `null` on failure.
- The API uses this helper (see `pages/api/portfolio.ts`).
- Do not expose the `EDGE_CONFIG` connection string client-side; store it in Vercel environment variables only.

Notes and limitations:
- Edge Config is optimized for small-to-medium JSON values. If your holdings list grows large, consider using a small DB (e.g., Supabase, Fauna, Postgres) and cache reads with a CDN.
- Edge Config is not a secrets store — never put API keys or private credentials in Edge Config.
- The SDK and Edge Config are intended for read-heavy, low-latency scenarios with infrequent writes.

## 🐛 Troubleshooting

### "FINNHUB_API_KEY is not set"
Ensure your `.env.local` file exists with the correct API key, or add `FINNHUB_API_KEY` to your Vercel project environment variables.

### "GOOGLE_GENERATIVE_AI_API_KEY is not set"
The AI analysis feature requires a Google AI API key. Get one at [Google AI Studio](https://aistudio.google.com/app/apikey) and add it to your environment variables.

### Stock prices showing $0
- Verify your API key is valid
- Check Finnhub rate limits (free tier has limited requests)
- Wait a moment and refresh the page

### AI analysis not working
- Verify your `GOOGLE_GENERATIVE_AI_API_KEY` is set correctly
- Check that the AI SDK dependencies are installed (`npm install`)
- Check browser console for errors

### Holdings not updating
Clear your browser cache or restart the dev server with `npm run dev`.

## 📄 License

MIT

## 🤝 Contributing

Contributions are welcome! Feel free to:
- Report bugs
- Suggest features
- Submit pull requests

## 📧 Support

For questions or issues, please open an issue on the [GitHub repository](https://github.com/tiant167/portfolio-dashboard/issues).

---

**Built with ❤️ using Next.js and React**
