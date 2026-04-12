import { convertToModelMessages, streamText, stepCountIs, tool, UIMessage } from 'ai';
import { google } from '@ai-sdk/google';
import { z } from 'zod';
import { PortfolioData } from '@/app/types/ai';

export const maxDuration = 60;

interface AnalysisRequest {
  messages: UIMessage[];
  portfolio: PortfolioData;
}

// Reddit search tool
const searchRedditTool = tool({
  description: `Search Reddit for investment discussions about a specific topic from the last 24 hours.

This tool searches r/wallstreetbets, r/investing, r/stocks, r/StockMarket, and r/securityanalysis.

Use this to gather:
- Market sentiment about specific stocks or sectors
- Recent news and earnings discussions
- Investor opinions and analysis
- Trending investment themes

The search returns up to 8 relevant posts sorted by engagement.`,
  inputSchema: z.object({
    searchTerm: z.string().describe('The search term to look for (e.g., "AAPL", "tech stocks", "renewable energy", "crypto", "ETF", "dividend")'),
  }),
  execute: async ({ searchTerm }) => {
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
          postsFound: 0,
          posts: [],
          error: `Reddit API error: ${response.status}`,
        };
      }

      const data = await response.json();

      const posts = data.data.children
        .filter((post: any) => post.data.created_utc >= oneDayAgo)
        .filter((post: any) => post.data.score > 3)
        .map((post: any) => ({
          title: post.data.title,
          subreddit: post.data.subreddit,
          score: post.data.score,
          url: post.data.url,
          created_utc: post.data.created_utc,
          summary: post.data.selftext?.slice(0, 200),
        }));

      const uniquePosts = Array.from(new Map(posts.map((p: any) => [p.url, p])).values());

      return {
        searchTerm,
        postsFound: uniquePosts.length,
        posts: uniquePosts.sort((a: any, b: any) => b.score - a.score).slice(0, 8),
      };
    } catch (error) {
      return {
        searchTerm,
        postsFound: 0,
        posts: [],
        error: error instanceof Error ? error.message : 'Unknown error',
      };
    }
  },
});

export async function POST(req: Request) {
  try {
    const { messages, portfolio }: AnalysisRequest = await req.json();

    if (!portfolio) {
      return new Response(JSON.stringify({ error: 'Portfolio data is required' }), {
        status: 400,
        headers: { 'Content-Type': 'application/json' },
      });
    }

    // Determine if this is the initial analysis or a follow-up conversation
    const isInitialAnalysis = messages.length === 0 || messages.length === 1;

    if (!isInitialAnalysis) {
      // Follow-up conversation - simpler context without tools
      const systemPrompt = `You are a senior investment advisor continuing a conversation about a portfolio.

Portfolio Summary:
- Total Value: $${portfolio.totalCurrentValue.toFixed(2)}
- Holdings: ${portfolio.holdings.map((h) => `${h.symbol} ($${h.value.toFixed(2)})`).join(', ')}
- Categories: ${[...new Set(portfolio.holdings.map((h) => h.category))].join(', ')}

Respond naturally to the user's follow-up questions. If they ask about market news or specific holdings, you can reference your previous research.`;

      const result = streamText({
        model: google('gemini-2.5-flash'),
        system: systemPrompt,
        messages: await convertToModelMessages(messages),
        temperature: 0.7,
        maxOutputTokens: 4000,
      });

      return result.toUIMessageStreamResponse({
        sendReasoning: true,
      });
    }

    // Initial analysis - AI uses tools to gather data
    const systemPrompt = `You are a senior investment advisor. You have access to a Reddit search tool to gather market intelligence.

## Your Task

Analyze the user's portfolio and provide investment insights based on recent market discussions.

## How to Use the Tools

1. **Analyze the portfolio composition** - Look at the holdings, their categories, values, and allocation percentages. Understand what the user is invested in.

2. **Determine what to search for** - Based on your analysis, decide which search terms would provide the most valuable market insights. Consider:
   - Individual holdings (especially significant positions)
   - Sector or category themes
   - Asset types
   - Market trends relevant to the portfolio

3. **Call searchRedditTool** - Search for 3-5 different terms that cover the portfolio's key exposures. You can call this tool multiple times in sequence.

4. **Synthesize findings** - Combine the Reddit discussions with your understanding of the portfolio to provide:
   - Current market sentiment
   - Relevant news and developments
   - Strategic insights
   - Actionable recommendations

## Output Format

Start with a brief "Research Process" section showing what you analyzed and searched for.

Then provide:
### 1. News Summary
### 2. Deep Insights
### 3. Recommendations

Be thoughtful, conservative, and specific to this portfolio. Avoid generic advice.`;

    const holdingsInfo = portfolio.holdings.map((h) =>
      `- ${h.symbol}: ${h.shares} shares = $${h.value.toFixed(2)} (${((h.value / portfolio.totalCurrentValue) * 100).toFixed(1)}% of portfolio) | Category: ${h.category}${h.targetPercentage ? ` | Target: ${h.targetPercentage}%` : ''}`
    ).join('\n');

    const categoriesInfo = Object.entries(portfolio.categorizedValues)
      .map(([cat, val]) => `- ${cat}: $${val.toFixed(2)} (${((val / portfolio.totalCurrentValue) * 100).toFixed(1)}%)`)
      .join('\n');

    const result = streamText({
      model: google('gemini-2.5-flash'),
      system: systemPrompt,
      messages: await convertToModelMessages([
        {
          role: 'user',
          parts: [
            {
              type: 'text',
              text: `Please analyze my portfolio:

## Portfolio Overview
Total Value: $${portfolio.totalCurrentValue.toFixed(2)}

## Holdings
${holdingsInfo}

## Asset Allocation by Category
${categoriesInfo}

Please analyze this portfolio and provide market insights based on recent Reddit discussions. Search for relevant terms that would help understand market sentiment around my investments.`,
            },
          ],
        },
      ]),
      tools: {
        searchReddit: searchRedditTool,
      },
      stopWhen: stepCountIs(8),
      temperature: 0.7,
      maxOutputTokens: 4000,
    });

    return result.toUIMessageStreamResponse({
      sendReasoning: true,
    });
  } catch (error) {
    console.error('Error in analysis API:', error);
    return new Response(JSON.stringify({ error: 'Failed to generate analysis' }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' },
    });
  }
}
