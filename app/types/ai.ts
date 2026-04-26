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

export interface MarketNewsArticle {
  title: string;
  source: string;
  url: string;
  summary: string;
  datetime: number;
  symbol?: string;
}

export interface NewsSummary {
  symbol: string;
  articles: MarketNewsArticle[];
}

export interface AnalysisRequest {
  portfolio: PortfolioData;
  newsSummaries: NewsSummary[];
}
