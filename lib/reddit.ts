import { NewsSummary, PortfolioData } from '@/app/types/ai';

// Reddit API endpoint for searching posts
const REDDIT_SEARCH_URL = 'https://www.reddit.com/search.json';

// Subreddits to search for investment discussions
const INVESTMENT_SUBREDDITS = [
  'wallstreetbets',
  'investing',
  'stocks',
  'StockMarket',
  'securityanalysis',
];

interface RedditApiPost {
  data: {
    title: string;
    subreddit: string;
    score: number;
    url: string;
    created_utc: number;
    selftext?: string;
    num_comments: number;
  };
}

interface RedditApiResponse {
  data: {
    children: RedditApiPost[];
  };
}

/**
 * Fetch Reddit posts related to a stock symbol from the last 24 hours
 */
async function fetchRedditPostsForSymbol(symbol: string): Promise<NewsSummary['posts']> {
  const posts: NewsSummary['posts'] = [];
  const oneDayAgo = Math.floor(Date.now() / 1000) - 24 * 60 * 60;

  // Search for posts mentioning the symbol
  const query = `${symbol} stock OR ${symbol} investment`;
  const encodedQuery = encodeURIComponent(query);

  for (const subreddit of INVESTMENT_SUBREDDITS) {
    try {
      const url = `${REDDIT_SEARCH_URL}?q=${encodedQuery}&sort=hot&limit=5&t=day&restrict_sr=0`;

      const response = await fetch(url, {
        headers: {
          'User-Agent': 'PortfolioDashboard/1.0',
        },
      });

      if (!response.ok) {
        console.warn(`Reddit API error for ${symbol} in ${subreddit}: ${response.status}`);
        continue;
      }

      const data: RedditApiResponse = await response.json();

      const relevantPosts = data.data.children
        .filter((post) => post.data.created_utc >= oneDayAgo)
        .filter((post) => post.data.score > 5) // Filter low engagement posts
        .map((post) => ({
          title: post.data.title,
          subreddit: post.data.subreddit,
          score: post.data.score,
          url: post.data.url,
          created_utc: post.data.created_utc,
          selftext: post.data.selftext?.slice(0, 500), // Limit text length
        }));

      posts.push(...relevantPosts);
    } catch (error) {
      console.warn(`Failed to fetch Reddit posts for ${symbol} from ${subreddit}:`, error);
    }
  }

  // Remove duplicates and sort by score
  const uniquePosts = Array.from(
    new Map(posts.map((p) => [p.url, p])).values()
  );

  return uniquePosts.sort((a, b) => b.score - a.score).slice(0, 10);
}

/**
 * Aggregate news from Reddit for all holdings in the portfolio
 */
export async function aggregateNewsFromReddit(
  portfolio: PortfolioData
): Promise<NewsSummary[]> {
  const symbols = portfolio.holdings.map((h) => h.symbol);
  const summaries: NewsSummary[] = [];

  // Fetch posts for each symbol in parallel
  const results = await Promise.allSettled(
    symbols.map(async (symbol) => {
      const posts = await fetchRedditPostsForSymbol(symbol);
      return { symbol, posts };
    })
  );

  for (const result of results) {
    if (result.status === 'fulfilled') {
      summaries.push(result.value);
    } else {
      console.warn('Failed to fetch news:', result.reason);
    }
  }

  return summaries;
}

/**
 * Format Reddit posts into a readable summary for the LLM
 */
export function formatRedditPostsForLLM(summaries: NewsSummary[]): string {
  if (summaries.every((s) => s.posts.length === 0)) {
    return 'No significant Reddit discussions found for the holdings in the last 24 hours.';
  }

  return summaries
    .filter((s) => s.posts.length > 0)
    .map((summary) => {
      const postsText = summary.posts
        .map(
          (post) =>
            `- "${post.title}" (r/${post.subreddit}, ${post.score} upvotes)`
        )
        .join('\n');

      return `## ${summary.symbol}\n${postsText}`;
    })
    .join('\n\n');
}
