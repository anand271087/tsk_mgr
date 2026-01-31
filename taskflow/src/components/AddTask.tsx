import React, { useState } from 'react';
import { useTaskStore } from '../store/useTaskStore';

export const AddTask: React.FC = () => {
    const addTask = useTaskStore((state) => state.addTask);
    const [text, setText] = useState('');

    const handleSubmit = (e?: React.FormEvent) => {
        e?.preventDefault();
        if (text.trim()) {
            addTask(text.trim());
            setText('');
        }
    };

    return (
        <div className="flex flex-col gap-4 mb-10">
            <label className="flex flex-col gap-2">
                <p className="text-[#111418] dark:text-gray-200 text-base font-semibold leading-normal">New Task</p>
                <input
                    className="form-input flex w-full min-w-0 flex-1 resize-none overflow-hidden rounded-lg text-[#111418] dark:text-white focus:outline-0 focus:ring-2 focus:ring-primary/50 border border-[#dbe0e6] dark:border-[#4a5568] bg-white dark:bg-[#101922] h-14 placeholder:text-[#60758a] p-[15px] text-base font-normal leading-normal transition-all"
                    placeholder="Enter a new task..."
                    value={text}
                    onChange={(e) => setText(e.target.value)}
                    onKeyDown={(e) => {
                        if (e.key === 'Enter') handleSubmit();
                    }}
                />
            </label>
            <button
                onClick={() => handleSubmit()}
                className="flex min-w-[84px] w-full cursor-pointer items-center justify-center overflow-hidden rounded-lg h-14 px-5 bg-primary hover:bg-primary/90 text-white text-lg font-bold leading-normal tracking-[0.015em] transition-colors shadow-md active:scale-[0.98]"
            >
                <span className="material-symbols-outlined mr-2">add</span>
                <span className="truncate">Add Task</span>
            </button>
        </div>
    );
};
