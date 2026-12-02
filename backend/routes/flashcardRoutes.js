
import express from 'express';

import {
    getAllFlashcardSets,
    getFlashcards,
    reviewFlashcard,
    toggleStarFlashcard,
    deleteFlashcardSet
} from '../controllers/flashcardController.js';

import protect from '../middleware/auth.js';

const router = express.Router();

router.use(protect);

// Get all flashcard sets
router.get('/', getAllFlashcardSets);

// Get flashcards for a particular document
router.get('/:documentId', getFlashcards);

// Mark a flashcard as reviewed
router.post('/:cardId/review', reviewFlashcard);

// Star or unstar a flashcard
router.put('/:cardId/star', toggleStarFlashcard);

// Delete a flashcard set
router.delete('/:id', deleteFlashcardSet);

export default router;
