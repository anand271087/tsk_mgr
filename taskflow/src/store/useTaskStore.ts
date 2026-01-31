import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export interface Task {
    id: string;
    text: string;
    completed: boolean;
}

interface TaskState {
    tasks: Task[];
    addTask: (text: string) => void;
    toggleTask: (id: string) => void;
    removeTask: (id: string) => void;
}

export const useTaskStore = create<TaskState>()(
    persist(
        (set) => ({
            tasks: [
                { id: '1', text: 'Finish homework', completed: false },
                { id: '2', text: 'Call John', completed: false },
                { id: '3', text: 'Buy groceries', completed: false },
            ],
            addTask: (text) =>
                set((state) => ({
                    tasks: [...state.tasks, { id: crypto.randomUUID(), text, completed: false }],
                })),
            toggleTask: (id) =>
                set((state) => ({
                    tasks: state.tasks.map((task) =>
                        task.id === id ? { ...task, completed: !task.completed } : task
                    ),
                })),
            removeTask: (id) =>
                set((state) => ({
                    tasks: state.tasks.filter((task) => task.id !== id),
                })),
        }),
        {
            name: 'task-storage',
        }
    )
);
