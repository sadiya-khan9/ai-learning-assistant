import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import moment from "moment";
import toast from "react-hot-toast";
import { BookOpen, Star, Trash2 } from "lucide-react";
import flashcardService from "../../services/flashcardService";
import Spinner from "../../components/common/Spinner";
import EmptyState from "../../components/common/EmptyState";

const FlashcardListPage = () => {
    const [sets, setSets] = useState([]);
    const [loading, setLoading] = useState(true);

    const fetchSets = async () => {
        try {
            const response = await flashcardService.getAllFlashcardSets();
            setSets(response.data || []);
        } catch (error) {
            toast.error(error.message || error.error || "Failed to load flashcards");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchSets();
    }, []);

    const handleDelete = async (e, setId) => {
        e.preventDefault();
        e.stopPropagation();

        if (!window.confirm("Delete this flashcard set?")) return;

        try {
            await flashcardService.deleteFlashcardSet(setId);
            toast.success("Flashcard set deleted");
            setSets((prev) => prev.filter((s) => s._id !== setId));
        } catch (error) {
            toast.error(error.message || error.error || "Failed to delete flashcard set");
        }
    };

    if (loading) return <Spinner label="Loading flashcards..." />;

    return (
        <div className="max-w-6xl mx-auto">
            <div className="mb-8">
                <h1 className="text-2xl font-bold text-gray-900">Flashcards</h1>
                <p className="text-gray-500 text-sm mt-1">
                    All your AI-generated study sets in one place.
                </p>
            </div>

            {sets.length === 0 ? (
                <EmptyState
                    icon={BookOpen}
                    title="No flashcard sets yet"
                    description="Open a document and generate flashcards from the Flashcards tab."
                    action={
                        <Link
                            to="/documents"
                            className="inline-block bg-indigo-600 hover:bg-indigo-700 text-white font-semibold px-5 py-2.5 rounded-xl"
                        >
                            Go to Documents
                        </Link>
                    }
                />
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
                    {sets.map((set) => {
                        const total = set.cards?.length || 0;
                        const starred = set.cards?.filter((c) => c.isStarred).length || 0;
                        const reviewed = set.cards?.filter((c) => c.reviewCount > 0).length || 0;
                        const docId = set.documentId?._id || set.documentId;

                        return (
                            <Link
                                key={set._id}
                                to={`/documents/${docId}/flashcards`}
                                className="group relative bg-white rounded-2xl border border-gray-100 shadow-sm hover:shadow-lg transition p-5 block"
                            >
                                <button
                                    onClick={(e) => handleDelete(e, set._id)}
                                    className="absolute top-4 right-4 p-2 rounded-lg text-gray-400 hover:text-red-600 hover:bg-red-50 opacity-0 group-hover:opacity-100 transition"
                                >
                                    <Trash2 size={17} />
                                </button>

                                <div className="w-12 h-12 rounded-xl bg-purple-50 text-purple-600 flex items-center justify-center mb-4">
                                    <BookOpen size={24} />
                                </div>

                                <h3 className="font-semibold text-gray-900 truncate pr-8">
                                    {set.documentId?.title || "Untitled document"}
                                </h3>
                                <p className="text-xs text-gray-400 mt-0.5">
                                    Created {moment(set.createdAt).fromNow()}
                                </p>

                                <div className="flex items-center gap-3 mt-4 text-xs text-gray-600">
                                    <span className="px-2 py-1 rounded-full bg-gray-100">
                                        {total} cards
                                    </span>
                                    <span className="px-2 py-1 rounded-full bg-emerald-50 text-emerald-700">
                                        {reviewed} reviewed
                                    </span>
                                    <span className="flex items-center gap-1 px-2 py-1 rounded-full bg-amber-50 text-amber-700">
                                        <Star size={12} /> {starred}
                                    </span>
                                </div>
                            </Link>
                        );
                    })}
                </div>
            )}
        </div>
    );
};

export default FlashcardListPage;
