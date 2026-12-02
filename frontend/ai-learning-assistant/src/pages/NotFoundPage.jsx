import React from "react";
import { Link } from "react-router-dom";
import { Home } from "lucide-react";

const NotFoundPage = () => {
    return (
        <div className="min-h-screen flex flex-col items-center justify-center text-center px-4 bg-gradient-to-br from-indigo-50 via-white to-purple-50">
            <h1 className="text-8xl font-extrabold text-indigo-600">404</h1>
            <h2 className="text-2xl font-semibold text-gray-800 mt-4">
                Page not found
            </h2>
            <p className="text-gray-500 mt-2 max-w-md">
                The page you're looking for doesn't exist or has been moved.
            </p>
            <Link
                to="/dashboard"
                className="mt-6 inline-flex items-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold px-6 py-3 rounded-xl transition shadow-md"
            >
                <Home size={18} />
                Back to Dashboard
            </Link>
        </div>
    );
};

export default NotFoundPage;
