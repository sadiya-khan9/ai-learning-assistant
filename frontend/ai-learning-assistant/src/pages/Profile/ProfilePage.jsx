import React, { useEffect, useState } from "react";
import toast from "react-hot-toast";
import { User, Mail, Lock, Save } from "lucide-react";
import moment from "moment";
import authService from "../../services/authService";
import { useAuth } from "../../context/AuthContext";

const inputClass =
    "w-full pl-10 pr-4 py-3 border border-gray-200 rounded-xl outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition";

const ProfilePage = () => {
    const { user, updateUser } = useAuth();

    const [profile, setProfile] = useState({ username: "", email: "" });
    const [savingProfile, setSavingProfile] = useState(false);

    const [passwords, setPasswords] = useState({
        currentPassword: "",
        newPassword: "",
        confirmPassword: "",
    });
    const [savingPassword, setSavingPassword] = useState(false);

    // Fill the form once the user is available
    useEffect(() => {
        if (user) {
            setProfile({ username: user.username || "", email: user.email || "" });
        }
    }, [user]);

    const handleProfileSubmit = async (e) => {
        e.preventDefault();

        if (!profile.username.trim() || !profile.email.trim()) {
            toast.error("Username and email are required");
            return;
        }

        try {
            setSavingProfile(true);
            const response = await authService.updateProfile({
                username: profile.username.trim(),
                email: profile.email.trim(),
            });
            updateUser(response.data);
            toast.success(response.message || "Profile updated");
        } catch (error) {
            toast.error(error.message || error.error || "Failed to update profile");
        } finally {
            setSavingProfile(false);
        }
    };

    const handlePasswordSubmit = async (e) => {
        e.preventDefault();

        const { currentPassword, newPassword, confirmPassword } = passwords;

        if (!currentPassword || !newPassword) {
            toast.error("Please fill in all password fields");
            return;
        }
        if (newPassword.length < 6) {
            toast.error("New password must be at least 6 characters");
            return;
        }
        if (newPassword !== confirmPassword) {
            toast.error("New passwords do not match");
            return;
        }

        try {
            setSavingPassword(true);
            await authService.changePassword({ currentPassword, newPassword });
            toast.success("Password changed successfully");
            setPasswords({ currentPassword: "", newPassword: "", confirmPassword: "" });
        } catch (error) {
            toast.error(error.message || error.error || "Failed to change password");
        } finally {
            setSavingPassword(false);
        }
    };

    return (
        <div className="max-w-2xl mx-auto space-y-8">
            <div>
                <h1 className="text-2xl font-bold text-gray-900">Profile</h1>
                <p className="text-gray-500 text-sm mt-1">
                    Manage your account details and password.
                    {user?.createdAt && ` Member since ${moment(user.createdAt).format("MMMM YYYY")}.`}
                </p>
            </div>

            {/* Profile details */}
            <form
                onSubmit={handleProfileSubmit}
                className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6 space-y-5"
            >
                <h2 className="font-semibold text-gray-800">Account details</h2>

                <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Username</label>
                    <div className="relative">
                        <User size={19} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                        <input
                            type="text"
                            value={profile.username}
                            onChange={(e) => setProfile({ ...profile, username: e.target.value })}
                            className={inputClass}
                        />
                    </div>
                </div>

                <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Email</label>
                    <div className="relative">
                        <Mail size={19} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                        <input
                            type="email"
                            value={profile.email}
                            onChange={(e) => setProfile({ ...profile, email: e.target.value })}
                            className={inputClass}
                        />
                    </div>
                </div>

                <button
                    type="submit"
                    disabled={savingProfile}
                    className="flex items-center gap-2 px-6 py-3 rounded-xl bg-indigo-600 hover:bg-indigo-700 disabled:bg-indigo-400 text-white font-semibold"
                >
                    <Save size={18} />
                    {savingProfile ? "Saving..." : "Save Changes"}
                </button>
            </form>

            {/* Change password */}
            <form
                onSubmit={handlePasswordSubmit}
                className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6 space-y-5"
            >
                <h2 className="font-semibold text-gray-800">Change password</h2>

                {[
                    { key: "currentPassword", label: "Current password" },
                    { key: "newPassword", label: "New password" },
                    { key: "confirmPassword", label: "Confirm new password" },
                ].map(({ key, label }) => (
                    <div key={key}>
                        <label className="block text-sm font-medium text-gray-700 mb-2">{label}</label>
                        <div className="relative">
                            <Lock size={19} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                            <input
                                type="password"
                                value={passwords[key]}
                                onChange={(e) => setPasswords({ ...passwords, [key]: e.target.value })}
                                className={inputClass}
                            />
                        </div>
                    </div>
                ))}

                <button
                    type="submit"
                    disabled={savingPassword}
                    className="flex items-center gap-2 px-6 py-3 rounded-xl bg-gray-900 hover:bg-black disabled:bg-gray-500 text-white font-semibold"
                >
                    <Lock size={18} />
                    {savingPassword ? "Updating..." : "Update Password"}
                </button>
            </form>
        </div>
    );
};

export default ProfilePage;
