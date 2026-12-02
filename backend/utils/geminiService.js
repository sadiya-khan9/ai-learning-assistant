import dotenv from 'dotenv';
import { GoogleGenAI } from '@google/genai';

dotenv.config();

if (!process.env.GEMINI_API_KEY) {
    console.error('FATAL ERROR: GEMINI_API_KEY is not set in the environment variables.');
    process.exit(1);
}

const ai = new GoogleGenAI({
    apiKey: process.env.GEMINI_API_KEY
});

// Change the model from .env (GEMINI_MODEL) without touching code
const MODEL = process.env.GEMINI_MODEL || 'gemini-3.5-flash-lite';

// Turn a Gemini SDK error into a short readable message for the UI + logs
const geminiError = (action, error) => {
    let detail = error?.message || String(error);
    try {
        const parsed = JSON.parse(detail);
        detail = parsed?.error?.message || detail;
    } catch { /* not JSON, keep as is */ }
    const err = new Error(`Failed to ${action}: ${detail.slice(0, 300)}`);
    err.statusCode = error?.status && error.status >= 400 && error.status < 600 ? error.status : 500;
    return err;
};

/**
 * Generate flashcards from text
 */
export const generateFlashcards = async (text, count = 10) => {
    const prompt = `
Generate exactly ${count} educational flashcards from the following text.

Format each flashcard as:
Q: [Clear, specific question]
A: [Concise, accurate answer]
D: [Difficulty level: easy, medium, or hard]

Separate each flashcard with:
--

Text:
${text.substring(0, 15000)}
`;

    try {
        const response = await ai.models.generateContent({
            model: MODEL,
            contents: prompt
        });

        const generatedText = response.text || '';
        const flashcards = [];
        const cards = generatedText.split('--').filter(c => c.trim());

        for (const card of cards) {
            const lines = card.trim().split('\n');

            let question = '';
            let answer = '';
            let difficulty = 'medium';

            for (const line of lines) {
                if (line.startsWith('Q:')) {
                    question = line.substring(2).trim();
                } else if (line.startsWith('A:')) {
                    answer = line.substring(2).trim();
                } else if (line.startsWith('D:')) {
                    const diff = line.substring(2).trim().toLowerCase();

                    if (['easy', 'medium', 'hard'].includes(diff)) {
                        difficulty = diff;
                    }
                }
            }

            if (question && answer) {
                flashcards.push({ question, answer, difficulty });
            }
        }

        return flashcards.slice(0, count);

    } catch (error) {
        console.error('Error generating flashcards:', error);
        throw geminiError('generate flashcards', error);
    }
};

/**
 * Generate quiz questions
 */
export const generateQuiz = async (text, count = 5) => {
    const prompt = `
Generate exactly ${count} multiple-choice quiz questions from the following text.

Format each question as:
Q: [Clear, specific question]
A. [Option A]
B. [Option B]
C. [Option C]
D. [Option D]
Answer: [Correct option letter]
Explanation: [Brief explanation]
Difficulty: [Easy/Medium/Hard]

Separate each question with:
--

Text:
${text.substring(0, 15000)}
`;

    try {
        const response = await ai.models.generateContent({
            model: MODEL,
            contents: prompt
        });

        const generatedText = response.text || '';
        const questions = [];
        const questionBlocks = generatedText.split('--').filter(q => q.trim());

        for (const questionBlock of questionBlocks) {
            const lines = questionBlock.trim().split('\n');

            let question = '';
            const options = [];
            let answer = '';
            let explanation = '';
            let difficulty = 'medium';

            for (const line of lines) {
                const trimmed = line.trim();

                if (trimmed.startsWith('Q:')) {
                    question = trimmed.substring(2).trim();
                } else if (/^[A-D]\./.test(trimmed)) {
                    options.push(trimmed.substring(2).trim());
                } else if (trimmed.startsWith('Answer:')) {
                    answer = trimmed.substring(7).trim();
                } else if (trimmed.startsWith('Explanation:')) {
                    explanation = trimmed.substring(12).trim();
                } else if (trimmed.startsWith('Difficulty:')) {
                    difficulty = trimmed.substring(11).trim().toLowerCase();
                }
            }

            if (
                question &&
                options.length === 4 &&
                ['A', 'B', 'C', 'D'].includes(answer.toUpperCase())
            ) {
                const answerIndex = ['A', 'B', 'C', 'D'].indexOf(answer.toUpperCase());
                questions.push({
                    question,
                    options,
                    correctAnswer: options[answerIndex],
                    explanation,
                    difficulty
                });
            }
        }

        return questions.slice(0, count);

    } catch (error) {
        console.error('Error generating quiz questions:', error);
        throw geminiError('generate quiz questions', error);
    }
};

/**
 * Generate a summary of the document text
 */
export const generateSummary = async (text) => {
    const prompt = `
Summarize the following text in a clear and concise manner,
highlighting the key points and main ideas.

Text:
${text.substring(0, 20000)}
`;

    try {
        const response = await ai.models.generateContent({
            model: MODEL,
            contents: prompt
        });

        return (response.text || '').trim();

    } catch (error) {
        console.error('Error generating summary:', error);
        throw geminiError('generate summary', error);
    }
};

/**
 * Chat with document context
 */
export const chatWithContext = async (question, chunks) => {
    const context = chunks.map((c, i) => `Chunk ${i + 1}: ${c.content ?? c}`).join('\n\n');

    const prompt = `
You are an AI assistant. Use the following document context to answer the user's question.
If the answer is not in the context, respond with "I don't know".

Context:
${context}

Question:
${question}
`;

    try {
        const response = await ai.models.generateContent({
            model: MODEL,
            contents: prompt
        });

        return response.text || '';

    } catch (error) {
        console.error('Error generating chat response:', error);
        throw geminiError('generate chat response', error);
    }
};

/**
 * Explain a concept from the document
 */
export const explainConcept = async (concept, context) => {
    const prompt = `
You are an AI assistant. Use the following document context to explain the user's concept.
If the explanation is not in the context, respond with "I don't know".
Include examples and analogies to make the explanation clear.

Context:
${context.substring(0, 10000)}

Concept:
${concept}
`;

    try {
        const response = await ai.models.generateContent({
            model: MODEL,
            contents: prompt
        });

        return response.text || '';

    } catch (error) {
        console.error('Error generating concept explanation:', error);
        throw geminiError('generate concept explanation', error);
    }
};