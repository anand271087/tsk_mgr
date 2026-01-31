import React from 'react';

export const Header: React.FC = () => {
    return (
        <header className="flex items-center justify-between whitespace-nowrap border-b border-solid border-[#e5e7eb] dark:border-[#2d3748] bg-white dark:bg-[#1a222c] px-6 lg:px-40 py-3 shadow-sm">
            <div className="flex items-center gap-4 text-primary">
                <div className="size-8 flex items-center justify-center">
                    <span className="material-symbols-outlined text-3xl">task_alt</span>
                </div>
                <h2 className="text-[#111418] dark:text-white text-lg font-bold leading-tight tracking-[-0.015em]">TaskFlow</h2>
            </div>
            <div className="flex items-center gap-4">
                <span className="text-sm text-gray-500 dark:text-gray-400 hidden sm:block">Welcome back, User</span>
            </div>
        </header>
    );
};
