import React, { useState } from "react";
import { Outlet, NavLink, Link } from "react-router-dom";
import {
    BrainCircuit,
    LayoutDashboard,
    FileText,
    BookOpen,
    User,
    LogOut,
    Menu,
    X,
} from "lucide-react";
import { useAuth } from "../../context/AuthContext";

const navItems = [
    { to: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
    { to: "/documents", label: "Documents", icon: FileText },
    { to: "/flashcards", label: "Flashcards", icon: BookOpen },
    { to: "/profile", label: "Profile", icon: User },
];

const AppLayout = () => {
    const { user, logout } = useAuth();
    const [sidebarOpen, setSidebarOpen] = useState(false);

    const linkClass = ({ isActive }) =>
        `flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition ${isActive
            ? "bg-indigo-600 text-white shadow-md"
            : "text-gray-600 hover:bg-indigo-50 hover:text-indigo-600"
        }`;

    return (
        <div className="min-h-screen flex bg-gray-50">
            {/* Mobile overlay */}
            {sidebarOpen && (
                <div
                    className="fixed inset-0 bg-black/30 z-30 lg:hidden"
                    onClick={() => setSidebarOpen(false)}
                />
            )}

            {/* Sidebar */}
            <aside
                className={`fixed lg:static inset-y-0 left-0 z-40 w-64 bg-white border-r border-gray-100 flex flex-col transform transition-transform lg:translate-x-0 ${sidebarOpen ? "translate-x-0" : "-translate-x-full"
                    }`}
            >
                <div className="flex items-center justify-between px-6 h-16 border-b border-gray-100">
                    <Link to="/dashboard" className="flex items-center gap-2">
                        <div className="w-9 h-9 rounded-xl bg-indigo-600 text-white flex items-center justify-center">
                            <BrainCircuit size={20} />
                        </div>
                        <span className="font-bold text-gray-900">AI Learning</span>
                    </Link>
                    <button
                        className="lg:hidden text-gray-500"
                        onClick={() => setSidebarOpen(false)}
                    >
                        <X size={20} />
                    </button>
                </div>

                <nav className="flex-1 p-4 space-y-1">
                    {navItems.map(({ to, label, icon: Icon }) => (
                        <NavLink
                            key={to}
                            to={to}
                            className={linkClass}
                            onClick={() => setSidebarOpen(false)}
                        >
                            <Icon size={19} />
                            {label}
                        </NavLink>
                    ))}
                </nav>

                <div className="p-4 border-t border-gray-100">
                    <button
                        onClick={logout}
                        className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium text-red-600 hover:bg-red-50 transition"
                    >
                        <LogOut size={19} />
                        Logout
                    </button>
                </div>
            </aside>

            {/* Main */}
            <div className="flex-1 flex flex-col min-w-0">
                <header className="h-16 bg-white border-b border-gray-100 flex items-center justify-between px-4 sm:px-8">
                    <button
                        className="lg:hidden text-gray-600"
                        onClick={() => setSidebarOpen(true)}
                    >
                        <Menu size={22} />
                    </button>

                    <div className="hidden lg:block" />

                    <Link to="/profile" className="flex items-center gap-3">
                        <div className="text-right hidden sm:block">
                            <p className="text-sm font-semibold text-gray-800 leading-tight">
                                {user?.username || "User"}
                            </p>
                            <p className="text-xs text-gray-500">{user?.email}</p>
                        </div>
                        <div className="w-10 h-10 rounded-full bg-indigo-100 text-indigo-700 font-bold flex items-center justify-center uppercase">
                            {user?.username?.charAt(0) || "U"}
                        </div>
                    </Link>
                </header>

                <main className="flex-1 p-4 sm:p-8">
                    <Outlet />
                </main>
            </div>
        </div>
    );
};

export default AppLayout;
