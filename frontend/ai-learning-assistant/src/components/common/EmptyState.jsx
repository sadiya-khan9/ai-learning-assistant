import React from "react";

const EmptyState = ({ icon: Icon, title, description, action }) => {
    return (
        <div className="flex flex-col items-center justify-center text-center bg-white border border-dashed border-gray-200 rounded-2xl py-16 px-6">
            {Icon && (
                <div className="w-14 h-14 rounded-2xl bg-indigo-50 text-indigo-600 flex items-center justify-center mb-4">
                    <Icon size={28} />
                </div>
            )}
            <h3 className="text-lg font-semibold text-gray-800">{title}</h3>
            {description && (
                <p className="text-gray-500 text-sm mt-1 max-w-sm">{description}</p>
            )}
            {action && <div className="mt-5">{action}</div>}
        </div>
    );
};

export default EmptyState;
