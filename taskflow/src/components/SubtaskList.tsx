import React from 'react';
import { useTaskStore, type Subtask } from '../store/useTaskStore';

interface SubtaskListProps {
    taskId: string;
    subtasks: Subtask[];
}

export const SubtaskList: React.FC<SubtaskListProps> = ({ taskId, subtasks }) => {
    const toggleSubtask = useTaskStore((state) => state.toggleSubtask);
    const deleteSubtask = useTaskStore((state) => state.deleteSubtask);

    if (!subtasks || subtasks.length === 0) return null;

    return (
        <div className="flex flex-col gap-2 mt-4 pl-4 border-l-2 border-gray-200 dark:border-gray-700">
            <h4 className="text-sm font-semibold text-gray-700 dark:text-gray-300">Subtasks</h4>
            {subtasks.map((subtask) => (
                <div key={subtask.id} className="flex items-center gap-2 group">
                    <input
                        type="checkbox"
                        checked={subtask.is_completed}
                        onChange={() => toggleSubtask(subtask.id, subtask.is_completed)}
                        className="h-4 w-4 rounded border-gray-300 dark:border-gray-600 bg-transparent text-primary focus:ring-primary"
                    />
                    <span className={`text-sm text-gray-800 dark:text-gray-200 flex-1 ${subtask.is_completed ? 'line-through text-gray-500' : ''}`}>
                        {subtask.title}
                    </span>
                    <button
                        onClick={() => deleteSubtask(subtask.id, taskId)}
                        className="text-gray-400 hover:text-red-500 opacity-0 group-hover:opacity-100 transition-opacity"
                        title="Delete subtask"
                    >
                        <span className="material-symbols-outlined text-base">close</span>
                    </button>
                </div>
            ))}
        </div>
    );
};
