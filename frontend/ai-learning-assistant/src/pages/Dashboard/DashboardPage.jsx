import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import moment from "moment";
import toast from "react-hot-toast";
import {
    FileText,
    BookOpen,
    BrainCircuit,
    Trophy,
    Star,
    Flame,
    Clock,
} from "lucide-react";
import progressService from "../../services/progressService";
import Spinner from "../../components/common/Spinner";
import EmptyState from "../../components/common/EmptyState";

const StatCard = ({ icon: Icon, label, value, color }) => (
    <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5 flex items-center gap-4">
        <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${color}`}>
            <Icon size={22} />
        </div>
        <div>
            <p className="text-sm text-gray-500">{label}</p>
            <p className="text-2xl font-bold text-gray-900">{value}</p>
        </div>
    </div>
);

const DashboardPage = () => {
    const [data, setData] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchDashboard = async () => {
            try {
                const response = await progressService.getDashboardData();
                setData(response.data);
            } catch (error) {
                toast.error(error.message || error.error || "Failed to load dashboard");
            } finally {
                setLoading(false);
            }
        };

        fetchDashboard();
    }, []);

    if (loading) return <Spinner label="Loading your dashboard..." />;

    if (!data) {
        return (
            <EmptyState
                icon={BrainCircuit}
                title="No dashboard data"
                description="We couldn't load your learning stats. Try refreshing the page."
            />
        );
    }

    const { overview, recentActivity } = data;

    const stats = [
        { icon: FileText, label: "Documents", value: overview.totalDocuments, color: "bg-indigo-50 text-indigo-600" },
        { icon: BookOpen, label: "Flashcard Sets", value: overview.totalFlashcardSets, color: "bg-purple-50 text-purple-600" },
        { icon: BrainCircuit, label: "Quizzes", value: overview.totalQuizzes, color: "bg-sky-50 text-sky-600" },
        { icon: Trophy, label: "Average Score", value: `${overview.averageScore}%`, color: "bg-emerald-50 text-emerald-600" },
        { icon: Star, label: "Starred Cards", value: overview.starredFlashcards, color: "bg-amber-50 text-amber-600" },
        { icon: Flame, label: "Study Streak", value: `${overview.studyStreak} days`, color: "bg-orange-50 text-orange-600" },
    ];

    return (
        <div className="max-w-6xl mx-auto space-y-8">
            <div>
                <h1 className="text-2xl font-bold text-gray-900">Dashboard</h1>
                <p className="text-gray-500 text-sm mt-1">
                    Track your learning progress at a glance.
                </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {stats.map((s) => (
                    <StatCard key={s.label} {...s} />
                ))}
            </div>

            <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5">
                <div className="flex justify-between text-sm mb-2">
                    <span className="font-medium text-gray-700">Flashcards reviewed</span>
                    <span className="text-gray-500">
                        {overview.reviewedFlashcards} / {overview.totalFlashcards}
                    </span>
                </div>
                <div className="h-2.5 bg-gray-100 rounded-full overflow-hidden">
                    <div
                        className="h-full bg-indigo-600 rounded-full transition-all"
                        style={{
                            width: `${overview.totalFlashcards
                                ? (overview.reviewedFlashcards / overview.totalFlashcards) * 100
                                : 0}%`,
                        }}
                    />
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Recent documents */}
                <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5">
                    <h2 className="font-semibold text-gray-800 mb-4 flex items-center gap-2">
                        <Clock size={18} className="text-indigo-600" /> Recent Documents
                    </h2>

                    {recentActivity.documents.length === 0 ? (
                        <p className="text-sm text-gray-500">
                            No documents yet.{" "}
                            <Link to="/documents" className="text-indigo-600 font-medium">
                                Upload one
                            </Link>
                        </p>
                    ) : (
                        <ul className="divide-y divide-gray-100">
                            {recentActivity.documents.map((doc) => (
                                <li key={doc._id}>
                                    <Link
                                        to={`/documents/${doc._id}`}
                                        className="flex items-center justify-between py-3 hover:text-indigo-600"
                                    >
                                        <div className="min-w-0">
                                            <p className="font-medium text-gray-800 truncate">{doc.title}</p>
                                            <p className="text-xs text-gray-400">
                                                {doc.lastAccessed
                                                    ? `Opened ${moment(doc.lastAccessed).fromNow()}`
                                                    : "Not opened yet"}
                                            </p>
                                        </div>
                                        <span className="text-xs px-2 py-1 rounded-full bg-gray-100 text-gray-600 capitalize">
                                            {doc.status}
                                        </span>
                                    </Link>
                                </li>
                            ))}
                        </ul>
                    )}
                </div>

                {/* Recent quizzes */}
                <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5">
                    <h2 className="font-semibold text-gray-800 mb-4 flex items-center gap-2">
                        <BrainCircuit size={18} className="text-indigo-600" /> Recent Quizzes
                    </h2>

                    {recentActivity.quizzes.length === 0 ? (
                        <p className="text-sm text-gray-500">
                            No quizzes yet. Open a document to generate one.
                        </p>
                    ) : (
                        <ul className="divide-y divide-gray-100">
                            {recentActivity.quizzes.map((quiz) => (
                                <li key={quiz._id}>
                                    <Link
                                        to={
                                            quiz.completedAt
                                                ? `/quizzes/${quiz._id}/results`
                                                : `/quizzes/${quiz._id}`
                                        }
                                        className="flex items-center justify-between py-3 hover:text-indigo-600"
                                    >
                                        <div className="min-w-0">
                                            <p className="font-medium text-gray-800 truncate">{quiz.title}</p>
                                            <p className="text-xs text-gray-400 truncate">
                                                {quiz.documentId?.title}
                                            </p>
                                        </div>
                                        <span
                                            className={`text-xs px-2 py-1 rounded-full ${quiz.completedAt
                                                ? "bg-emerald-50 text-emerald-700"
                                                : "bg-amber-50 text-amber-700"
                                                }`}
                                        >
                                            {quiz.completedAt ? `${quiz.score}%` : "Not taken"}
                                        </span>
                                    </Link>
                                </li>
                            ))}
                        </ul>
                    )}
                </div>
            </div>
        </div>
    );
};

export default DashboardPage;
