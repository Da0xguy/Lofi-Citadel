// Gemini AI Service for Meme Generation
import { GoogleGenerativeAI } from '@google/generative-ai';

export interface MemeContentResult {
  caption: string;
  visualPrompt: string;
}

class AIService {
  private getClient(): GoogleGenerativeAI | null {
    const key = localStorage.getItem('gemini_api_key') || import.meta.env.VITE_GEMINI_API_KEY || '';
    if (!key || key === 'demo-key' || key === 'YOUR_GEMINI_API_KEY') {
      return null;
    }
    return new GoogleGenerativeAI(key);
  }

  hasApiKey(): boolean {
    return this.getClient() !== null;
  }

  async generateMemeContent(prompt: string): Promise<MemeContentResult> {
    const client = this.getClient();
    
    if (!client) {
      console.warn('Gemini API key not configured. Running in Demo Mode.');
      // Return smart fallback responses based on the prompt
      const caption = `When they tell you "${prompt}" but you're a HODLer 💎`;
      const visualPrompt = `A funny cartoon yeti character sitting on a block of ice in a futuristic digital landscape, holding a laptop, blue and purple neon lighting, 3D style`;
      return { caption, visualPrompt };
    }

    try {
      const model = client.getGenerativeModel({ 
        model: 'gemini-1.5-flash',
        generationConfig: { responseMimeType: 'application/json' }
      });

      const response = await model.generateContent(
        `You are a viral crypto meme generator. Based on the user's idea: "${prompt}", generate:
        1. A funny, punchy meme caption (under 60 characters).
        2. A highly descriptive, detailed prompt for a text-to-image generator to create the background image for this meme (e.g. including style, lighting, characters, and background).
        
        Respond with ONLY a JSON object of this structure:
        {
          "caption": "funny meme caption here",
          "visualPrompt": "detailed background image generation prompt here"
        }`
      );

      const text = response.response.text();
      const parsed = JSON.parse(text);
      
      return {
        caption: parsed.caption || prompt,
        visualPrompt: parsed.visualPrompt || prompt
      };
    } catch (error) {
      console.error('Gemini content generation failed, using fallback:', error);
      return {
        caption: `When you try to generate a meme about "${prompt}" and it just works`,
        visualPrompt: `A vibrant neon sign that says "${prompt}", digital art, high quality`
      };
    }
  }

  async generateMemeText(prompt: string): Promise<string> {
    const content = await this.generateMemeContent(prompt);
    return content.caption;
  }

  async generateMemeDescription(prompt: string): Promise<string> {
    const content = await this.generateMemeContent(prompt);
    return content.visualPrompt;
  }

  async analyzeTrending(): Promise<string[]> {
    const client = this.getClient();
    if (!client) {
      return ['#SuiNetwork', '#YetiMeme', '#DiamondHands', '#WalrusStorage', '#Bullish'];
    }

    try {
      const model = client.getGenerativeModel({ model: 'gemini-1.5-flash' });
      const result = await model.generateContent(
        'List 5 highly trending meme topics or hashtags for the Sui blockchain and crypto community. Format as a comma-separated list of hashtags. Keep it simple.'
      );
      const response = await result.response;
      return response.text().split(',').map(s => s.trim().replaceAll('"', '').replaceAll("'", ''));
    } catch (error) {
      return ['#SuiNetwork', '#YetiMeme', '#DiamondHands', '#WalrusStorage', '#Bullish'];
    }
  }
}

export const aiService = new AIService();
export default aiService;