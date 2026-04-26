import { tool } from 'ai';
import { z } from 'zod';

export interface MarketNewsArticle {
  title: string;
  source: string;
  url: string;
  summary: string;
  datetime: number;
  symbol?: string;
}

interface FinnhubNewsArticle {
  category?: string;
  datetime?: number;
  headline?: string;
  id?: number;
  image?: string;
  related?: string;
  source?: string;
  summary?: string;
  url?: string;
}

interface MarketNewsResult {
  searchTerm: string;
  articles: MarketNewsArticle[];
  error?: string;
}

const FINNHUB_BASE_URL = 'https://finnhub.io/api/v1';
const NEWS_WINDOW_DAYS = 7;

function formatDate(date: Date) {
  return date.toISOString().slice(0, 10);
}

function getDateRange(daysBack: number) {
  const to = new Date();
  const from = new Date(to);
  from.setUTCDate(to.getUTCDate() - daysBack);

  return {
    from: formatDate(from),
    to: formatDate(to),
  };
}

function isTickerLike(searchTerm: string) {
  return /^[A-Z][A-Z0-9.-]{0,9}$/.test(searchTerm.trim());
}

function buildFinnhubUrl(path: string, params: Record<string, string>) {
  const apiKey = process.env.FINNHUB_API_KEY;

  if (!apiKey) {
    throw new Error('FINNHUB_API_KEY is not set');
  }

  const url = new URL(`${FINNHUB_BASE_URL}${path}`);
  Object.entries({ ...params, token: apiKey }).forEach(([key, value]) => {
    url.searchParams.set(key, value);
  });

  return url;
}

function normalizeArticles(
  articles: FinnhubNewsArticle[],
  symbol?: string
): MarketNewsArticle[] {
  const normalized = articles
    .filter((article) => article.headline && article.url)
    .map((article) => ({
      title: article.headline || 'Untitled',
      source: article.source || 'Finnhub',
      url: article.url || '',
      summary: article.summary || '',
      datetime: article.datetime || 0,
      symbol,
    }));

  return Array.from(
    new Map(normalized.map((article) => [article.url, article])).values()
  ).sort((a, b) => b.datetime - a.datetime);
}

function filterGeneralNews(
  articles: MarketNewsArticle[],
  searchTerm: string
): MarketNewsArticle[] {
  const terms = searchTerm
    .toLowerCase()
    .split(/\s+/)
    .filter((term) => term.length > 2);

  if (terms.length === 0 || searchTerm.toLowerCase() === 'general') {
    return articles;
  }

  const matches = articles.filter((article) => {
    const haystack = `${article.title} ${article.summary} ${article.source}`.toLowerCase();
    return terms.some((term) => haystack.includes(term));
  });

  return matches.length > 0 ? matches : articles;
}

async function fetchFinnhubNews(
  path: string,
  params: Record<string, string>
): Promise<FinnhubNewsArticle[]> {
  const url = buildFinnhubUrl(path, params);
  const response = await fetch(url, {
    headers: { Accept: 'application/json' },
    next: { revalidate: 300 },
  });

  if (!response.ok) {
    const errorText = await response.text().catch(() => '');
    throw new Error(
      `Finnhub API returned ${response.status}${errorText ? `: ${errorText.slice(0, 160)}` : ''}`
    );
  }

  const data = await response.json();

  if (!Array.isArray(data)) {
    throw new Error('Unexpected Finnhub news response format');
  }

  return data;
}

export async function searchMarketNews(searchTerm: string): Promise<MarketNewsResult> {
  const normalizedTerm = searchTerm.trim();
  const { from, to } = getDateRange(NEWS_WINDOW_DAYS);

  if (!normalizedTerm) {
    return {
      searchTerm,
      articles: [],
      error: 'Search term is required',
    };
  }

  try {
    const upperTerm = normalizedTerm.toUpperCase();

    if (isTickerLike(upperTerm) && upperTerm !== 'GENERAL') {
      const companyNews = await fetchFinnhubNews('/company-news', {
        symbol: upperTerm,
        from,
        to,
      });

      return {
        searchTerm: upperTerm,
        articles: normalizeArticles(companyNews, upperTerm).slice(0, 8),
      };
    }

    const generalNews = await fetchFinnhubNews('/news', {
      category: 'general',
    });

    return {
      searchTerm: normalizedTerm,
      articles: filterGeneralNews(normalizeArticles(generalNews), normalizedTerm).slice(0, 8),
    };
  } catch (error) {
    console.error('Finnhub market news error:', error);
    return {
      searchTerm,
      articles: [],
      error: error instanceof Error ? error.message : 'Unknown Finnhub news error',
    };
  }
}

export const searchMarketNewsTool = tool({
  description: `Search recent financial market news for a ticker, sector, asset type, or general market topic.

Use this to gather:
- Recent company-specific headlines for portfolio holdings
- General market developments that may affect portfolio allocation
- Sector or asset-class news relevant to the user's exposures

For ticker-like terms such as AAPL, MSFT, or SPY, this tool searches Finnhub company news from the last 7 days.
For broader terms such as technology, bonds, energy, or general, it searches Finnhub general market news and filters for relevance.

The search returns up to 8 articles with source, URL, summary, timestamp, and optional symbol.
If Finnhub is unavailable or the API key is missing, the tool returns an empty result with an error instead of failing the analysis request.`,
  inputSchema: z.object({
    searchTerm: z.string().describe('Ticker or market topic to search for, such as "AAPL", "SPY", "technology", "bonds", or "general"'),
  }),
  execute: async ({ searchTerm }) => {
    const result = await searchMarketNews(searchTerm);

    return {
      searchTerm: result.searchTerm,
      articlesFound: result.articles.length,
      articles: result.articles.map((article) => ({
        title: article.title,
        source: article.source,
        url: article.url,
        summary: article.summary.slice(0, 500),
        datetime: article.datetime,
        symbol: article.symbol,
      })),
      error: result.error,
    };
  },
});
