import axios from 'axios';
import * as cheerio from 'cheerio';

export async function scrapeWebsite(url: string): Promise<string> {
  const { data } = await axios.get(url, { timeout: 10000 });
  const $ = cheerio.load(data);
  $('script, style, nav, footer, header, iframe, noscript').remove();
  return $('body').text().replace(/\s+/g, ' ').trim().slice(0, 12000);
}