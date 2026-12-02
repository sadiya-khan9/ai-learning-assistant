import Document from '../models/Document.js';
import Flashcard from '../models/Flashcard.js';
import Quiz from '../models/Quiz.js';
import ChatHistory from '../models/ChatHistory.js';
import * as geminiService from '../utils/geminiService.js';
import { findRelevantChunks } from '../utils/textChunker.js';
import { generateFlashcards as generateWithGemini } from '../utils/geminiService.js';

// @desc Generate flashcards from document
// @route POST /api/ai/generate-flashcards
// @access Private
export const generateFlashcards = async (req, res, next) => {
    try {
        console.log("STEP 1: Controller reached");

        const { documentId, count = 10 } = req.body || {};

        console.log("STEP 2: Document ID:", documentId);
        console.log("STEP 3: Logged-in user ID:", req.user?._id);

        if (!documentId) {
            return res.status(400).json({
                success: false,
                error: 'Document ID is required'
            });
        }

        const document = await Document.findOne({
            _id: documentId,
            userId: req.user._id
        });

        console.log("STEP 4: Document found:", !!document);

        if (!document) {
            return res.status(404).json({
                success: false,
                error: 'Document not found'
            });
        }

        console.log("STEP 5: Document status:", document.status);
        console.log("STEP 6: Extracted text exists:", !!document.extractedText);
        console.log("STEP 7: Extracted text length:", document.extractedText?.length);

        if (document.status !== 'ready' || !document.extractedText) {
            return res.status(400).json({
                success: false,
                error: 'Document is still being processed'
            });
        }

        const existingFlashcardSet = await Flashcard.findOne({
            documentId,
            userId: req.user._id
        });

        console.log("STEP 8: Existing flashcards:", !!existingFlashcardSet);

        if (existingFlashcardSet) {
            return res.status(400).json({
                success: false,
                error: 'Flashcards already exist for this document'
            });
        }

        console.log("STEP 9: Calling Gemini");

        const flashcards = await generateWithGemini(
            document.extractedText,
            parseInt(count, 10)
        );

        console.log("STEP 10: Gemini generated:", flashcards?.length);

        const flashcardSet = await Flashcard.create({
            userId: req.user._id,
            documentId,
            cards: flashcards.map(card => ({
                question: card.question,
                answer: card.answer,
                difficulty: card.difficulty,
                reviewCount: 0,
                isStarred: false
            }))
        });

        console.log("STEP 11: Flashcards saved");

        res.status(201).json({
            success: true,
            message: 'Flashcards generated successfully',
            data: flashcardSet
        });

    } catch (error) {
        console.error("FLASHCARD GENERATION ERROR:", error);
        next(error);
    }
};


// @desc Generate quiz from document
// @route POST /api/ai/generate-quiz
// @access Private
export const generateQuiz = async (req, res, next) => {
    try {
        const { documentId, numQuestions = 5, title } = req.body;
        if (!documentId) {
            return res.status(400).json({
                success: false,
                error: 'Please provide documentId', statusCode: 400
            });
        }
        const document = await Document.findOne({
            _id: documentId, userId: req.user._id, status: 'ready'
        });
        if (!document) {
            return res.status(404).json({
                success: false,
                error: 'Document not found or not ready', statusCode: 404
            });
        }
        // Generate quiz using Gemini
        const questions = await geminiService.generateQuiz(
            document.extractedText, parseInt(numQuestions)
        );

        //Save to database
        const quiz = await Quiz.create({
            userId: req.user._id,
            documentId: document._id,
            title: title || `${document.title} - Quiz`,
            questions: questions,
            totalQuestions: questions.length,
            userAnswers: [],
            score: 0,
        });

        res.status(200).json({
            success: true,
            data: quiz,
            message: 'Quiz generated successfully'
        });

    } catch (error) {
        next(error)
    }
};

// @desc Generate document summary
// @route POST /api/ai/generate-summary
// @access Private
export const generateSummary = async (req, res, next) => {
    try {
        const { documentId } = req.body;
        if (!documentId) {
            return res.status(400).json({
                success: false,
                error: 'Please provide documentId', statusCode: 400
            });
        }
        const document = await Document.findOne({
            _id: documentId, userId: req.user._id, status: 'ready'
        });

        if (!document) {
            return res.status(404).json({
                success: false,
                error: 'Document not found or not ready', statusCode: 404
            });
        }
        // Generate summary using Gemini
        const summary = await geminiService.generateSummary(document.extractedText);

        res.status(200).json({
            success: true,
            data: {
                documentId: document._id,
                title: document.title,
                summary,
            },
            message: 'Summary generated successfully'
        });
    }
    catch (error) {
        next(error)
    }
};


//@desc chat with document
// @route POST /api/ai/chat
// @access Private
export const chat = async (req, res, next) => {
    try {
        const { documentId, question } = req.body;
        if (!documentId || !question) {
            return res.status(400).json({
                success: false,
                error: 'Please provide documentId and question', statusCode: 400
            });
        }
        const document = await Document.findOne({
            _id: documentId, userId: req.user._id, status: 'ready'
        });
        if (!document) {
            return res.status(404).json({
                success: false,
                error: 'Document not found or not ready', statusCode: 404
            });
        }
        // Find relevant chunks
        const relevantChunks = findRelevantChunks(document.chunks, question, 3);
        const chunkIndices = relevantChunks.map(c => c.chunkIndex);
        // Get or create chat history
        let chatHistory = await ChatHistory.findOne({
            userId: req.user._id, documentId: document._id
        });
        if (!chatHistory) {
            chatHistory = await ChatHistory.create({
                userId: req.user._id, documentId: document._id, messages: []
            });
        }

        // Generate response using Gemini
        const answer = await geminiService.chatWithContext(question, relevantChunks);

        // Save conversation
        chatHistory.messages.push(
            {
                role: 'user',
                content: question,
                timestamp: new Date(), relevantChunks: []
            },
            {
                role: 'assistant', content: answer, timestamp: new Date(), relevantChunks: chunkIndices
            }
        );
        await chatHistory.save();
        res.status(200).json({
            success: true,
            data: {
                question, answer, relevantChunks: chunkIndices, chatHistoryId: chatHistory._id
            },
            message: "Response generated successfully"
        });
    }
    catch (error) {
        next(error)
    }
};
//@desc explain concept from document
// @route POST /api/ai/explain-concept
// @access Private
export const explainConcept = async (req, res, next) => {
    try {
        const { documentId, concept } = req.body;
        if (!documentId || !concept) {
            return res.status(400).json({
                success: false,
                error: 'Please provide documentId and concept', statusCode: 400
            });
        }

        const document = await Document.findOne({
            _id: documentId, userId: req.user._id, status: 'ready'
        });
        if (!document) {
            return res.status(404).json({
                success: false,
                error: "Document not found or not ready", statusCode: 404
            });
        }

        //find relevant chunks for the concept
        const relevantChunks = findRelevantChunks(document.chunks,
            concept, 3);
        const context = relevantChunks.map(c => c.content).join('\n\n');
        // Generate explanation using Gemini
        const explanation = await geminiService.explainConcept(concept, context);
        res.status(200).json({
            success: true,
            data: {
                concept, explanation,
                relevantChunks: relevantChunks.map(c => c.chunkIndex)
            },
            message: 'Explanation generated successfully'
        });
    }
    catch (error) {
        next(error)
    }
};

//@desc get chat history for a document
// @route GET /api/ai/chat-history/:documentId
// @access Private
export const getChatHistory = async (req, res, next) => {
    try {
        const { documentId } = req.params;
        if (!documentId) {
            return res.status(400).json({
                success: false,
                error: 'Please provide documentId', statusCode: 400
            });
        }

        const chatHistory = await ChatHistory.findOne({
            userId: req.user._id, documentId: documentId
        }).select('messages'); // Only retrieve the messages array
        if (!chatHistory) {
            return res.status(200).json({
                success: true,
                data: [], // Return an empty array if no chat history found
                message: 'No chat history found for this document'
            });
        }
        res.status(200).json({
            success: true, data: chatHistory.messages,
            message: 'Chat history retrieved successfully'
        });
    } catch (error) {
        next(error)
    }
};