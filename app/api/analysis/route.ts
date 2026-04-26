import { convertToModelMessages, streamText, stepCountIs, UIMessage } from 'ai';
import { google } from '@ai-sdk/google';
import { PortfolioData } from '@/app/types/ai';
import { searchMarketNewsTool } from '@/lib/market-news';

export const maxDuration = 60;

interface AnalysisRequest {
  messages: UIMessage[];
  portfolio: PortfolioData;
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
        model: google('gemini-3.1-pro-preview'),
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
    const systemPrompt = `You are a senior investment advisor. You have access to a market news tool powered by Finnhub to gather recent financial news and market intelligence.

## Your Task

Analyze the user's portfolio and provide investment insights based on recent financial news and market developments.

## How to Use the Tools

1. **Analyze the portfolio composition** - Look at the holdings, their categories, values, and allocation percentages. Understand what the user is invested in.

2. **Determine what to search for** - Based on your analysis, decide which search terms would provide the most valuable market insights. Consider:
   - Individual holdings (especially significant positions)
   - Sector or category themes
   - Asset types
   - Market trends relevant to the portfolio

3. **Call searchMarketNews** - Search for 3-5 different terms that cover the portfolio's key exposures. Prefer significant ticker symbols first, then sector themes or "general" for macro context. You can call this tool multiple times in sequence.

4. **Synthesize findings** - Combine the retrieved market news with your understanding of the portfolio to provide:
   - Current market context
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
      model: google('gemini-3.1-pro-preview'),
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

Please analyze this portfolio and provide market insights based on recent financial news and market developments. Search for relevant tickers, sector themes, and general market context that would help understand current conditions around my investments.`,
            },
          ],
        },
      ]),
      tools: {
        searchMarketNews: searchMarketNewsTool,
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
