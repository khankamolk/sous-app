import axios from 'axios';
import * as cheerio from 'cheerio';

/**
 * Fetch content from a URL
 * @param {string} url - URL to fetch
 * @returns {Promise<string>} - Page content
 */
export async function fetchWebContent(url) {
  try {
    console.log(`🌐 Fetching content from: ${url}`);
    
    const response = await axios.get(url, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
        'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,image/webp,*/*;q=0.8',
        'Accept-Language': 'en-US,en;q=0.9',
        'Accept-Encoding': 'gzip, deflate, br',
        'Connection': 'keep-alive',
        'Upgrade-Insecure-Requests': '1'
      },
      timeout: 15000,
      maxRedirects: 5
    });

    const html = response.data;
    console.log(`✅ Fetched ${html.length} characters`);

    // Extract meaningful content using cheerio
    const $ = cheerio.load(html);
    
    // Remove script and style tags
    $('script, style, noscript, iframe').remove();
    
    // Try to find recipe-specific content
    let recipeContent = '';
    
    // Common recipe selectors
    const recipeSelectors = [
      '.recipe',
      '#recipe',
      '[itemtype*="Recipe"]',
      '.recipe-content',
      '.recipe-card',
      'article',
      'main',
      '.post-content',
      '.entry-content'
    ];
    
    for (const selector of recipeSelectors) {
      const content = $(selector).text();
      if (content.length > recipeContent.length) {
        recipeContent = content;
      }
    }
    
    // If no specific recipe container found, get body content
    if (recipeContent.length < 500) {
      recipeContent = $('body').text();
    }
    
    // Clean up whitespace
    recipeContent = recipeContent
      .replace(/\s+/g, ' ')
      .replace(/\n+/g, '\n')
      .trim();
    
    console.log(`📝 Extracted ${recipeContent.length} characters of recipe content`);
    
    if (recipeContent.length < 200) {
      throw new Error('Insufficient content extracted from page. The site may require JavaScript or be blocking requests.');
    }

    return recipeContent;

  } catch (error) {
    console.error(`❌ Failed to fetch ${url}:`, error.message);
    throw new Error(`Failed to fetch content from URL: ${error.message}`);
  }
}

/**
 * Check if URL is from a video platform
 * @param {string} url - URL to check
 * @returns {Object} - Platform info
 */
export function detectPlatform(url) {
  const urlObj = new URL(url);
  const hostname = urlObj.hostname.toLowerCase();

  if (hostname.includes('youtube.com') || hostname.includes('youtu.be')) {
    return { platform: 'youtube', isVideo: true };
  }
  
  if (hostname.includes('tiktok.com')) {
    return { platform: 'tiktok', isVideo: true };
  }

  if (hostname.includes('instagram.com')) {
    return { platform: 'instagram', isVideo: true };
  }

  return { platform: 'web', isVideo: false };
}