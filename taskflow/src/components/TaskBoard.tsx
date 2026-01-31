import React from 'react';
import { TaskList } from './TaskList';
import { AddTask } from './AddTask';

export const TaskBoard: React.FC = () => {
    return (
        <main className="flex-1 flex justify-center py-10 px-4 md:px-0">
            <div className="layout-content-container flex flex-col w-full max-w-[640px] bg-white dark:bg-[#1a222c] rounded-xl shadow-lg p-6 md:p-10">
                <div className="flex flex-wrap justify-between gap-3 mb-8">
                    <h1 className="text-[#111418] dark:text-white text-4xl font-black leading-tight tracking-[-0.033em]">
                        Your Tasks
                    </h1>
                </div>

                <TaskList />

                <hr className="border-[#e5e7eb] dark:border-[#2d3748] mb-8" />

                <AddTask />

                <div className="mt-auto pt-4 border-t border-[#e5e7eb] dark:border-[#2d3748] flex justify-center">
                    <button className="flex items-center gap-2 text-gray-500 dark:text-gray-400 hover:text-red-500 dark:hover:text-red-400 font-medium transition-colors p-2 rounded-lg">
                        <span className="material-symbols-outlined">logout</span>
                        <span>Logout</span>
                    </button>
                </div>
            </div>
        </main>
    );
};
