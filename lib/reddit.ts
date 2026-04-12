import { tool } from 'ai';
import { z } from 'zod';

interface RedditPost {
  title: string;
  subreddit: string;
  score: number;
  url: string;
  created_utc: number;
  selftext?: string;
}

/**
 * Search Reddit for posts related to a search term from the last 24 hours
 */
export async function searchReddit(searchTerm: string): Promise<{
  searchTerm: string;
  posts: RedditPost[];
  error?: string;
}> {
  const oneDayAgo = Math.floor(Date.now() / 1000) - 24 * 60 * 60;

  try {
    const query = `${searchTerm} stock OR ${searchTerm} investing OR ${searchTerm} market`;
    const encodedQuery = encodeURIComponent(query);
    const url = `https://www.reddit.com/search.json?q=${encodedQuery}&sort=hot&limit=10&t=day`;

    const response = await fetch(url, {
      headers: { 'User-Agent': 'PortfolioDashboard/1.0' },
    });

    if (!response.ok) {
      return {
        searchTerm,
        posts: [],
        error: `Reddit API error: ${response.status}`,
      };
    }

    const data = await response.json();

    const posts: RedditPost[] = data.data.children
      .filter((post: any) => post.data.created_utc >= oneDayAgo)
      .filter((post: any) => post.data.score > 3)
      .map((post: any): RedditPost => ({
        title: post.data.title,
        subreddit: post.data.subreddit,
        score: post.data.score,
        url: post.data.url,
        created_utc: post.data.created_utc,
        selftext: post.data.selftext?.slice(0, 500),
      }));

    // Remove duplicates by URL
    const uniquePosts = Array.from(
      new Map(posts.map((p) => [p.url, p])).values()
    );

    return {
      searchTerm,
      posts: uniquePosts.sort((a: any, b: any) => b.score - a.score).slice(0, 8),
    };
  } catch (error) {
    return {
      searchTerm,
      posts: [],
      error: error instanceof Error ? error.message : 'Unknown error',
    };
  }
}

/**
 * AI Tool: Search Reddit for market discussions
 */
export const searchRedditTool = tool({
  description: `Search Reddit for investment discussions about a specific topic from the last 24 hours.

This tool searches r/wallstreetbets, r/investing, r/stocks, r/StockMarket, and r/securityanalysis.

Use this to gather:
- Market sentiment about specific stocks or sectors
- Recent news and earnings discussions
- Investor opinions and analysis
- Trending investment themes

The search returns up to 8 relevant posts sorted by engagement (upvotes).`,
  inputSchema: z.object({
    searchTerm: z.string().describe('The search term to look for (e.g., "AAPL", "tech stocks", "renewable energy", "crypto", "ETF", "dividend")'),
  }),
  execute: async ({ searchTerm }) => {
    const result = await searchReddit(searchTerm);
    return {
      searchTerm: result.searchTerm,
      postsFound: result.posts.length,
      posts: result.posts.map(p => ({
        title: p.title,
        subreddit: p.subreddit,
        score: p.score,
        summary: p.selftext?.slice(0, 200),
      })),
      error: result.error,
    };
  },
});
