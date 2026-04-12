export interface Holding {
  symbol: string;
  shares: number;
  category: string;
  currentPrice: number;
  value: number;
  targetPercentage?: number;
}

export interface PortfolioData {
  totalCurrentValue: number;
  categorizedValues: { [category: string]: number };
  holdings: Holding[];
  categoriesConfig: { [category: string]: string };
}

export interface RedditPost {
  title: string;
  subreddit: string;
  score: number;
  url: string;
  created_utc: number;
  selftext?: string;
}

export interface NewsSummary {
  symbol: string;
  posts: RedditPost[];
}

export interface AnalysisRequest {
  portfolio: PortfolioData;
  newsSummaries: NewsSummary[];
}
