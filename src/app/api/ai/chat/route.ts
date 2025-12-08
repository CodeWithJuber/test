import { NextRequest, NextResponse } from 'next/server';
import OpenAI from 'openai';
import {
  ISLAMIC_AI_SYSTEM_PROMPT,
  AI_MODE_INSTRUCTIONS,
  isFatwaRequest,
  FATWA_REDIRECT_RESPONSE,
} from '@/constants/ai';

// Model to use - using GPT-4 Turbo as gpt-5.1 doesn't exist yet
// Update this when newer models become available
const MODEL = 'gpt-4-turbo-preview';

interface ChatMessage {
  role: 'user' | 'assistant' | 'system';
  content: string;
}

interface ChatRequest {
  messages: ChatMessage[];
  mode?: 'chat' | 'dua' | 'reflection';
  locale?: string;
}

// Lazy-initialize OpenAI client
let openaiClient: OpenAI | null = null;

function getOpenAIClient(): OpenAI | null {
  if (!process.env.OPENAI_API_KEY) {
    return null;
  }
  if (!openaiClient) {
    openaiClient = new OpenAI({
      apiKey: process.env.OPENAI_API_KEY,
    });
  }
  return openaiClient;
}

export async function POST(request: NextRequest) {
  try {
    const openai = getOpenAIClient();

    // Check for API key
    if (!openai) {
      return NextResponse.json(
        { error: 'OpenAI API key not configured' },
        { status: 500 }
      );
    }

    const body: ChatRequest = await request.json();
    const { messages, mode = 'chat', locale = 'en' } = body;

    if (!messages || !Array.isArray(messages) || messages.length === 0) {
      return NextResponse.json(
        { error: 'Messages are required' },
        { status: 400 }
      );
    }

    // Get the last user message
    const lastUserMessage = messages
      .filter((m) => m.role === 'user')
      .pop();

    // Check for fatwa request
    if (lastUserMessage && isFatwaRequest(lastUserMessage.content)) {
      return NextResponse.json({
        content: FATWA_REDIRECT_RESPONSE,
        mode,
      });
    }

    // Build system prompt based on mode
    let systemPrompt = ISLAMIC_AI_SYSTEM_PROMPT;

    // Add mode-specific instructions
    if (mode in AI_MODE_INSTRUCTIONS) {
      systemPrompt += `\n\n${AI_MODE_INSTRUCTIONS[mode as keyof typeof AI_MODE_INSTRUCTIONS]}`;
    }

    // Add language instruction
    const languageInstructions: Record<string, string> = {
      en: 'Respond in English. Include Arabic text for Quran verses and duas with transliteration.',
      ar: 'Respond primarily in Arabic (العربية). Include English transliterations for duas when helpful.',
      ur: 'Respond primarily in Urdu (اردو). Include Arabic for Quran/duas with Urdu explanation and transliteration.',
      hi: 'Respond in Hindustani (हिन्दुस्तानी) - the mixed Hindi-Urdu used by Indian Muslims. Use Islamic terms like नमाज़, रोज़ा, दुआ, ज़िक्र, etc. Include Arabic for Quran/duas with transliteration and meaning.',
    };

    systemPrompt += `\n\n${languageInstructions[locale] || languageInstructions.en}`;

    // Prepare messages for OpenAI
    const openaiMessages: OpenAI.Chat.ChatCompletionMessageParam[] = [
      { role: 'system', content: systemPrompt },
      ...messages.map((m) => ({
        role: m.role as 'user' | 'assistant',
        content: m.content,
      })),
    ];

    // Call OpenAI API
    const completion = await openai.chat.completions.create({
      model: MODEL,
      messages: openaiMessages,
      max_tokens: 1000,
      temperature: 0.7,
      presence_penalty: 0.1,
      frequency_penalty: 0.1,
    });

    const responseContent =
      completion.choices[0]?.message?.content ||
      'I apologize, but I was unable to generate a response. Please try again.';

    return NextResponse.json({
      content: responseContent,
      mode,
      usage: completion.usage,
    });
  } catch (error) {
    console.error('AI Chat Error:', error);

    // Handle specific OpenAI errors
    if (error instanceof OpenAI.APIError) {
      if (error.status === 401) {
        return NextResponse.json(
          { error: 'Invalid API key' },
          { status: 500 }
        );
      }
      if (error.status === 429) {
        return NextResponse.json(
          { error: 'Rate limit exceeded. Please try again later.' },
          { status: 429 }
        );
      }
    }

    return NextResponse.json(
      { error: 'An error occurred while processing your request' },
      { status: 500 }
    );
  }
}
