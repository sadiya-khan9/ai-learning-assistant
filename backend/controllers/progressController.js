import Document from '../models/Document.js'; import Flashcard from '../models/Flashcard.js';
import Quiz from '../models/Quiz.js';

// Counts consecutive days of activity ending today (or yesterday, so the streak
// isn't lost before the user studies today). Days are compared in UTC.
const calculateStudyStreak = (dates) => {
    const dayKey = (d) => new Date(d).toISOString().slice(0, 10);
    const activeDays = new Set(dates.filter(Boolean).map(dayKey));
    if (activeDays.size === 0) return 0;

    const cursor = new Date();
    if (!activeDays.has(dayKey(cursor))) {
        cursor.setUTCDate(cursor.getUTCDate() - 1);
    }

    let streak = 0;
    while (activeDays.has(dayKey(cursor))) {
        streak++;
        cursor.setUTCDate(cursor.getUTCDate() - 1);
    }
    return streak;
};

// @desc Get user learning statistics
// @route GET /api/progress/dashboard
// @access Private
export const getDashboard = async (req, res, next) => {
    try {
        const userId = req.user._id;

        // Get counts
        const totalDocuments = await Document.countDocuments({ userId });
        const totalFlashcardSets = await Flashcard.countDocuments({ userId });
        const totalQuizzes = await Quiz.countDocuments({ userId });
        const completedQuizzes = await Quiz.countDocuments({ userId, completedAt: { $ne: null } });


        //  Get flashcard statistics
        const flashcardSets = await Flashcard.find({ userId });
        let totalFlashcards = 0;
        let reviewedFlashcards = 0;
        let starredFlashcards = 0;

        flashcardSets.forEach(set => {
            totalFlashcards += set.cards.length;
            reviewedFlashcards += set.cards.filter(c => c.reviewCount > 0).length;
            starredFlashcards += set.cards.filter(c => c.isStarred).length;
        });

        // Get quiz statistics
        const quizzes = await Quiz.find({ userId, completedAt: { $ne: null } });
        const averageScore = quizzes.length > 0
            ? Math.round(quizzes.reduce((sum, q) => sum + q.score, 0) / quizzes.length)
            : 0;

        // Recent activity
        const recentDocuments = await Document.find({ userId })
            .sort({ lastAccessed: -1 })
            .limit(5)
            .select('title fileName lastAccessed status');
        const recentQuizzes = await Quiz.find({ userId })
            .sort({ createdAt: -1 })
            .limit(5)
            .populate('documentId', 'title')
            .select('title score totalQuestions completedAt');
        // Study streak: consecutive days (ending today or yesterday) with any activity
        const studyStreak = calculateStudyStreak(
            [
                ...(await Document.find({ userId, lastAccessed: { $ne: null } }).select('lastAccessed')).map(d => d.lastAccessed),
                ...quizzes.map(q => q.completedAt),
                ...flashcardSets.flatMap(set => set.cards.map(c => c.lastReviewed)),
            ]
        );

        res.status(200).json({
            success: true,
            data: {
                overview: {
                    totalDocuments, totalFlashcardSets, totalFlashcards, reviewedFlashcards, starredFlashcards, totalQuizzes, completedQuizzes, averageScore, studyStreak
                },

                recentActivity: {
                    documents: recentDocuments, quizzes: recentQuizzes
                }
            }
        });
    } catch (error) {
        next(error);
    }
};