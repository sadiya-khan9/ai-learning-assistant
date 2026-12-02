
import Flashcard from '../models/Flashcard.js';
import Document from '../models/Document.js';
import * as geminiService from '../utils/geminiService.js';
// @desc Get all flashcards for a document
// @route POST /api/flashcards/generate
// @access Private
export const generateFlashcards = async (req, res, next) => {
    try {
        const { documentId, count = 10 } = req.body;

        if (!documentId) {
            return res.status(400).json({
                success: false,
                error: 'Document ID is required',
                statusCode: 400
            });
        }

        // Find the uploaded document belonging to the logged-in user
        const document = await Document.findOne({
            _id: documentId,
            userId: req.user._id
        });

        if (!document) {
            return res.status(404).json({
                success: false,
                error: 'Document not found',
                statusCode: 404
            });
        }

        // Check if flashcards already exist
        const existingFlashcardSet = await Flashcard.findOne({
            documentId,
            userId: req.user._id
        });

        if (existingFlashcardSet) {
            return res.status(400).json({
                success: false,
                error: 'Flashcards already exist for this document',
                statusCode: 400
            });
        }

        // Generate flashcards using Gemini
        const flashcards = await geminiService.generateFlashcards(
            document.extractedText,
            parseInt(count, 10)
        );

        // Save generated flashcards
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

        res.status(201).json({
            success: true,
            message: 'Flashcards generated successfully',
            data: flashcardSet
        });

    } catch (error) {
        next(error);
    }
};


// @desc Get all flashcard sets for a user
// @route GET /api/flashcards
// @access Private
export const getAllFlashcardSets = async (req, res, next) => {
    try {
        const flashcardSets = await Flashcard.find({ userId: req.user._id }).populate('documentId', 'title').sort({ createdAt: -1 });
        res.status(200).json({
            success: true,
            count: flashcardSets.length,
            data: flashcardSets
        });
    } catch (error) {
        next(error);
    }
};

//@desc mark a flashcard as reviewed
// @route POST /api/flashcards/:cardId/review
// @access Private
export const reviewFlashcard = async (req, res, next) => {
    try {
        const flashcardSet = await Flashcard.findOne({ 'cards._id': req.params.cardId, userId: req.user._id });
        if (!flashcardSet) {
            return res.status(404).json({
                success: false,
                error: 'Flashcard not found',
                statusCode: 404
            });
        }
        const cardIndex = flashcardSet.cards.findIndex(
            card => card._id.toString() === req.params.cardId
        ); if (cardIndex === -1) {
            return res.status(404).json({
                success: false,
                error: 'Flashcard not found in reviewed cards',
                statusCode: 404
            });
        }
        //update review info
        flashcardSet.cards[cardIndex].lastReviewed = new Date();
        flashcardSet.cards[cardIndex].reviewCount += 1;
        await flashcardSet.save();

        res.status(200).json({
            success: true,
            data: flashcardSet,
            message: 'Flashcard reviewed successfully'
        });
    } catch (error) {
        next(error);
    }
};

//@desc toggle star a flashcard
// @route PUT /api/flashcards/:cardId/star
// @access Private
export const toggleStarFlashcard = async (req, res, next) => {
    try {
        const flashcardSet = await Flashcard.findOne({ 'cards._id': req.params.cardId, userId: req.user._id });
        if (!flashcardSet) {
            return res.status(404).json({
                success: false,
                error: 'Flashcard not found',
                statusCode: 404
            });
        }
        const cardIndex = flashcardSet.cards.findIndex(card => card._id.toString() === req.params.cardId);
        if (cardIndex === -1) {
            return res.status(404).json({
                success: false,
                error: 'Flashcard not found in cards',
                statusCode: 404
            });
        }
        //toggle star
        flashcardSet.cards[cardIndex].isStarred = !flashcardSet.cards[cardIndex].isStarred;
        await flashcardSet.save();

        res.status(200).json({
            success: true,
            data: flashcardSet,
            message: `Flashcard ${flashcardSet.cards[cardIndex].isStarred ? "starred" : "unstarred"}`
        });
    } catch (error) {
        next(error);
    }
};


//@desc delete a flashcard set
// @route DELETE /api/flashcards/:id
// @access Private
export const deleteFlashcardSet = async (req, res, next) => {
    try {
        const flashcardSet = await Flashcard.findOne({ _id: req.params.id, userId: req.user._id });
        if (!flashcardSet) {
            return res.status(404).json({
                success: false,
                error: 'Flashcard set not found',
                statusCode: 404
            });
        }
        await flashcardSet.deleteOne();

        res.status(200).json({
            success: true,
            message: 'Flashcard set deleted successfully'
        });
    } catch (error) {
        next(error);
    }
};


export const getFlashcards = async (req, res, next) => {
    try {
        const flashcardSet = await Flashcard.findOne({
            documentId: req.params.documentId,
            userId: req.user._id
        }).populate('documentId', 'title');

        if (!flashcardSet) {
            return res.status(404).json({
                success: false,
                error: 'Flashcards not found for this document',
                statusCode: 404
            });
        }

        res.status(200).json({
            success: true,
            data: flashcardSet
        });

    } catch (error) {
        next(error);
    }
};
