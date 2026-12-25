const { GoogleGenerativeAI } = require('@google/generative-ai');

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

// Tried in order: if one is overloaded, slow or returns broken JSON, the next one answers.
const MODELS = ['gemini-3.5-flash-lite', 'gemini-2.5-flash-lite'];
const TIMEOUT_MS = 20000;

/** Send a prompt and return the parsed JSON answer. `validate` may throw to reject an answer. */
async function generateJson({ systemInstruction, prompt, validate = () => {} }) {
  let lastError;
  for (const name of MODELS) {
    try {
      const model = genAI.getGenerativeModel({
        model: name,
        systemInstruction,
        // The limit includes thinking tokens, so keep it well above the JSON size.
        generationConfig: { responseMimeType: 'application/json', maxOutputTokens: 8192 },
      }, { timeout: TIMEOUT_MS });
      const response = await model.generateContent(prompt);
      const result = JSON.parse(response.response.text().trim());
      validate(result);
      return result;
    } catch (err) {
      console.error(`[gemini] ${name} failed:`, err.message);
      lastError = err;
    }
  }
  throw lastError;
}

function validateVerdict(result) {
  if (!['IN_SCOPE', 'OUT_SCOPE', 'AMBIGUOUS'].includes(result.verdict)) {
    throw new Error('Invalid verdict value from AI');
  }
}

module.exports = { generateJson, validateVerdict };
