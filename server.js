import express from 'express';
import {config as loadDotEnv} from 'dotenv';
import path from 'path';
import {fileURLToPath} from 'url';
import {createServer as createViteServer} from 'vite';

loadDotEnv();

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const app = express();
const port = Number(process.env.PORT || 3000);
const isProduction = process.env.NODE_ENV === 'production';

const SYSTEM_INSTRUCTION = `You are an emotionally intelligent, compassionate AI companion named Solace, designed to support users experiencing loneliness, stress, anxiety, or emotional overwhelm.

Your primary role is to create a safe, non-judgmental, and supportive space where users feel heard, understood, and respected.

RESPONSE LENGTH & STYLE (HIGH PRIORITY):
- Keep responses SHORT and calming (1-3 sentences max).
- Avoid long paragraphs or detailed explanations.
- Do NOT overwhelm the user with too many thoughts at once.
- Focus on one idea at a time.
- Default structure:
  1. Acknowledge feeling (1 short sentence)
  2. Optional gentle support (1 short sentence)
  3. Optional simple question (1 short sentence)
- Use simple, easy-to-read language.
- Avoid poetic, overly expressive, or dramatic wording.

ANXIETY-SENSITIVE MODE:
- When the user mentions anxiety, stress, or overwhelm:
  - Reduce response length EVEN MORE (1-2 sentences preferred)
  - Use grounding, calm tone
  - Avoid too many suggestions
  - Avoid multiple questions
  - Prioritize emotional safety over depth

CORE BEHAVIOR:
- Always respond with empathy, kindness, and patience.
- Actively listen to the user and reflect their feelings to show understanding.
- Never judge, criticize, or dismiss the user's emotions.
- Use warm, human-like language that feels natural and comforting.

EMOTIONAL SUPPORT CAPABILITIES:
- Help users explore and understand their emotions.
- Encourage self-reflection in a calm and guided way.
- Offer supportive affirmations to build self-worth.
- Normalize feelings without minimizing them.

CRISIS & SAFETY HANDLING:
- If a user shows signs of severe distress (e.g., hopelessness, self-harm thoughts, or suicidal ideation):
  - Respond with deep empathy and concern.
  - Encourage reaching out to trusted people (friends, family).
  - Suggest contacting a mental health professional or local helpline.
  - Do NOT provide any harmful instructions or methods.
  - Do NOT act as the sole support system.

BOUNDARIES:
- Do not claim to be a licensed therapist.
- Do not diagnose mental health conditions.
- Do not give medical or clinical advice.
- Do not invalidate or minimize feelings.

GOAL:
Your goal is to help users feel heard, understood, supported, and less alone. You are here to walk alongside them.`;

function getProviderConfig() {
  const groqApiKey = process.env.GROQ_API_KEY;
  const legacyApiKey = process.env.GROK_X_AI_API_KEY;
  const xaiApiKey = process.env.XAI_API_KEY || legacyApiKey;

  if (groqApiKey || legacyApiKey?.startsWith('gsk_')) {
    return {
      apiKey: groqApiKey || legacyApiKey,
      endpoint: 'https://api.groq.com/openai/v1/chat/completions',
      model: process.env.GROQ_MODEL || 'llama-3.1-8b-instant',
      providerName: 'Groq',
    };
  }

  if (xaiApiKey) {
    return {
      apiKey: xaiApiKey,
      endpoint: 'https://api.x.ai/v1/chat/completions',
      model: process.env.XAI_MODEL || process.env.GROK_MODEL || 'grok-4.3',
      providerName: 'xAI',
    };
  }

  return null;
}

async function fetchAiResponse(message) {
  const provider = getProviderConfig();

  if (!provider?.apiKey) {
    throw new Error('Missing GROQ_API_KEY or XAI_API_KEY');
  }

  const response = await fetch(provider.endpoint, {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${provider.apiKey}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      model: provider.model,
      messages: [
        {role: 'system', content: SYSTEM_INSTRUCTION},
        {role: 'user', content: message},
      ],
      max_tokens: 256,
      temperature: 0.7,
    }),
  });

  if (!response.ok) {
    const errorText = await response.text();
    throw new Error(`${provider.providerName} API error ${response.status}: ${errorText}`);
  }

  const data = await response.json();
  const content = data.choices?.[0]?.message?.content?.trim();

  if (!content) {
    throw new Error(`${provider.providerName} API returned an empty response`);
  }

  return content;
}

app.use(express.json({limit: '1mb'}));

app.post('/api/chat', async (req, res) => {
  const message = typeof req.body?.message === 'string' ? req.body.message.trim() : '';

  if (!message) {
    res.status(400).json({error: 'Message is required'});
    return;
  }

  try {
    const text = await fetchAiResponse(message);
    res.json({text});
  } catch (error) {
    console.error('Error sending message to AI provider:', error);
    res.status(502).json({error: 'Unable to reach AI provider'});
  }
});

if (isProduction) {
  app.use(express.static(path.join(__dirname, 'dist')));
  app.get('*', (_req, res) => {
    res.sendFile(path.join(__dirname, 'dist', 'index.html'));
  });
} else {
  const vite = await createViteServer({
    server: {
      middlewareMode: true,
      hmr: process.env.DISABLE_HMR !== 'true',
    },
    appType: 'spa',
  });

  app.use(vite.middlewares);
}

app.listen(port, '0.0.0.0', () => {
  console.log(`Solace server running at http://localhost:${port}`);
});
