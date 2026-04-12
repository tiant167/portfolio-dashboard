import { convertToModelMessages, streamText, UIMessage } from 'ai';
import { google } from '@ai-sdk/google';
import { aggregateNewsFromReddit, formatRedditPostsForLLM } from '@/lib/reddit';
import { PortfolioData } from '@/app/types/ai';

export const maxDuration = 60;

interface AnalysisRequest {
  messages: UIMessage[];
  portfolio: PortfolioData;
}

function buildAnalysisPrompt(portfolio: PortfolioData, newsContext: string): string {
  const holdingsText = portfolio.holdings
    .map(
      (h) =>
        `- ${h.symbol}: ${h.shares} shares @ $${h.currentPrice.toFixed(2)} = $${h.value.toFixed(2)} (${h.category})${
          h.targetPercentage ? ` [Target: ${h.targetPercentage}%]` : ''
        }`
    )
    .join('\n');

  const categoriesText = Object.entries(portfolio.categorizedValues)
    .map(([cat, value]) => `- ${cat}: $${value.toFixed(2)} (${((value / portfolio.totalCurrentValue) * 100).toFixed(1)}%)`)
    .join('\n');

  return `As a senior investment advisor, analyze the following portfolio based on recent market discussions.

## Portfolio Overview
Total Value: $${portfolio.totalCurrentValue.toFixed(2)}

### Holdings
${holdingsText}

### Asset Allocation
${categoriesText}

## Recent Market Discussions (Last 24h)
${newsContext}

## Your Task
Provide a comprehensive analysis in three sections:

### 1. News Summary
Concisely summarize the key market dynamics and sentiment around the holdings based on recent discussions. Focus on significant news, earnings, or market-moving events.

### 2. Deep Insights
Provide one level deeper thinking than typical market commentary:
- What are the second-order effects of recent developments?
- What risks or opportunities might others be missing?
- How do macro trends specifically impact this portfolio's positioning?

### 3. Recommendations
Based on the user's current allocation and goals (as inferred from their target percentages if provided):
- If the current allocation already matches their apparent strategy, affirm this and suggest minor tactical adjustments or rebalancing timing
- If there are misalignments, suggest gradual, incremental adjustments (no drastic changes)
- Consider the portfolio's apparent risk profile and investment style before making recommendations
- "No change" is a valid recommendation if the current positioning is sound

Remember: The user values stability and thoughtful, incremental adjustments over dramatic portfolio overhauls. Understand their strategy first, then recommend.`;
}

export async function POST(req: Request) {
  try {
    const { messages, portfolio }: AnalysisRequest = await req.json();

    if (!portfolio) {
      return new Response(JSON.stringify({ error: 'Portfolio data is required' }), {
        status: 400,
        headers: { 'Content-Type': 'application/json' },
      });
    }

    // Aggregate news from Reddit
    const newsSummaries = await aggregateNewsFromReddit(portfolio);
    const newsContext = formatRedditPostsForLLM(newsSummaries);

    // Determine if this is the initial analysis or a follow-up conversation
    const isInitialAnalysis = messages.length === 0 || messages.length === 1;

    let systemPrompt: string;
    let userMessages: UIMessage[];

    if (isInitialAnalysis) {
      // Initial analysis - provide the full context
      systemPrompt = buildAnalysisPrompt(portfolio, newsContext);
      userMessages = [
        {
          id: 'initial',
          role: 'user',
          parts: [{ type: 'text', text: 'Please analyze my portfolio based on recent market discussions.' }],
        },
      ];
    } else {
      // Follow-up conversation - maintain context
      systemPrompt = `You are a senior investment advisor continuing a conversation about the following portfolio. Be helpful, concise, and maintain context from previous messages.

## Portfolio Context
Total Value: $${portfolio.totalCurrentValue.toFixed(2)}
Holdings: ${portfolio.holdings.map((h) => `${h.symbol} ($${h.value.toFixed(2)})`).join(', ')}

## Recent Market Context
${newsContext}

Respond naturally to the user's follow-up questions while maintaining awareness of their portfolio and recent market dynamics.`;
      userMessages = messages;
    }

    const result = streamText({
      model: google('gemini-2.5-flash'),
      system: systemPrompt,
      messages: await convertToModelMessages(userMessages),
      temperature: 0.7,
      maxOutputTokens: 4000,
    });

    return result.toUIMessageStreamResponse();
  } catch (error) {
    console.error('Error in analysis API:', error);
    return new Response(
      JSON.stringify({ error: 'Failed to generate analysis' }),
      {
        status: 500,
        headers: { 'Content-Type': 'application/json' },
      }
    );
  }
}
