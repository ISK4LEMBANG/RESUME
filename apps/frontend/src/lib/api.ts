import axios from 'axios';
import type { PortfolioData } from '../../../../packages/shared/types/portfolio';

// Express API first (edits show on refresh), then the static file (GitHub Pages)
const SOURCES: string[] = ['/api/portfolio', `${import.meta.env.BASE_URL}data/portfolio.json`];

export async function fetchPortfolio(): Promise<PortfolioData> {
  for (const url of SOURCES) {
    try {
      const { data } = await axios.get<PortfolioData>(url);
      // Without a proxy, Vite can answer /api/* with index.html (a string), so check it's an object
      if (data && typeof data === 'object') return data;
    } catch {
      /* try the next source */
    }
  }
  throw new Error('portfolio.json could not be loaded');
}