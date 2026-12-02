
import axiosInstance from "../utils/axiosInstance";
import { API_PATHS } from "../utils/apiPaths";

// Get All Flashcard Sets
const getAllFlashcardSets = async () => {
    try {
        const response = await axiosInstance.get(
            API_PATHS.FLASHCARDS.GET_ALL_FLASHCARD_SETS
        );

        return response.data;
    } catch (error) {
        throw error.response?.data || {
            message: "Failed to fetch flashcard sets",
        };
    }
};

// Get Flashcards for a Document
const getFlashcardsForDocument = async (documentId) => {
    try {
        const response = await axiosInstance.get(
            API_PATHS.FLASHCARDS.GET_FLASHCARDS_FOR_DOC(documentId)
        );

        return response.data;
    } catch (error) {
        throw error.response?.data || {
            message: "Failed to fetch flashcards",
        };
    }
};

// Review Flashcard
const reviewFlashcard = async (cardId, cardIndex) => {
    try {
        const response = await axiosInstance.post(
            API_PATHS.FLASHCARDS.REVIEW_FLASHCARD(cardId),
            { cardIndex }
        );

        return response.data;
    } catch (error) {
        throw error.response?.data || {
            message: "Failed to review flashcard",
        };
    }
};

// Toggle Star
const toggleStar = async (cardId) => {
    try {
        const response = await axiosInstance.put(
            API_PATHS.FLASHCARDS.TOGGLE_STAR_FLASHCARD(cardId)
        );

        return response.data;
    } catch (error) {
        throw error.response?.data || {
            message: "Failed to toggle flashcard star",
        };
    }
};

// Delete Flashcard Set
const deleteFlashcardSet = async (id) => {
    try {
        const response = await axiosInstance.delete(
            API_PATHS.FLASHCARDS.DELETE_FLASHCARD_SET(id)
        );

        return response.data;
    } catch (error) {
        throw error.response?.data || {
            message: "Failed to delete flashcard set",
        };
    }
};

// Flashcard Service
const flashcardService = {
    getAllFlashcardSets,
    getFlashcardsForDocument,
    reviewFlashcard,
    toggleStar,
    deleteFlashcardSet,
};

export default flashcardService;
