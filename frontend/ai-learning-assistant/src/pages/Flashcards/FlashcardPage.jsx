import React, { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import toast from "react-hot-toast";
import { ArrowLeft, ChevronLeft, ChevronRight, Star, RotateCcw } from "lucide-react";
import flashcardService from "../../services/flashcardService";
import aiService from "../../services/aiService";
import Spinner from "../../components/common/Spinner";

const difficultyStyles = {
    easy: "bg-emerald-50 text-emerald-700",
    medium: "bg-amber-50 text-amber-700",
    hard: "bg-red-50 text-red-700",
};

const FlashcardPage = () => {
    const { id: documentId } = useParams();

    const [flashcardSet, setFlashcardSet] = useState(null);
    const [loading, setLoading] = useState(true);
    const [notFound, setNotFound] = useState(false);
    const [generating, setGenerating] = useState(false);
    const [currentIndex, setCurrentIndex] = useState(0);
    const [isFlipped, setIsFlipped] = useState(false);

    const fetchFlashcards = async () => {
        try {
            const response = await flashcardService.getFlashcardsForDocument(documentId);
            setFlashcardSet(response.data);
            setNotFound(false);
        } catch (error) {
            // 404 just means no set has been generated yet
            setNotFound(true);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchFlashcards();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [documentId]);

    const cards = flashcardSet?.cards || [];
    const currentCard = cards[currentIndex];

    const handleGenerate = async () => {
        try {
            setGenerating(true);
            const response = await aiService.generateFlashcards(documentId, { count: 10 });
            setFlashcardSet(response.data);
            setNotFound(false);
            toast.success("Flashcards generated!");
        } catch (error) {
            toast.error(error.message || error.error || "Failed to generate flashcards");
        } finally {
            setGenerating(false);
        }
    };

    // Mark the card as reviewed the first time it's flipped to the answer
    const handleFlip = async () => {
        const goingToAnswer = !isFlipped;
        setIsFlipped(goingToAnswer);

        if (goingToAnswer && currentCard) {
            try {
                const response = await flashcardService.reviewFlashcard(currentCard._id, currentIndex);
                setFlashcardSet(response.data);
            } catch (error) {
                console.error("Failed to record review", error);
            }
        }
    };

    const goTo = (index) => {
        setIsFlipped(false);
        setCurrentIndex(index);
    };

    const handleToggleStar = async (e) => {
        e.stopPropagation();
        try {
            const response = await flashcardService.toggleStar(currentCard._id);
            setFlashcardSet(response.data);
            toast.success(response.message);
        } catch (error) {
            toast.error(error.message || error.error || "Failed to update star");
        }
    };

    if (loading) return <Spinner label="Loading flashcards..." />;

    const backLink = (
        <Link
            to={`/documents/${documentId}`}
            className="inline-flex items-center gap-2 text-sm text-gray-500 hover:text-indigo-600 mb-4"
        >
            <ArrowLeft size={16} /> Back to document
        </Link>
    );

    if (notFound || cards.length === 0) {
        return (
            <div className="max-w-xl mx-auto">
                {backLink}
                <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-10 text-center">
                    <h2 className="text-lg font-semibold text-gray-800">No flashcards yet</h2>
                    <p className="text-sm text-gray-500 mt-1">
                        Generate a set of AI flashcards for this document.
                    </p>
                    <button
                        onClick={handleGenerate}
                        disabled={generating}
                        className="mt-5 px-6 py-3 rounded-xl bg-indigo-600 hover:bg-indigo-700 disabled:bg-indigo-300 text-white font-semibold"
                    >
                        {generating ? "Generating..." : "Generate Flashcards"}
                    </button>
                </div>
            </div>
        );
    }

    const progress = ((currentIndex + 1) / cards.length) * 100;

    return (
        <div className="max-w-2xl mx-auto">
            {backLink}

            <div className="flex items-center justify-between mb-2">
                <h1 className="text-xl font-bold text-gray-900 truncate">
                    {flashcardSet.documentId?.title || "Flashcards"}
                </h1>
                <span className="text-sm text-gray-500">
                    {currentIndex + 1} / {cards.length}
                </span>
            </div>

            <div className="h-2 bg-gray-100 rounded-full overflow-hidden mb-6">
                <div
                    className="h-full bg-indigo-600 transition-all"
                    style={{ width: `${progress}%` }}
                />
            </div>

            {/* Flip card */}
            <div
                onClick={handleFlip}
                className="relative cursor-pointer select-none"
                style={{ perspective: "1200px" }}
            >
                <div
                    className="relative h-80 transition-transform duration-500"
                    style={{
                        transformStyle: "preserve-3d",
                        transform: isFlipped ? "rotateY(180deg)" : "rotateY(0deg)",
                    }}
                >
                    {/* Front */}
                    <div
                        className="absolute inset-0 bg-white rounded-3xl border border-gray-100 shadow-xl p-8 flex flex-col items-center justify-center text-center"
                        style={{ backfaceVisibility: "hidden" }}
                    >
                        <span className="absolute top-5 left-6 text-xs font-semibold uppercase tracking-wide text-indigo-500">
                            Question
                        </span>
                        <span
                            className={`absolute top-5 right-16 text-xs px-2 py-1 rounded-full capitalize ${difficultyStyles[currentCard.difficulty] || ""}`}
                        >
                            {currentCard.difficulty}
                        </span>
                        <button
                            onClick={handleToggleStar}
                            className="absolute top-4 right-5 p-1 text-gray-300 hover:text-amber-400"
                        >
                            <Star
                                size={20}
                                className={currentCard.isStarred ? "fill-amber-400 text-amber-400" : ""}
                            />
                        </button>
                        <p className="text-xl font-medium text-gray-800 leading-relaxed">
                            {currentCard.question}
                        </p>
                        <p className="absolute bottom-5 text-xs text-gray-400">Click to reveal answer</p>
                    </div>

                    {/* Back */}
                    <div
                        className="absolute inset-0 bg-indigo-600 text-white rounded-3xl shadow-xl p-8 flex flex-col items-center justify-center text-center"
                        style={{
                            backfaceVisibility: "hidden",
                            transform: "rotateY(180deg)",
                        }}
                    >
                        <span className="absolute top-5 left-6 text-xs font-semibold uppercase tracking-wide text-indigo-200">
                            Answer
                        </span>
                        <p className="text-lg leading-relaxed">{currentCard.answer}</p>
                        <p className="absolute bottom-5 text-xs text-indigo-200">Click to flip back</p>
                    </div>
                </div>
            </div>

            {/* Controls */}
            <div className="flex items-center justify-between mt-8">
                <button
                    onClick={() => goTo(currentIndex - 1)}
                    disabled={currentIndex === 0}
                    className="flex items-center gap-1 px-5 py-3 rounded-xl border border-gray-200 bg-white text-gray-700 font-medium hover:bg-gray-50 disabled:opacity-40 disabled:cursor-not-allowed"
                >
                    <ChevronLeft size={18} /> Prev
                </button>

                <button
                    onClick={() => goTo(0)}
                    className="p-3 rounded-xl text-gray-500 hover:text-indigo-600 hover:bg-indigo-50"
                    title="Restart"
                >
                    <RotateCcw size={18} />
                </button>

                <button
                    onClick={() => goTo(currentIndex + 1)}
                    disabled={currentIndex === cards.length - 1}
                    className="flex items-center gap-1 px-5 py-3 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-medium disabled:opacity-40 disabled:cursor-not-allowed"
                >
                    Next <ChevronRight size={18} />
                </button>
            </div>
        </div>
    );
};

export default FlashcardPage;
