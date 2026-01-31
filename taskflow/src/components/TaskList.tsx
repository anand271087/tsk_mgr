import React from 'react';
import { useTaskStore } from '../store/useTaskStore';
import { TaskItem } from './TaskItem';

export const TaskList: React.FC = () => {
    const tasks = useTaskStore((state) => state.tasks);

    return (
        <div className="flex flex-col gap-1 mb-8">
            {tasks.map((task) => (
                <TaskItem key={task.id} task={task} />
            ))}
            {tasks.length === 0 && (
                <div className="text-gray-500 text-center py-4">No tasks yet. Add one above!</div>
            )}
        </div>
    );
};
