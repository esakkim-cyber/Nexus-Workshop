/**
 * Google Gemini configuration.
 *
 * The API key is read from `GEMINI_API_KEY`, which is a BLANK placeholder by
 * default in `.env` — never hardcode it. When unset, `isConfigured()` returns
 * false and the AI endpoints respond with a clean 503 instead of failing hard.
 */
const DEFAULT_MODEL = 'gemini-3.6-flash';
const API_BASE = 'https://generativelanguage.googleapis.com/v1beta/models';

const getApiKey = () => {
  const key = process.env.GEMINI_API_KEY;
  return key && key.trim() ? key.trim() : '';
};

const getModel = () => (process.env.GEMINI_MODEL || DEFAULT_MODEL).trim();

/** True only when a non-empty Gemini API key is configured. */
const isConfigured = () => Boolean(getApiKey());

module.exports = { getApiKey, getModel, isConfigured, API_BASE, DEFAULT_MODEL };
