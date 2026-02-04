import React, { useState } from 'react';
import { useTaskStore, type Task } from '../store/useTaskStore';
import { SubtaskList } from './SubtaskList';

interface TaskItemProps {
    task: Task;
}

export const TaskItem: React.FC<TaskItemProps> = ({ task }) => {
    const updateTask = useTaskStore((state) => state.updateTask);
    const deleteTask = useTaskStore((state) => state.deleteTask);
    const generateSubtasks = useTaskStore((state) => state.generateSubtasks);
    const addSubtask = useTaskStore((state) => state.addSubtask);
    const subtasks = useTaskStore((state) => state.subtasks[task.id]) || [];

    const [isGenerating, setIsGenerating] = useState(false);
    const [suggestions, setSuggestions] = useState<string[]>([]);
    const [showSuggestions, setShowSuggestions] = useState(false);

    const statusColors = {
        'Pending': 'bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-300',
        'In-Progress': 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-300',
        'Done': 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300',
    };

    const priorityColors = {
        'Low': 'text-green-500',
        'Medium': 'text-yellow-500',
        'High': 'text-red-500',
    };

    const handleGenerate = async () => {
        setIsGenerating(true);
        setShowSuggestions(true);
        const results = await generateSubtasks(task.id, task.title);
        setSuggestions(results);
        setIsGenerating(false);
    };

    const handleSaveIdea = async (idea: string) => {
        await addSubtask(task.id, idea);
        // Remove from suggestions logic can be optional, keep it for now
        setSuggestions(prev => prev.filter(s => s !== idea));
    };

    return (
        <div className="flex flex-col py-4 px-3 rounded-lg hover:bg-background-light dark:hover:bg-background-dark transition-colors border border-transparent hover:border-gray-200 dark:hover:border-gray-800">
            <div className="flex items-center gap-x-4 group">
                <input
                    type="checkbox"
                    checked={task.status === 'Done'}
                    onChange={() => updateTask(task.id, { status: task.status === 'Done' ? 'Pending' : 'Done' })}
                    className="h-6 w-6 rounded border-[#dbe0e6] dark:border-[#4a5568] border-2 bg-transparent text-primary checked:bg-primary checked:border-primary checked:bg-[image:--checkbox-tick-svg] focus:ring-0 focus:ring-offset-0 focus:outline-none transition-all cursor-pointer"
                />

                <div className="flex-1 flex flex-col gap-1">
                    <span className={`text-[#111418] dark:text-gray-200 text-lg font-normal leading-normal ${task.status === 'Done' ? 'line-through text-gray-500' : ''}`}>
                        {task.title}
                    </span>
                    <div className="flex items-center gap-2 text-xs">
                        <span className={`font-medium ${priorityColors[task.priority]}`}>{task.priority} Priority</span>
                    </div>
                </div>

                <select
                    value={task.status}
                    onChange={(e) => updateTask(task.id, { status: e.target.value as Task['status'] })}
                    className={`text-xs font-bold px-2 py-1 rounded bg-transparent border-none cursor-pointer focus:ring-0 ${statusColors[task.status]}`}
                >
                    <option value="Pending" className="text-black">Pending</option>
                    <option value="In-Progress" className="text-black">In-Progress</option>
                    <option value="Done" className="text-black">Done</option>
                </select>

                <button
                    onClick={() => deleteTask(task.id)}
                    className="text-gray-400 hover:text-red-500 transition-colors opacity-0 group-hover:opacity-100"
                >
                    <span className="material-symbols-outlined text-xl">delete</span>
                </button>
            </div>

            {/* Subtasks Section */}
            <div className="ml-10 mt-2">
                <button
                    onClick={handleGenerate}
                    disabled={isGenerating || task.status === 'Done'}
                    className="text-xs flex items-center gap-1 text-primary hover:text-primary-dark disabled:text-gray-400 font-medium transition-colors"
                >
                    <span className={`material-symbols-outlined text-sm ${isGenerating ? 'animate-spin' : ''}`}>
                        {isGenerating ? 'autorenew' : 'auto_awesome'}
                    </span>
                    {isGenerating ? 'Generating ideas...' : 'Generate Subtasks with AI'}
                </button>

                {showSuggestions && suggestions.length > 0 && (
                    <div className="mt-3 p-3 bg-blue-50 dark:bg-blue-900/20 rounded-lg">
                        <h5 className="text-xs font-bold text-blue-700 dark:text-blue-300 mb-2">AI Suggestions</h5>
                        <div className="flex flex-col gap-2">
                            {suggestions.map((idea, idx) => (
                                <div key={idx} className="flex justify-between items-center text-sm text-gray-700 dark:text-gray-200">
                                    <span>- {idea}</span>
                                    <button
                                        onClick={() => handleSaveIdea(idea)}
                                        className="text-xs bg-white dark:bg-gray-800 text-primary px-2 py-1 rounded border border-blue-200 dark:border-blue-800 hover:bg-blue-100 transition-colors"
                                    >
                                        Save
                                    </button>
                                </div>
                            ))}
                        </div>
                    </div>
                )}

                <SubtaskList taskId={task.id} subtasks={subtasks} />
            </div>
        </div>
    );
};
