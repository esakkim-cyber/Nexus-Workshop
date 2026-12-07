const ApiError = require('../utils/ApiError');
const { getApiKey, getModel, isConfigured, API_BASE } = require('../config/gemini');

const REQUEST_TIMEOUT_MS = 120000;

const ensureConfigured = () => {
  if (!isConfigured()) {
    throw new ApiError(
      503,
      'The AI agent is not configured. Set the GEMINI_API_KEY environment variable.'
    );
  }
};

/**
 * Low-level call to the Gemini `generateContent` REST endpoint.
 * Uses the global fetch (Node 18+) with an abort-based timeout so a slow
 * upstream can never hang a request indefinitely.
 */
const generateContent = async ({ systemInstruction, contents, responseMimeType, temperature = 0.7 }) => {
  ensureConfigured();
  if (typeof fetch !== 'function') {
    throw new ApiError(500, 'This runtime does not provide fetch(); Gemini integration unavailable.');
  }

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);

  try {
    const response = await fetch(`${API_BASE}/${getModel()}:generateContent`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-goog-api-key': getApiKey(),
      },
      body: JSON.stringify({
        ...(systemInstruction ? { systemInstruction: { parts: [{ text: systemInstruction }] } } : {}),
        contents,
        generationConfig: {
          temperature,
          maxOutputTokens: 1024,
          ...(responseMimeType ? { responseMimeType } : {}),
        },
      }),
      signal: controller.signal,
    });

    if (!response.ok) {
      const detail = await response.text().catch(() => '');
      throw new ApiError(502, `Gemini request failed (${response.status}). ${detail.slice(0, 300)}`);
    }

    const payload = await response.json();
    const text = payload?.candidates?.[0]?.content?.parts?.map((p) => p.text).filter(Boolean).join('') || '';
    if (!text) throw new ApiError(502, 'Gemini returned an empty response.');
    return text;
  } catch (error) {
    if (error.name === 'AbortError') {
      throw new ApiError(504, 'The AI agent timed out. Please try again.');
    }
    if (error instanceof ApiError) throw error;
    throw new ApiError(502, `AI agent error: ${error.message}`);
  } finally {
    clearTimeout(timeout);
  }
};

const ASSISTANT_SYSTEM = `You are "Nexus Assistant", the built-in AI helper for the Nexus Workspace task-management app.
You help users organise work: planning tasks, prioritising, estimating effort, writing clearer task descriptions, and summarising workspace activity.
Be concise, practical and friendly. Use short paragraphs or bullet points. Never invent data that was not provided — if a workspace summary is supplied, ground your answer in it.`;

const SUGGEST_SYSTEM = `You are a project-management assistant. Given a task, propose concrete, actionable sub-steps.
Respond ONLY with valid minified JSON matching this exact shape:
{"subtasks":["..."],"estimateHours":number,"risks":["..."],"suggestedDueInDays":number,"tags":["..."]}
Provide 3-6 subtasks, a realistic estimate, 0-3 risks and 1-4 short tags.`;

/**
 * Free-form conversational reply for the workspace assistant.
 * `history` is an array of { role: 'user'|'model', text }.
 */
const chat = async ({ message, history = [], context }) => {
  const contents = history
    .filter((m) => m && m.text)
    .slice(-10)
    .map((m) => ({ role: m.role === 'model' ? 'model' : 'user', parts: [{ text: String(m.text) }] }));

  const prompt = context
    ? `Current workspace snapshot:\n${JSON.stringify(context)}\n\nUser: ${message}`
    : message;

  contents.push({ role: 'user', parts: [{ text: prompt }] });

  const reply = await generateContent({
    systemInstruction: ASSISTANT_SYSTEM,
    contents,
    temperature: 0.7,
  });

  return { reply };
};

/** Structured task-breakdown suggestions for a single task. */
const suggestSubtasks = async ({ title, description, priority }) => {
  const prompt = `Task title: ${title}\nPriority: ${priority || 'unspecified'}\nDescription: ${
    description || '(none provided)'
  }`;

  const raw = await generateContent({
    systemInstruction: SUGGEST_SYSTEM,
    contents: [{ role: 'user', parts: [{ text: prompt }] }],
    responseMimeType: 'application/json',
    temperature: 0.4,
  });

  try {
    const parsed = JSON.parse(raw);
    return {
      subtasks: Array.isArray(parsed.subtasks) ? parsed.subtasks.slice(0, 8).map(String) : [],
      estimateHours: Number(parsed.estimateHours) || null,
      risks: Array.isArray(parsed.risks) ? parsed.risks.slice(0, 4).map(String) : [],
      suggestedDueInDays: Number(parsed.suggestedDueInDays) || null,
      tags: Array.isArray(parsed.tags) ? parsed.tags.slice(0, 6).map(String) : [],
    };
  } catch {
    throw new ApiError(502, 'The AI agent returned an unexpected response format.');
  }
};

module.exports = { isConfigured, chat, suggestSubtasks };
