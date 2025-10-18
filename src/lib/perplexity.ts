import Perplexity from '@perplexity-ai/perplexity_ai';

export function createPerplexityClient(): Perplexity {
  const apiKey = process.env.PERPLEXITY_API_KEY;
  if (!apiKey) {
    throw new Error('PERPLEXITY_API_KEY environment variable is required');
  }

  return new Perplexity({ apiKey });
}

export async function analyzeMemeImage(imageUrl: string) {
  const client = createPerplexityClient();

  const prompt = `Analyze this meme image and identify any pop culture references (movies, TV shows, etc.). Provide detailed information in the following structured format:

MOVIE/TV SHOW: [The exact title and year of the movie or TV show being referenced]

SCENE: [Describe the specific scene or moment being referenced in 2-3 sentences]

REFERENCE: [Explain what aspect of the pop culture item is being referenced and how it relates to the meme in 2-3 sentences]

JOKE: [Explain why this is funny or what the joke is in 2-3 sentences]

CONTEXT: [Provide cultural context about this reference, including when it became popular, why it's significant, etc. in 2-3 sentences]

IMPORTANT: Replace the bracketed placeholders with actual detailed content. Do not use asterisks, "**", or leave any section empty. If you cannot determine a particular aspect, provide your best analysis based on the image content.

If multiple references exist, focus on the primary one. Be specific and accurate with titles and years.`;

  const response = await client.chat.completions.create({
    model: 'sonar-pro',
    messages: [
      {
        role: 'user',
        content: [
          {
            type: 'image_url',
            image_url: {
              url: imageUrl
            }
          },
          {
            type: 'text',
            text: prompt
          }
        ]
      }
    ]
  });

  const content = response.choices[0]?.message?.content;

  // Handle both string and array content types
  if (typeof content === 'string') {
    return content;
  } else if (Array.isArray(content)) {
    // Extract text from content chunks
    return content
      .filter((chunk: any) => chunk.type === 'text')
      .map((chunk: any) => chunk.text)
      .join('');
  }

  return '';
}

export async function getMovieLore(movieTitle: string, year?: number) {
  const client = createPerplexityClient();

  const yearStr = year ? ` (${year})` : '';
  const prompt = `Provide detailed information about the cultural impact and awards for the ${movieTitle}${yearStr}:

1. AWARDS: List major awards won or nominated for (Oscars, Golden Globes, BAFTAs, etc.)
2. CULTURAL IMPACT: Describe the movie's cultural significance and lasting impact
3. TRIVIA: Share 3-5 interesting facts or trivia about the movie
4. BOX OFFICE: Mention budget and box office performance if notable
5. CRITICAL RECEPTION: Mention Rotten Tomatoes, Metacritic scores if available

Be factual and cite sources when possible.`;

  const response = await client.chat.completions.create({
    model: 'sonar-pro',
    messages: [
      {
        role: 'user',
        content: prompt
      }
    ]
  });

  const content = response.choices[0]?.message?.content;

  // Handle both string and array content types
  if (typeof content === 'string') {
    return content;
  } else if (Array.isArray(content)) {
    // Extract text from content chunks
    return content
      .filter((chunk: any) => chunk.type === 'text')
      .map((chunk: any) => chunk.text)
      .join('');
  }

  return '';
}

export async function findSimilarMovies(movieTitle: string) {
  const client = createPerplexityClient();

  const prompt = `Find the 3 movies that are most similar in tone, themes, and style to "${movieTitle}". Focus on films that share a similar atmosphere, storytelling approach, and critical acclaim — not just the same genre.

Format your response as a numbered list with this exact structure:
1. [Movie Title] ([Year]) — [Brief explanation of why it's similar]
2. [Movie Title] ([Year]) — [Brief explanation of why it's similar]
3. [Movie Title] ([Year]) — [Brief explanation of why it's similar]

Example for "No Country for Old Men":
1. There Will Be Blood (2007) — Shares a bleak tone, moral complexity, and exploration of greed and ambition.
2. Sicario (2015) — A tense, morally ambiguous thriller set along the U.S.-Mexico border.
3. Hell or High Water (2016) — A modern Western with similar pacing, themes of justice, and Americana grit.`;

  const response = await client.chat.completions.create({
    model: 'sonar-pro',
    messages: [
      {
        role: 'user',
        content: prompt
      }
    ]
  });

  return response.choices[0]?.message?.content || '';
}
