import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import moment from "moment";
import toast from "react-hot-toast";
import { FileText, Upload, Trash2, X, Plus } from "lucide-react";
import documentService from "../../services/documentService";
import Spinner from "../../components/common/Spinner";
import EmptyState from "../../components/common/EmptyState";

const formatSize = (bytes = 0) => {
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
};

const statusStyles = {
    ready: "bg-emerald-50 text-emerald-700",
    processing: "bg-amber-50 text-amber-700",
    failed: "bg-red-50 text-red-700",
};

const DocumentListPage = () => {
    const [documents, setDocuments] = useState([]);
    const [loading, setLoading] = useState(true);

    // Upload modal state
    const [isUploadOpen, setIsUploadOpen] = useState(false);
    const [uploadFile, setUploadFile] = useState(null);
    const [uploadTitle, setUploadTitle] = useState("");
    const [uploading, setUploading] = useState(false);

    // Delete confirmation state
    const [docToDelete, setDocToDelete] = useState(null);
    const [deleting, setDeleting] = useState(false);

    const fetchDocuments = async () => {
        try {
            const data = await documentService.getDocuments();
            setDocuments(data || []);
        } catch (error) {
            toast.error(error.message || error.error || "Failed to fetch documents");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchDocuments();
    }, []);

    // Poll while any document is still being processed
    useEffect(() => {
        const hasProcessing = documents.some((d) => d.status === "processing");
        if (!hasProcessing) return;

        const interval = setInterval(fetchDocuments, 4000);
        return () => clearInterval(interval);
    }, [documents]);

    const closeUpload = () => {
        setIsUploadOpen(false);
        setUploadFile(null);
        setUploadTitle("");
    };

    const handleFileChange = (e) => {
        const file = e.target.files[0];
        if (!file) return;

        if (file.type !== "application/pdf") {
            toast.error("Only PDF files are allowed");
            return;
        }

        setUploadFile(file);
        if (!uploadTitle) setUploadTitle(file.name.replace(/\.pdf$/i, ""));
    };

    const handleUpload = async (e) => {
        e.preventDefault();

        if (!uploadFile || !uploadTitle.trim()) {
            toast.error("Please choose a PDF and enter a title");
            return;
        }

        const formData = new FormData();
        formData.append("file", uploadFile);
        formData.append("title", uploadTitle.trim());

        try {
            setUploading(true);
            await documentService.uploadDocument(formData);
            toast.success("Document uploaded! Processing...");
            closeUpload();
            setLoading(true);
            await fetchDocuments();
        } catch (error) {
            toast.error(error.message || error.error || "Upload failed");
        } finally {
            setUploading(false);
        }
    };

    const handleDelete = async () => {
        if (!docToDelete) return;

        try {
            setDeleting(true);
            await documentService.deleteDocument(docToDelete._id);
            toast.success("Document deleted");
            setDocuments((prev) => prev.filter((d) => d._id !== docToDelete._id));
            setDocToDelete(null);
        } catch (error) {
            toast.error(error.message || error.error || "Failed to delete document");
        } finally {
            setDeleting(false);
        }
    };

    if (loading) return <Spinner label="Loading documents..." />;

    return (
        <div className="max-w-6xl mx-auto">
            <div className="flex items-center justify-between mb-8">
                <div>
                    <h1 className="text-2xl font-bold text-gray-900">My Documents</h1>
                    <p className="text-gray-500 text-sm mt-1">
                        Upload PDFs and turn them into flashcards, quizzes and summaries.
                    </p>
                </div>

                <button
                    onClick={() => setIsUploadOpen(true)}
                    className="flex items-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold px-5 py-2.5 rounded-xl transition shadow-md"
                >
                    <Plus size={18} />
                    Upload
                </button>
            </div>

            {documents.length === 0 ? (
                <EmptyState
                    icon={FileText}
                    title="No documents yet"
                    description="Upload your first PDF to start learning with AI."
                    action={
                        <button
                            onClick={() => setIsUploadOpen(true)}
                            className="inline-flex items-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold px-5 py-2.5 rounded-xl transition"
                        >
                            <Upload size={18} />
                            Upload PDF
                        </button>
                    }
                />
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
                    {documents.map((doc) => (
                        <div
                            key={doc._id}
                            className="group relative bg-white rounded-2xl border border-gray-100 shadow-sm hover:shadow-lg transition p-5"
                        >
                            <button
                                onClick={() => setDocToDelete(doc)}
                                className="absolute top-4 right-4 p-2 rounded-lg text-gray-400 hover:text-red-600 hover:bg-red-50 opacity-0 group-hover:opacity-100 transition"
                                title="Delete"
                            >
                                <Trash2 size={17} />
                            </button>

                            <Link to={`/documents/${doc._id}`} className="block">
                                <div className="w-12 h-12 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center mb-4">
                                    <FileText size={24} />
                                </div>

                                <h3 className="font-semibold text-gray-900 truncate pr-8">
                                    {doc.title}
                                </h3>
                                <p className="text-xs text-gray-400 truncate mt-0.5">
                                    {doc.fileName}
                                </p>

                                <div className="flex items-center justify-between mt-4 text-xs">
                                    <span className="text-gray-500">
                                        {formatSize(doc.fileSize)} · {moment(doc.createdAt).fromNow()}
                                    </span>
                                    <span
                                        className={`px-2 py-1 rounded-full capitalize ${statusStyles[doc.status] || "bg-gray-100 text-gray-600"}`}
                                    >
                                        {doc.status}
                                    </span>
                                </div>
                            </Link>
                        </div>
                    ))}
                </div>
            )}

            {/* Upload modal */}
            {isUploadOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 px-4">
                    <div className="bg-white rounded-2xl shadow-xl w-full max-w-md p-6">
                        <div className="flex items-center justify-between mb-5">
                            <h2 className="text-lg font-semibold text-gray-900">Upload Document</h2>
                            <button onClick={closeUpload} className="text-gray-400 hover:text-gray-700">
                                <X size={20} />
                            </button>
                        </div>

                        <form onSubmit={handleUpload} className="space-y-4">
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-2">
                                    Title
                                </label>
                                <input
                                    type="text"
                                    value={uploadTitle}
                                    onChange={(e) => setUploadTitle(e.target.value)}
                                    placeholder="e.g. Operating Systems - Unit 2"
                                    className="w-full px-4 py-3 border border-gray-200 rounded-xl outline-none focus:ring-2 focus:ring-indigo-500"
                                />
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-2">
                                    PDF File
                                </label>
                                <label className="flex flex-col items-center justify-center border-2 border-dashed border-gray-200 hover:border-indigo-400 rounded-xl py-8 cursor-pointer transition">
                                    <Upload size={26} className="text-indigo-500 mb-2" />
                                    <span className="text-sm text-gray-600 text-center px-2">
                                        {uploadFile ? uploadFile.name : "Click to choose a PDF (max 10MB)"}
                                    </span>
                                    <input
                                        type="file"
                                        accept="application/pdf"
                                        onChange={handleFileChange}
                                        className="hidden"
                                    />
                                </label>
                            </div>

                            <div className="flex gap-3 pt-2">
                                <button
                                    type="button"
                                    onClick={closeUpload}
                                    className="flex-1 py-3 rounded-xl border border-gray-200 text-gray-700 font-medium hover:bg-gray-50"
                                >
                                    Cancel
                                </button>
                                <button
                                    type="submit"
                                    disabled={uploading}
                                    className="flex-1 py-3 rounded-xl bg-indigo-600 hover:bg-indigo-700 disabled:bg-indigo-400 text-white font-semibold"
                                >
                                    {uploading ? "Uploading..." : "Upload"}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* Delete confirmation modal */}
            {docToDelete && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 px-4">
                    <div className="bg-white rounded-2xl shadow-xl w-full max-w-sm p-6">
                        <h2 className="text-lg font-semibold text-gray-900">Delete document?</h2>
                        <p className="text-sm text-gray-500 mt-2">
                            "{docToDelete.title}" will be permanently removed.
                        </p>
                        <div className="flex gap-3 mt-6">
                            <button
                                onClick={() => setDocToDelete(null)}
                                className="flex-1 py-3 rounded-xl border border-gray-200 text-gray-700 font-medium hover:bg-gray-50"
                            >
                                Cancel
                            </button>
                            <button
                                onClick={handleDelete}
                                disabled={deleting}
                                className="flex-1 py-3 rounded-xl bg-red-600 hover:bg-red-700 disabled:bg-red-400 text-white font-semibold"
                            >
                                {deleting ? "Deleting..." : "Delete"}
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default DocumentListPage;
