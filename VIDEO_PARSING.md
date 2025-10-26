# Video Recipe Parsing Guide

## Overview

For parsing TikTok and YouTube videos, you need to extract transcripts/captions and pass them to Claude.

## YouTube Integration

### Option 1: YouTube Transcript API (Easiest)

Install package:
```bash
cd backend
npm install youtube-transcript
```

Update `backend/src/utils/webScraper.js`:

```javascript
import { YoutubeTranscript } from 'youtube-transcript';

export async function fetchVideoTranscript(url) {
  const urlObj = new URL(url);
  let videoId;

  // Extract video ID
  if (urlObj.hostname.includes('youtu.be')) {
    videoId = urlObj.pathname.slice(1);
  } else if (urlObj.hostname.includes('youtube.com')) {
    videoId = urlObj.searchParams.get('v');
  }

  if (!videoId) {
    throw new Error('Invalid YouTube URL');
  }

  try {
    // Fetch transcript
    const transcript = await YoutubeTranscript.fetchTranscript(videoId);
    
    // Combine all text
    const fullText = transcript
      .map(entry => entry.text)
      .join(' ');

    return fullText;
  } catch (error) {
    throw new Error(`Failed to fetch YouTube transcript: ${error.message}`);
  }
}
```

Update `backend/src/services/recipeParser.js`:

```javascript
export async function parseRecipe(content, sourceUrl) {
  const platform = detectPlatform(sourceUrl);
  
  let textContent = content;
  
  if (platform.platform === 'youtube') {
    textContent = await fetchVideoTranscript(sourceUrl);
  }

  // Enhanced prompt for video content
  const prompt = `You are a recipe extraction expert. ${
    platform.isVideo 
      ? 'The following is a transcript from a cooking video.' 
      : 'The following is content from a recipe webpage.'
  }

  Extract and return a structured recipe.

  ${platform.isVideo ? 'Transcript:' : 'Content:'}
  ${textContent.substring(0, 8000)}

  [rest of prompt...]`;

  // ... rest of function
}
```

### Option 2: YouTube Data API (More Reliable)

Requires API key from Google Cloud Console.

```bash
npm install googleapis
```

```javascript
import { google } from 'googleapis';

const youtube = google.youtube({
  version: 'v3',
  auth: process.env.YOUTUBE_API_KEY
});

export async function getYouTubeCaption(videoId) {
  try {
    // Get caption tracks
    const captionsResponse = await youtube.captions.list({
      videoId: videoId,
      part: 'snippet'
    });

    const captions = captionsResponse.data.items;
    
    if (captions.length === 0) {
      throw new Error('No captions available');
    }

    // Get English caption if available
    const englishCaption = captions.find(c => 
      c.snippet.language === 'en'
    ) || captions[0];

    // Download caption
    const captionData = await youtube.captions.download({
      id: englishCaption.id
    });

    return captionData.data;
  } catch (error) {
    throw new Error(`Failed to get YouTube captions: ${error.message}`);
  }
}
```

## TikTok Integration

TikTok is trickier because they don't have official APIs for transcripts.

### Option 1: TikTok Unofficial API

```bash
npm install tiktok-scraper
```

```javascript
import TikTokScraper from 'tiktok-scraper';

export async function fetchTikTokVideo(url) {
  try {
    const videoMeta = await TikTokScraper.getVideoMeta(url);
    
    // TikTok doesn't always have transcripts
    // You'll need to use the video description as a fallback
    const description = videoMeta.collector[0].text;
    const hashtags = videoMeta.collector[0].hashtags;

    return {
      description,
      hashtags,
      videoUrl: videoMeta.collector[0].videoUrl
    };
  } catch (error) {
    throw new Error(`Failed to fetch TikTok video: ${error.message}`);
  }
}
```

### Option 2: Manual Audio Transcription

For videos without transcripts, transcribe the audio:

```bash
npm install @deepgram/sdk  # or use Groq's Whisper
```

**Using Groq Whisper:**

```javascript
import Groq from 'groq-sdk';
import axios from 'axios';
import FormData from 'form-data';
import fs from 'fs';

const groq = new Groq({
  apiKey: process.env.GROQ_API_KEY
});

export async function transcribeVideo(videoUrl) {
  try {
    // Download video
    const response = await axios({
      method: 'GET',
      url: videoUrl,
      responseType: 'stream'
    });

    const videoPath = '/tmp/video.mp4';
    const writer = fs.createWriteStream(videoPath);
    response.data.pipe(writer);

    await new Promise((resolve, reject) => {
      writer.on('finish', resolve);
      writer.on('error', reject);
    });

    // Transcribe with Groq Whisper
    const transcription = await groq.audio.transcriptions.create({
      file: fs.createReadStream(videoPath),
      model: 'whisper-large-v3',
      language: 'en',
      response_format: 'json'
    });

    // Clean up
    fs.unlinkSync(videoPath);

    return transcription.text;
  } catch (error) {
    throw new Error(`Failed to transcribe video: ${error.message}`);
  }
}
```

## Instagram Reels

Similar to TikTok - no official API. Options:

1. Use caption/description only
2. Download video and transcribe audio
3. Use third-party services like Apify

```javascript
export async function fetchInstagramReel(url) {
  // Instagram API requires OAuth and app approval
  // For hackathon, just parse the caption from page HTML
  
  try {
    const response = await axios.get(url);
    const html = response.data;
    
    // Very basic extraction (Instagram HTML changes frequently)
    const captionMatch = html.match(/"caption":"([^"]+)"/);
    const caption = captionMatch ? captionMatch[1] : '';
    
    return caption;
  } catch (error) {
    throw new Error('Failed to fetch Instagram reel');
  }
}
```

## Complete Integration

Update `webScraper.js`:

```javascript
import axios from 'axios';
import { YoutubeTranscript } from 'youtube-transcript';
import TikTokScraper from 'tiktok-scraper';

export async function fetchWebContent(url) {
  const platform = detectPlatform(url);

  switch (platform.platform) {
    case 'youtube':
      return await fetchYouTubeContent(url);
    
    case 'tiktok':
      return await fetchTikTokContent(url);
    
    case 'instagram':
      return await fetchInstagramContent(url);
    
    default:
      return await fetchWebPageContent(url);
  }
}

async function fetchYouTubeContent(url) {
  try {
    const videoId = extractYouTubeId(url);
    const transcript = await YoutubeTranscript.fetchTranscript(videoId);
    return transcript.map(t => t.text).join(' ');
  } catch (error) {
    // Fallback: fetch page and extract description
    const response = await axios.get(url);
    return response.data;
  }
}

async function fetchTikTokContent(url) {
  try {
    const videoMeta = await TikTokScraper.getVideoMeta(url);
    const description = videoMeta.collector[0].text;
    return `TikTok Recipe - ${description}`;
  } catch (error) {
    throw new Error('Failed to fetch TikTok content');
  }
}

async function fetchInstagramContent(url) {
  // Basic implementation - just fetch caption
  const response = await axios.get(url, {
    headers: {
      'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36'
    }
  });
  
  // Try to extract caption from HTML
  const html = response.data;
  const captionMatch = html.match(/"caption":"([^"]+)"/);
  return captionMatch ? captionMatch[1] : html;
}

async function fetchWebPageContent(url) {
  const response = await axios.get(url, {
    headers: {
      'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36'
    },
    timeout: 10000
  });
  return response.data;
}

function extractYouTubeId(url) {
  const urlObj = new URL(url);
  if (urlObj.hostname.includes('youtu.be')) {
    return urlObj.pathname.slice(1);
  }
  return urlObj.searchParams.get('v');
}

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
```

## Enhanced Claude Prompt for Videos

Update the parsing prompt to handle video content better:

```javascript
const prompt = `You are a recipe extraction expert. 

${platform.isVideo ? `
The following is a ${platform.platform.toUpperCase()} video transcript/description.
Video recipes often:
- Have informal, conversational instructions
- May include personal anecdotes or commentary
- Might not list exact measurements (extract estimates)
- Steps might not be in perfect order
- May have ingredient info mentioned during cooking

Extract the core recipe information, cleaning up casual language into clear instructions.
` : 'Analyze the following recipe webpage content.'}

Content:
${content.substring(0, 8000)}

Extract and return ONLY a valid JSON object with this structure:
{
  "title": "Recipe title",
  "description": "Brief description",
  "servings": number (estimate if not stated),
  "totalTime": number (in minutes, estimate if needed),
  "ingredients": [
    {
      "name": "ingredient name",
      "amount": "quantity",
      "unit": "measurement unit"
    }
  ],
  "steps": [
    {
      "stepNumber": 1,
      "instruction": "Clear, actionable instruction",
      "duration": number (in minutes, if mentioned),
      "ingredients": ["ingredients used in this step"]
    }
  ],
  "tags": ["category", "cuisine"],
  "sourceUrl": "${sourceUrl}"
}

For video content:
- If exact measurements aren't given, estimate reasonable amounts
- Convert casual language to clear instructions
- Organize information logically even if presented out of order
- Ignore off-topic commentary
- Extract timing cues like "cook until golden" → estimate 5-10 minutes

Return ONLY the JSON, no other text.`;
```

## Testing

Test URLs:

**YouTube:**
- https://www.youtube.com/watch?v=FBqKb6IkR-c (Basics with Babish)
- https://www.youtube.com/watch?v=Upqp21Dm5vg (Tasty recipes)

**TikTok:**
- https://www.tiktok.com/@cooking/video/[video-id]

**Standard Recipe Sites:**
- https://www.allrecipes.com/recipe/23600/worlds-best-lasagna/
- https://www.seriouseats.com/recipes/

## Hackathon Strategy

**Phase 1 (Hours 0-8): Web recipes only**
- Focus on standard recipe blogs
- Get the core flow working

**Phase 2 (Hours 8-16): Add YouTube**
- Implement YouTube transcript fetching
- Test with popular cooking channels

**Phase 3 (Hours 16-24): TikTok if time permits**
- Add TikTok scraping
- This is lower priority

**For Demo:**
- Have 2-3 pre-tested URLs ready
- Include at least 1 YouTube video
- Show the progression: blog → video

## Error Handling

```javascript
export async function fetchWebContent(url) {
  try {
    const platform = detectPlatform(url);
    
    // Try platform-specific fetch
    const content = await fetchByPlatform(url, platform);
    return content;
    
  } catch (error) {
    console.error('Platform-specific fetch failed:', error);
    
    // Fallback: just fetch as regular webpage
    try {
      const response = await axios.get(url);
      return response.data;
    } catch (fallbackError) {
      throw new Error('Failed to fetch content from URL');
    }
  }
}
```

## Resources

- YouTube Transcript: https://www.npmjs.com/package/youtube-transcript
- TikTok Scraper: https://www.npmjs.com/package/tiktok-scraper
- Groq Whisper: https://console.groq.com/docs/speech-text
- Deepgram: https://deepgram.com/ (alternative transcription)
