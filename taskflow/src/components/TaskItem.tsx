import React from 'react';
import { type Task, useTaskStore } from '../store/useTaskStore';
import clsx from 'clsx';

interface TaskItemProps {
    task: Task;
}

export const TaskItem: React.FC<TaskItemProps> = ({ task }) => {
    const toggleTask = useTaskStore((state) => state.toggleTask);

    return (
        <label className="flex items-center gap-x-4 py-4 px-3 rounded-lg hover:bg-background-light dark:hover:bg-background-dark transition-colors cursor-pointer group">
            <input
                type="checkbox"
                checked={task.completed}
                onChange={() => toggleTask(task.id)}
                className="h-6 w-6 rounded border-[#dbe0e6] dark:border-[#4a5568] border-2 bg-transparent text-primary checked:bg-primary checked:border-primary checked:bg-checkbox-tick focus:ring-0 focus:ring-offset-0 focus:outline-none transition-all"
            />
            <span className={clsx(
                "text-[#111418] dark:text-gray-200 text-lg font-normal leading-normal group-hover:text-primary transition-colors",
                task.completed && "line-through text-gray-400"
            )}>
                {task.text}
            </span>
        </label>
    );
};
