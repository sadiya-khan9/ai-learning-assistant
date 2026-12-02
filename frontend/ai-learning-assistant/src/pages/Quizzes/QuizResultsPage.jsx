import React, { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import toast from "react-hot-toast";
import { ArrowLeft, CheckCircle2, XCircle, Trophy } from "lucide-react";
import quizService from "../../services/quizService";
import Spinner from "../../components/common/Spinner";

const OPTION_LETTERS = ["A", "B", "C", "D"];

const QuizResultsPage = () => {
    const { quizId } = useParams();
    const [data, setData] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchResults = async () => {
            try {
                const response = await quizService.getQuizResults(quizId);
                setData(response.data);
            } catch (error) {
                toast.error(error.message || error.error || "Failed to load results");
            } finally {
                setLoading(false);
            }
        };

        fetchResults();
    }, [quizId]);

    if (loading) return <Spinner label="Loading results..." />;

    if (!data) {
        return (
            <div className="text-center py-20">
                <p className="text-gray-500">Results not available.</p>
                <Link to="/documents" className="text-indigo-600 font-medium">
                    Back to documents
                </Link>
            </div>
        );
    }

    const { quiz, results } = data;
    const correctCount = results.filter((r) => r.isCorrect).length;
    const score = quiz.score;

    const scoreColor =
        score >= 80 ? "text-emerald-600" : score >= 50 ? "text-amber-600" : "text-red-600";
    const message =
        score >= 80 ? "Excellent work!" : score >= 50 ? "Good effort, keep practicing!" : "Review the material and try again.";

    return (
        <div className="max-w-3xl mx-auto">
            <Link
                to={`/documents/${quiz.document?._id}`}
                className="inline-flex items-center gap-2 text-sm text-gray-500 hover:text-indigo-600 mb-4"
            >
                <ArrowLeft size={16} /> Back to document
            </Link>

            {/* Score card */}
            <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-8 text-center mb-8">
                <div className="w-16 h-16 rounded-2xl bg-indigo-50 text-indigo-600 flex items-center justify-center mx-auto mb-4">
                    <Trophy size={32} />
                </div>
                <h1 className="text-xl font-bold text-gray-900">{quiz.title}</h1>
                <p className={`text-5xl font-extrabold mt-4 ${scoreColor}`}>{score}%</p>
                <p className="text-gray-500 mt-2">
                    {correctCount} of {quiz.totalQuestions} correct · {message}
                </p>
            </div>

            {/* Question breakdown */}
            <div className="space-y-5">
                {results.map((result) => (
                    <div
                        key={result.questionIndex}
                        className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6"
                    >
                        <div className="flex items-start gap-3 mb-4">
                            {result.isCorrect ? (
                                <CheckCircle2 className="text-emerald-500 shrink-0 mt-0.5" size={22} />
                            ) : (
                                <XCircle className="text-red-500 shrink-0 mt-0.5" size={22} />
                            )}
                            <p className="font-medium text-gray-900">
                                {result.questionIndex + 1}. {result.question}
                            </p>
                        </div>

                        <div className="space-y-2">
                            {result.options.map((option, index) => {
                                const isCorrect = option === result.correctAnswer;
                                const isSelected = option === result.selectedAnswer;

                                let style = "border-gray-100 text-gray-700";
                                if (isCorrect) style = "border-emerald-400 bg-emerald-50 text-emerald-800";
                                else if (isSelected) style = "border-red-400 bg-red-50 text-red-800";

                                return (
                                    <div
                                        key={index}
                                        className={`flex items-center gap-3 px-4 py-3 rounded-xl border-2 text-sm ${style}`}
                                    >
                                        <span className="font-bold">{OPTION_LETTERS[index]}.</span>
                                        <span className="flex-1">{option}</span>
                                        {isCorrect && <span className="text-xs font-semibold">Correct</span>}
                                        {isSelected && !isCorrect && (
                                            <span className="text-xs font-semibold">Your answer</span>
                                        )}
                                    </div>
                                );
                            })}
                        </div>

                        {result.selectedAnswer === null && (
                            <p className="text-xs text-gray-400 mt-3">You skipped this question.</p>
                        )}

                        {result.explanation && (
                            <div className="mt-4 text-sm text-gray-600 bg-gray-50 rounded-xl px-4 py-3">
                                <span className="font-semibold text-gray-800">Explanation: </span>
                                {result.explanation}
                            </div>
                        )}
                    </div>
                ))}
            </div>
        </div>
    );
};

export default QuizResultsPage;
