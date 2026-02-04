import React, { useEffect } from 'react';
import { useTaskStore } from '../store/useTaskStore';
import { TaskItem } from './TaskItem';

import { SmartSearch } from './SmartSearch';

export const TaskList: React.FC = () => {
    const { tasks, loading, fetchTasks } = useTaskStore();

    useEffect(() => {
        fetchTasks();
    }, [fetchTasks]);

    if (loading && tasks.length === 0) {
        return (
            <div className="flex justify-center p-8">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
            </div>
        );
    }

    return (
        <div className="flex flex-col gap-1 mb-8">
            <SmartSearch />
            {tasks.length === 0 && !loading && (
                <p className="text-center text-gray-500 py-8">No tasks found. Add one below!</p>
            )}
            {tasks.map((task) => (
                <TaskItem key={task.id} task={task} />
            ))}
        </div>
    );
};
