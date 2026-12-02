import React, { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import toast from "react-hot-toast";
import { ArrowLeft, ChevronLeft, ChevronRight, CheckCircle2 } from "lucide-react";
import quizService from "../../services/quizService";
import Spinner from "../../components/common/Spinner";

const OPTION_LETTERS = ["A", "B", "C", "D"];

const QuizTakePage = () => {
    const { quizId } = useParams();
    const navigate = useNavigate();

    const [quiz, setQuiz] = useState(null);
    const [loading, setLoading] = useState(true);
    const [currentIndex, setCurrentIndex] = useState(0);
    // answers[questionIndex] = selected option text
    const [answers, setAnswers] = useState({});
    const [submitting, setSubmitting] = useState(false);

    useEffect(() => {
        const fetchQuiz = async () => {
            try {
                const response = await quizService.getQuizById(quizId);

                // Already taken -> go straight to the results
                if (response.data.completedAt) {
                    navigate(`/quizzes/${quizId}/results`, { replace: true });
                    return;
                }

                setQuiz(response.data);
            } catch (error) {
                toast.error(error.message || error.error || "Failed to load quiz");
            } finally {
                setLoading(false);
            }
        };

        fetchQuiz();
    }, [quizId, navigate]);

    if (loading) return <Spinner label="Loading quiz..." />;

    if (!quiz) {
        return (
            <div className="text-center py-20">
                <p className="text-gray-500">Quiz not found.</p>
                <Link to="/documents" className="text-indigo-600 font-medium">
                    Back to documents
                </Link>
            </div>
        );
    }

    const questions = quiz.questions;
    const question = questions[currentIndex];
    const answeredCount = Object.keys(answers).length;
    const isLast = currentIndex === questions.length - 1;

    const handleSelect = (option) => {
        setAnswers((prev) => ({ ...prev, [currentIndex]: option }));
    };

    const handleSubmit = async () => {
        if (answeredCount < questions.length) {
            const ok = window.confirm(
                `You've answered ${answeredCount} of ${questions.length} questions. Submit anyway?`
            );
            if (!ok) return;
        }

        const payload = Object.entries(answers).map(([questionIndex, selectedAnswer]) => ({
            questionIndex: Number(questionIndex),
            selectedAnswer,
        }));

        try {
            setSubmitting(true);
            await quizService.submitQuiz(quizId, payload);
            toast.success("Quiz submitted!");
            navigate(`/quizzes/${quizId}/results`);
        } catch (error) {
            toast.error(error.message || error.error || "Failed to submit quiz");
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <div className="max-w-2xl mx-auto">
            <Link
                to={`/documents/${quiz.documentId}`}
                className="inline-flex items-center gap-2 text-sm text-gray-500 hover:text-indigo-600 mb-4"
            >
                <ArrowLeft size={16} /> Back to document
            </Link>

            <h1 className="text-xl font-bold text-gray-900">{quiz.title}</h1>

            <div className="flex items-center justify-between text-sm text-gray-500 mt-2 mb-2">
                <span>
                    Question {currentIndex + 1} of {questions.length}
                </span>
                <span>{answeredCount} answered</span>
            </div>
            <div className="h-2 bg-gray-100 rounded-full overflow-hidden mb-6">
                <div
                    className="h-full bg-indigo-600 transition-all"
                    style={{ width: `${((currentIndex + 1) / questions.length) * 100}%` }}
                />
            </div>

            <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
                <p className="text-lg font-medium text-gray-900 mb-6">{question.question}</p>

                <div className="space-y-3">
                    {question.options.map((option, index) => {
                        const selected = answers[currentIndex] === option;
                        return (
                            <button
                                key={index}
                                onClick={() => handleSelect(option)}
                                className={`w-full flex items-center gap-4 text-left px-4 py-3.5 rounded-xl border-2 transition ${selected
                                    ? "border-indigo-600 bg-indigo-50"
                                    : "border-gray-100 hover:border-indigo-200 hover:bg-gray-50"
                                    }`}
                            >
                                <span
                                    className={`w-8 h-8 shrink-0 rounded-lg flex items-center justify-center text-sm font-bold ${selected ? "bg-indigo-600 text-white" : "bg-gray-100 text-gray-600"
                                        }`}
                                >
                                    {OPTION_LETTERS[index]}
                                </span>
                                <span className="text-gray-800">{option}</span>
                            </button>
                        );
                    })}
                </div>
            </div>

            {/* Question dots */}
            <div className="flex flex-wrap gap-2 justify-center mt-6">
                {questions.map((_, index) => (
                    <button
                        key={index}
                        onClick={() => setCurrentIndex(index)}
                        className={`w-9 h-9 rounded-lg text-sm font-medium transition ${index === currentIndex
                            ? "bg-indigo-600 text-white"
                            : answers[index] !== undefined
                                ? "bg-indigo-100 text-indigo-700"
                                : "bg-gray-100 text-gray-500"
                            }`}
                    >
                        {index + 1}
                    </button>
                ))}
            </div>

            <div className="flex items-center justify-between mt-8">
                <button
                    onClick={() => setCurrentIndex((i) => i - 1)}
                    disabled={currentIndex === 0}
                    className="flex items-center gap-1 px-5 py-3 rounded-xl border border-gray-200 bg-white text-gray-700 font-medium hover:bg-gray-50 disabled:opacity-40 disabled:cursor-not-allowed"
                >
                    <ChevronLeft size={18} /> Previous
                </button>

                {isLast ? (
                    <button
                        onClick={handleSubmit}
                        disabled={submitting}
                        className="flex items-center gap-2 px-6 py-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 disabled:bg-emerald-400 text-white font-semibold"
                    >
                        <CheckCircle2 size={18} />
                        {submitting ? "Submitting..." : "Submit Quiz"}
                    </button>
                ) : (
                    <button
                        onClick={() => setCurrentIndex((i) => i + 1)}
                        className="flex items-center gap-1 px-5 py-3 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-medium"
                    >
                        Next <ChevronRight size={18} />
                    </button>
                )}
            </div>
        </div>
    );
};

export default QuizTakePage;
