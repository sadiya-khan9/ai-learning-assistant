import React, { useEffect, useRef, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import moment from "moment";
import toast from "react-hot-toast";
import {
    ArrowLeft,
    FileText,
    MessageSquare,
    Sparkles,
    BookOpen,
    BrainCircuit,
    Send,
    Lightbulb,
    Trash2,
} from "lucide-react";
import documentService from "../../services/documentService";
import aiService from "../../services/aiService";
import quizService from "../../services/quizService";
import Spinner from "../../components/common/Spinner";

const TABS = [
    { id: "content", label: "Document", icon: FileText },
    { id: "chat", label: "Chat", icon: MessageSquare },
    { id: "ai", label: "AI Tools", icon: Sparkles },
    { id: "flashcards", label: "Flashcards", icon: BookOpen },
    { id: "quizzes", label: "Quizzes", icon: BrainCircuit },
];

const errorMessage = (error, fallback) =>
    error?.message || error?.error || fallback;

const Markdown = ({ children }) => (
    <div className="prose-sm max-w-none text-gray-700 leading-relaxed [&_h1]:text-xl [&_h1]:font-bold [&_h2]:text-lg [&_h2]:font-semibold [&_h3]:font-semibold [&_h1]:mt-4 [&_h2]:mt-4 [&_ul]:list-disc [&_ul]:pl-5 [&_ol]:list-decimal [&_ol]:pl-5 [&_p]:my-2 [&_code]:bg-gray-100 [&_code]:px-1 [&_code]:rounded [&_pre]:bg-gray-900 [&_pre]:text-gray-100 [&_pre]:p-3 [&_pre]:rounded-lg [&_pre]:overflow-x-auto [&_table]:border [&_th]:border [&_td]:border [&_th]:px-2 [&_td]:px-2">
        <ReactMarkdown remarkPlugins={[remarkGfm]}>{children}</ReactMarkdown>
    </div>
);

/* ---------------------------- Chat tab ---------------------------- */
const ChatTab = ({ documentId }) => {
    const [messages, setMessages] = useState([]);
    const [input, setInput] = useState("");
    const [loadingHistory, setLoadingHistory] = useState(true);
    const [sending, setSending] = useState(false);
    const bottomRef = useRef(null);

    useEffect(() => {
        const fetchHistory = async () => {
            try {
                const response = await aiService.getChatHistory(documentId);
                setMessages(response.data || []);
            } catch (error) {
                toast.error(errorMessage(error, "Failed to load chat history"));
            } finally {
                setLoadingHistory(false);
            }
        };

        fetchHistory();
    }, [documentId]);

    useEffect(() => {
        bottomRef.current?.scrollIntoView({ behavior: "smooth" });
    }, [messages, sending]);

    const handleSend = async (e) => {
        e.preventDefault();
        const question = input.trim();
        if (!question || sending) return;

        setMessages((prev) => [
            ...prev,
            { role: "user", content: question, timestamp: new Date().toISOString() },
        ]);
        setInput("");

        try {
            setSending(true);
            const response = await aiService.chat(documentId, question);
            setMessages((prev) => [
                ...prev,
                {
                    role: "assistant",
                    content: response.data.answer,
                    timestamp: new Date().toISOString(),
                },
            ]);
        } catch (error) {
            toast.error(errorMessage(error, "Failed to get a response"));
        } finally {
            setSending(false);
        }
    };

    if (loadingHistory) return <Spinner label="Loading chat..." />;

    return (
        <div className="flex flex-col h-[65vh] bg-white rounded-2xl border border-gray-100 shadow-sm">
            <div className="flex-1 overflow-y-auto p-5 space-y-4">
                {messages.length === 0 && !sending && (
                    <div className="h-full flex flex-col items-center justify-center text-center text-gray-400">
                        <MessageSquare size={36} className="mb-3" />
                        <p className="text-sm">Ask anything about this document.</p>
                    </div>
                )}

                {messages.map((msg, index) => (
                    <div
                        key={index}
                        className={`flex ${msg.role === "user" ? "justify-end" : "justify-start"}`}
                    >
                        <div
                            className={`max-w-[80%] rounded-2xl px-4 py-3 text-sm ${msg.role === "user"
                                ? "bg-indigo-600 text-white rounded-br-sm"
                                : "bg-gray-100 text-gray-800 rounded-bl-sm"
                                }`}
                        >
                            {msg.role === "user" ? (
                                msg.content
                            ) : (
                                <Markdown>{msg.content}</Markdown>
                            )}
                            <p
                                className={`text-[10px] mt-1 ${msg.role === "user" ? "text-indigo-200" : "text-gray-400"}`}
                            >
                                {moment(msg.timestamp).format("h:mm A")}
                            </p>
                        </div>
                    </div>
                ))}

                {sending && (
                    <div className="flex justify-start">
                        <div className="bg-gray-100 rounded-2xl rounded-bl-sm px-4 py-3 text-sm text-gray-500">
                            Thinking...
                        </div>
                    </div>
                )}
                <div ref={bottomRef} />
            </div>

            <form onSubmit={handleSend} className="flex gap-3 p-4 border-t border-gray-100">
                <input
                    type="text"
                    value={input}
                    onChange={(e) => setInput(e.target.value)}
                    placeholder="Ask a question about this document..."
                    className="flex-1 px-4 py-3 border border-gray-200 rounded-xl outline-none focus:ring-2 focus:ring-indigo-500"
                />
                <button
                    type="submit"
                    disabled={sending || !input.trim()}
                    className="px-5 rounded-xl bg-indigo-600 hover:bg-indigo-700 disabled:bg-indigo-300 text-white transition"
                >
                    <Send size={18} />
                </button>
            </form>
        </div>
    );
};

/* ---------------------------- AI tools tab ---------------------------- */
const AIToolsTab = ({ documentId }) => {
    const [summary, setSummary] = useState("");
    const [summaryLoading, setSummaryLoading] = useState(false);

    const [concept, setConcept] = useState("");
    const [explanation, setExplanation] = useState(null);
    const [explainLoading, setExplainLoading] = useState(false);

    const handleSummary = async () => {
        try {
            setSummaryLoading(true);
            const response = await aiService.generateSummary(documentId);
            setSummary(response.data.summary);
        } catch (error) {
            toast.error(errorMessage(error, "Failed to generate summary"));
        } finally {
            setSummaryLoading(false);
        }
    };

    const handleExplain = async (e) => {
        e.preventDefault();
        if (!concept.trim()) {
            toast.error("Enter a concept to explain");
            return;
        }

        try {
            setExplainLoading(true);
            // aiService.explainConcept already unwraps response.data.data
            const data = await aiService.explainConcept(documentId, concept.trim());
            setExplanation(data);
        } catch (error) {
            toast.error(errorMessage(error, "Failed to explain concept"));
        } finally {
            setExplainLoading(false);
        }
    };

    return (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Summary */}
            <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
                <div className="flex items-center justify-between mb-4">
                    <h3 className="font-semibold text-gray-800 flex items-center gap-2">
                        <Sparkles size={18} className="text-indigo-600" /> Summary
                    </h3>
                    <button
                        onClick={handleSummary}
                        disabled={summaryLoading}
                        className="text-sm px-4 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-700 disabled:bg-indigo-300 text-white font-medium"
                    >
                        {summaryLoading ? "Generating..." : summary ? "Regenerate" : "Generate"}
                    </button>
                </div>

                {summary ? (
                    <Markdown>{summary}</Markdown>
                ) : (
                    <p className="text-sm text-gray-400">
                        Generate a concise AI summary of this document.
                    </p>
                )}
            </div>

            {/* Explain concept */}
            <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
                <h3 className="font-semibold text-gray-800 flex items-center gap-2 mb-4">
                    <Lightbulb size={18} className="text-amber-500" /> Explain a Concept
                </h3>

                <form onSubmit={handleExplain} className="flex gap-3 mb-4">
                    <input
                        type="text"
                        value={concept}
                        onChange={(e) => setConcept(e.target.value)}
                        placeholder="e.g. Deadlock, Normalization..."
                        className="flex-1 px-4 py-2.5 border border-gray-200 rounded-xl outline-none focus:ring-2 focus:ring-indigo-500"
                    />
                    <button
                        type="submit"
                        disabled={explainLoading}
                        className="px-4 rounded-xl bg-indigo-600 hover:bg-indigo-700 disabled:bg-indigo-300 text-white text-sm font-medium"
                    >
                        {explainLoading ? "..." : "Explain"}
                    </button>
                </form>

                {explanation ? (
                    <div>
                        <p className="text-sm font-semibold text-gray-800 mb-2 capitalize">
                            {explanation.concept}
                        </p>
                        <Markdown>{explanation.explanation}</Markdown>
                    </div>
                ) : (
                    <p className="text-sm text-gray-400">
                        Type a topic from the document and get a simple explanation.
                    </p>
                )}
            </div>
        </div>
    );
};

/* ---------------------------- Flashcards tab ---------------------------- */
const FlashcardsTab = ({ documentId, flashcardCount, isReady }) => {
    const navigate = useNavigate();
    const [count, setCount] = useState(10);
    const [generating, setGenerating] = useState(false);

    const handleGenerate = async () => {
        try {
            setGenerating(true);
            await aiService.generateFlashcards(documentId, { count });
            toast.success("Flashcards generated!");
            navigate(`/documents/${documentId}/flashcards`);
        } catch (error) {
            toast.error(errorMessage(error, "Failed to generate flashcards"));
        } finally {
            setGenerating(false);
        }
    };

    if (flashcardCount > 0) {
        return (
            <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-8 text-center">
                <div className="w-14 h-14 rounded-2xl bg-purple-50 text-purple-600 flex items-center justify-center mx-auto mb-4">
                    <BookOpen size={28} />
                </div>
                <h3 className="text-lg font-semibold text-gray-800">
                    Flashcards are ready
                </h3>
                <p className="text-sm text-gray-500 mt-1">
                    A flashcard set already exists for this document.
                </p>
                <Link
                    to={`/documents/${documentId}/flashcards`}
                    className="inline-block mt-5 px-6 py-3 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-semibold"
                >
                    Study Flashcards
                </Link>
            </div>
        );
    }

    return (
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-8 text-center">
            <div className="w-14 h-14 rounded-2xl bg-purple-50 text-purple-600 flex items-center justify-center mx-auto mb-4">
                <BookOpen size={28} />
            </div>
            <h3 className="text-lg font-semibold text-gray-800">Generate Flashcards</h3>
            <p className="text-sm text-gray-500 mt-1">
                Let AI create study cards from this document.
            </p>

            <div className="flex items-center justify-center gap-3 mt-5">
                <label className="text-sm text-gray-600">Number of cards</label>
                <select
                    value={count}
                    onChange={(e) => setCount(Number(e.target.value))}
                    className="px-3 py-2 border border-gray-200 rounded-lg outline-none"
                >
                    {[5, 10, 15, 20].map((n) => (
                        <option key={n} value={n}>{n}</option>
                    ))}
                </select>
            </div>

            <button
                onClick={handleGenerate}
                disabled={generating || !isReady}
                className="mt-5 px-6 py-3 rounded-xl bg-indigo-600 hover:bg-indigo-700 disabled:bg-indigo-300 text-white font-semibold"
            >
                {generating ? "Generating..." : "Generate"}
            </button>
        </div>
    );
};

/* ---------------------------- Quizzes tab ---------------------------- */
const QuizzesTab = ({ documentId, isReady, onCountChange }) => {
    const navigate = useNavigate();
    const [quizzes, setQuizzes] = useState([]);
    const [loading, setLoading] = useState(true);
    const [numQuestions, setNumQuestions] = useState(5);
    const [generating, setGenerating] = useState(false);

    const fetchQuizzes = async () => {
        try {
            const response = await quizService.getQuizzesForDocument(documentId);
            setQuizzes(response.data || []);
            onCountChange?.(response.data?.length || 0);
        } catch (error) {
            toast.error(errorMessage(error, "Failed to load quizzes"));
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchQuizzes();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [documentId]);

    const handleGenerate = async () => {
        try {
            setGenerating(true);
            const response = await aiService.generateQuiz(documentId, { numQuestions });
            toast.success("Quiz generated!");
            navigate(`/quizzes/${response.data._id}`);
        } catch (error) {
            toast.error(errorMessage(error, "Failed to generate quiz"));
        } finally {
            setGenerating(false);
        }
    };

    const handleDelete = async (quizId) => {
        try {
            await quizService.deleteQuiz(quizId);
            toast.success("Quiz deleted");
            fetchQuizzes();
        } catch (error) {
            toast.error(errorMessage(error, "Failed to delete quiz"));
        }
    };

    if (loading) return <Spinner label="Loading quizzes..." />;

    return (
        <div className="space-y-6">
            <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6 flex flex-wrap items-center justify-between gap-4">
                <div>
                    <h3 className="font-semibold text-gray-800">Generate a new quiz</h3>
                    <p className="text-sm text-gray-500">Multiple choice questions from this document.</p>
                </div>
                <div className="flex items-center gap-3">
                    <select
                        value={numQuestions}
                        onChange={(e) => setNumQuestions(Number(e.target.value))}
                        className="px-3 py-2 border border-gray-200 rounded-lg outline-none"
                    >
                        {[3, 5, 10, 15].map((n) => (
                            <option key={n} value={n}>{n} questions</option>
                        ))}
                    </select>
                    <button
                        onClick={handleGenerate}
                        disabled={generating || !isReady}
                        className="px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 disabled:bg-indigo-300 text-white font-semibold"
                    >
                        {generating ? "Generating..." : "Generate Quiz"}
                    </button>
                </div>
            </div>

            {quizzes.length === 0 ? (
                <p className="text-center text-sm text-gray-400 py-6">No quizzes yet.</p>
            ) : (
                <div className="space-y-3">
                    {quizzes.map((quiz) => (
                        <div
                            key={quiz._id}
                            className="bg-white rounded-xl border border-gray-100 shadow-sm px-5 py-4 flex items-center justify-between"
                        >
                            <div className="min-w-0">
                                <p className="font-medium text-gray-800 truncate">{quiz.title}</p>
                                <p className="text-xs text-gray-400">
                                    {quiz.totalQuestions} questions · {moment(quiz.createdAt).fromNow()}
                                </p>
                            </div>

                            <div className="flex items-center gap-3">
                                {quiz.completedAt && (
                                    <span className="text-xs px-2 py-1 rounded-full bg-emerald-50 text-emerald-700">
                                        {quiz.score}%
                                    </span>
                                )}
                                <Link
                                    to={quiz.completedAt ? `/quizzes/${quiz._id}/results` : `/quizzes/${quiz._id}`}
                                    className="text-sm px-4 py-2 rounded-lg bg-indigo-50 hover:bg-indigo-100 text-indigo-700 font-medium"
                                >
                                    {quiz.completedAt ? "View Results" : "Start"}
                                </Link>
                                <button
                                    onClick={() => handleDelete(quiz._id)}
                                    className="p-2 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg"
                                >
                                    <Trash2 size={16} />
                                </button>
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
};

/* ---------------------------- Page ---------------------------- */
const DocumentDetailPage = () => {
    const { id } = useParams();
    const [document, setDocument] = useState(null);
    const [loading, setLoading] = useState(true);
    const [activeTab, setActiveTab] = useState("content");

    const fetchDocument = async () => {
        try {
            const response = await documentService.getDocumentById(id);
            setDocument(response.data);
        } catch (error) {
            toast.error(errorMessage(error, "Failed to load document"));
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchDocument();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [id]);

    // Keep checking while the PDF is still being processed
    useEffect(() => {
        if (document?.status !== "processing") return;
        const interval = setInterval(fetchDocument, 4000);
        return () => clearInterval(interval);
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [document?.status]);

    if (loading) return <Spinner label="Loading document..." />;

    if (!document) {
        return (
            <div className="text-center py-20">
                <p className="text-gray-500">Document not found.</p>
                <Link to="/documents" className="text-indigo-600 font-medium">
                    Back to documents
                </Link>
            </div>
        );
    }

    const isReady = document.status === "ready";

    return (
        <div className="max-w-6xl mx-auto">
            <Link
                to="/documents"
                className="inline-flex items-center gap-2 text-sm text-gray-500 hover:text-indigo-600 mb-4"
            >
                <ArrowLeft size={16} /> Back to documents
            </Link>

            <div className="mb-6">
                <h1 className="text-2xl font-bold text-gray-900">{document.title}</h1>
                <p className="text-sm text-gray-500 mt-1">
                    {document.fileName} · Uploaded {moment(document.createdAt).fromNow()}
                </p>
            </div>

            {!isReady && (
                <div
                    className={`mb-6 rounded-xl px-4 py-3 text-sm ${document.status === "failed"
                        ? "bg-red-50 text-red-700"
                        : "bg-amber-50 text-amber-700"
                        }`}
                >
                    {document.status === "failed"
                        ? "We couldn't process this PDF. AI features are unavailable."
                        : "Your document is still being processed. AI features will unlock when it's ready."}
                </div>
            )}

            {/* Tabs */}
            <div className="flex gap-2 overflow-x-auto border-b border-gray-200 mb-6">
                {TABS.map(({ id: tabId, label, icon: Icon }) => (
                    <button
                        key={tabId}
                        onClick={() => setActiveTab(tabId)}
                        className={`flex items-center gap-2 px-4 py-3 text-sm font-medium whitespace-nowrap border-b-2 -mb-px transition ${activeTab === tabId
                            ? "border-indigo-600 text-indigo-600"
                            : "border-transparent text-gray-500 hover:text-gray-800"
                            }`}
                    >
                        <Icon size={17} />
                        {label}
                    </button>
                ))}
            </div>

            {activeTab === "content" && (
                <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
                    <iframe
                        src={document.filePath}
                        title={document.title}
                        className="w-full h-[75vh]"
                    />
                </div>
            )}

            {activeTab === "chat" &&
                (isReady ? (
                    <ChatTab documentId={document._id} />
                ) : (
                    <p className="text-sm text-gray-400">Chat is available once the document is ready.</p>
                ))}

            {activeTab === "ai" &&
                (isReady ? (
                    <AIToolsTab documentId={document._id} />
                ) : (
                    <p className="text-sm text-gray-400">AI tools are available once the document is ready.</p>
                ))}

            {activeTab === "flashcards" && (
                <FlashcardsTab
                    documentId={document._id}
                    flashcardCount={document.flashcardCount}
                    isReady={isReady}
                />
            )}

            {activeTab === "quizzes" && (
                <QuizzesTab documentId={document._id} isReady={isReady} />
            )}
        </div>
    );
};

export default DocumentDetailPage;
