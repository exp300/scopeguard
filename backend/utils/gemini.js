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

const SCOPE_INSTRUCTION =
  'You are a contract compliance expert specializing in freelance agreements. ' +
  'Analyze whether a client\'s request falls within the scope of the provided contract. ' +
  'Be precise, cite exact clauses word-for-word, and protect the freelancer\'s interests. ' +
  'Choose IN_SCOPE only when the contract clearly covers the request. ' +
  'Choose OUT_SCOPE when the contract clearly excludes it or it is clearly new work. ' +
  'Choose AMBIGUOUS when the clause that applies is vague (for example "reasonable" or "minor") ' +
  'and a fair reader could decide either way: do not guess, explain both readings, ' +
  'and in the reply suggest what to agree on with the client. ' +
  'Always respond with valid JSON only — no markdown fences, no extra text.';

function validateVerdict(result) {
  if (!['IN_SCOPE', 'OUT_SCOPE', 'AMBIGUOUS'].includes(result.verdict)) {
    throw new Error('Invalid verdict value from AI');
  }
}

module.exports = { generateJson, validateVerdict, SCOPE_INSTRUCTION };
