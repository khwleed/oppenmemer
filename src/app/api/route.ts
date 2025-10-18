import Perplexity from '@perplexity-ai/perplexity_ai';

// testing out perplexity SDK

function createClient(): Perplexity {
    const apiKey = process.env.PERPLEXITY_API_KEY;
    if (!apiKey) {
        console.error("Error: PERPLEXITY_API_KEY environment variable is required");
        process.exit(1);
    }
    
    return new Perplexity({ apiKey });
}

const client = createClient();