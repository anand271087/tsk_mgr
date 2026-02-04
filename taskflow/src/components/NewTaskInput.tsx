import React, { useState } from 'react';
import { useTaskStore, type Task } from '../store/useTaskStore';

export const NewTaskInput: React.FC = () => {
    const [taskText, setTaskText] = useState('');
    const [priority, setPriority] = useState<Task['priority']>('Medium');
    const addTask = useTaskStore((state) => state.addTask);

    const handleSubmit = () => {
        if (taskText.trim()) {
            addTask(taskText, priority);
            setTaskText('');
            setPriority('Medium');
        }
    };

    const handleKeyDown = (e: React.KeyboardEvent) => {
        if (e.key === 'Enter') {
            handleSubmit();
        }
    };

    return (
        <div className="flex flex-col gap-4 mb-10">
            <div className="flex flex-col gap-2">
                <p className="text-[#111418] dark:text-gray-200 text-base font-semibold leading-normal">New Task</p>
                <div className="flex gap-2">
                    <input
                        className="form-input flex w-full min-w-0 flex-1 resize-none overflow-hidden rounded-lg text-[#111418] dark:text-white focus:outline-0 focus:ring-2 focus:ring-primary/50 border border-[#dbe0e6] dark:border-[#4a5568] bg-white dark:bg-[#101922] h-14 placeholder:text-[#60758a] p-[15px] text-base font-normal leading-normal transition-all"
                        placeholder="Enter a new task..."
                        value={taskText}
                        onChange={(e) => setTaskText(e.target.value)}
                        onKeyDown={handleKeyDown}
                    />
                    <select
                        value={priority}
                        onChange={(e) => setPriority(e.target.value as Task['priority'])}
                        className="h-14 rounded-lg border border-[#dbe0e6] dark:border-[#4a5568] bg-white dark:bg-[#101922] text-[#111418] dark:text-white px-4 focus:outline-0 focus:ring-2 focus:ring-primary/50"
                    >
                        <option value="Low">Low</option>
                        <option value="Medium">Medium</option>
                        <option value="High">High</option>
                    </select>
                </div>
            </div>
            <button
                onClick={handleSubmit}
                className="flex min-w-[84px] w-full cursor-pointer items-center justify-center overflow-hidden rounded-lg h-14 px-5 bg-primary hover:bg-primary/90 text-white text-lg font-bold leading-normal tracking-[0.015em] transition-colors shadow-md active:scale-[0.98]"
            >
                <span className="material-symbols-outlined mr-2">add</span>
                <span className="truncate">Add Task</span>
            </button>
        </div>
    );
};
