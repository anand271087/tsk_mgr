import { create } from 'zustand';
import type { User } from '@supabase/supabase-js';
import { supabase } from '../lib/supabase';

export interface Subtask {
    id: string;
    task_id: string;
    title: string;
    is_completed: boolean;
    created_at?: string;
}

export interface Task {
    id: string;
    title: string;
    priority: 'Low' | 'Medium' | 'High';
    status: 'Pending' | 'In-Progress' | 'Done';
    created_at?: string;
    subtasks?: Subtask[];
    embedding?: any; // To check if it exists
}

export interface SearchResult {
    id: string;
    title: string;
    similarity: number;
}

interface TaskStore {
    tasks: Task[];
    subtasks: Record<string, Subtask[]>;
    user: User | null;
    loading: boolean;

    setUser: (user: User | null) => void;
    fetchTasks: () => Promise<void>;
    addTask: (title: string, priority: Task['priority']) => Promise<void>;
    updateTask: (id: string, updates: Partial<Task>) => Promise<void>;
    deleteTask: (id: string) => Promise<void>;
    logout: () => Promise<void>;

    fetchSubtasks: (taskId: string) => Promise<void>;
    generateSubtasks: (taskId: string, taskTitle: string) => Promise<string[]>;
    addSubtask: (taskId: string, title: string) => Promise<void>;
    toggleSubtask: (subtaskId: string, currentStatus: boolean) => Promise<void>;
    deleteSubtask: (subtaskId: string, taskId: string) => Promise<void>;

    searchTasks: (query: string) => Promise<SearchResult[]>;
    reindexTasks: () => Promise<void>;
}

export const useTaskStore = create<TaskStore>((set, get) => ({
    tasks: [],
    subtasks: {},
    user: null,
    loading: false,

    setUser: (user) => {
        set({ user });
        if (user) {
            get().fetchTasks();
        } else {
            set({ tasks: [], subtasks: {} });
        }
    },

    fetchTasks: async () => {
        const { user } = get();
        if (!user) return;

        set({ loading: true });
        const { data, error } = await supabase
            .from('tasks')
            .select('*')
            .order('created_at', { ascending: true });

        if (error) {
            console.error('Error fetching tasks:', error);
        } else {
            set({ tasks: data as Task[] });
            const { data: subData, error: subError } = await supabase
                .from('subtasks')
                .select('*')
                .order('created_at', { ascending: true });

            if (!subError && subData) {
                const subtasksMap: Record<string, Subtask[]> = {};
                subData.forEach((st: Subtask) => {
                    if (!subtasksMap[st.task_id]) subtasksMap[st.task_id] = [];
                    subtasksMap[st.task_id].push(st);
                });
                set({ subtasks: subtasksMap });
            }
        }
        set({ loading: false });
    },

    addTask: async (title, priority) => {
        const { user } = get();
        if (!user) return;

        const tempId = crypto.randomUUID();
        const newTask: Task = {
            id: tempId,
            title,
            priority,
            status: 'Pending',
            created_at: new Date().toISOString()
        };

        set((state) => ({ tasks: [...state.tasks, newTask] }));

        const { data, error } = await supabase
            .from('tasks')
            .insert({
                user_id: user.id,
                title,
                priority,
                status: 'Pending'
            })
            .select()
            .single();

        if (error) {
            console.error('Error adding task:', error);
            set((state) => ({ tasks: state.tasks.filter(t => t.id !== tempId) }));
            return;
        }

        if (data) {
            set((state) => ({
                tasks: state.tasks.map(t => t.id === tempId ? (data as Task) : t)
            }));

            // Generate Embedding
            // Per Project Memory: explicit Auth header isn't strictly needed if verify_jwt: false for generate logic,
            // but let's just use the standard invoke which attaches the user token.
            // The user IS allowed to update their own task.
            try {
                const { data: embedData, error: embedError } = await supabase.functions.invoke('generate-embedding', {
                    body: { text: title }
                });

                if (embedData && embedData.embedding) {
                    await supabase
                        .from('tasks')
                        .update({ embedding: embedData.embedding })
                        .eq('id', data.id);
                }
            } catch (e) {
                console.error("Failed to generate embedding for new task:", e);
            }
        }
    },

    updateTask: async (id, updates) => {
        set((state) => ({
            tasks: state.tasks.map((task) =>
                task.id === id ? { ...task, ...updates } : task
            ),
        }));

        const { error } = await supabase
            .from('tasks')
            .update(updates)
            .eq('id', id);

        if (error) console.error('Error updating task:', error);
    },

    deleteTask: async (id) => {
        set((state) => ({
            tasks: state.tasks.filter((task) => task.id !== id),
            subtasks: { ...state.subtasks, [id]: [] }
        }));

        const { error } = await supabase
            .from('tasks')
            .delete()
            .eq('id', id);

        if (error) console.error('Error deleting task:', error);
    },

    logout: async () => {
        await supabase.auth.signOut();
        set({ user: null, tasks: [], subtasks: {} });
    },

    fetchSubtasks: async (taskId) => {
        const { data, error } = await supabase
            .from('subtasks')
            .select('*')
            .eq('task_id', taskId)
            .order('created_at', { ascending: true });

        if (!error && data) {
            set((state) => ({
                subtasks: { ...state.subtasks, [taskId]: data as Subtask[] }
            }));
        }
    },

    generateSubtasks: async (taskId, taskTitle) => {
        try {
            const { data, error } = await supabase.functions.invoke('generate-subtasks', {
                body: { taskTitle }
            });
            if (error) throw error;
            return data.suggestions || [];
        } catch (e) {
            console.error("AI Generation failed:", e);
            return [];
        }
    },

    addSubtask: async (taskId, title) => {
        const { user } = get();
        if (!user) return;

        const tempId = crypto.randomUUID();
        const newSubtask: Subtask = {
            id: tempId,
            task_id: taskId,
            title,
            is_completed: false,
            created_at: new Date().toISOString()
        };

        set((state) => ({
            subtasks: {
                ...state.subtasks,
                [taskId]: [...(state.subtasks[taskId] || []), newSubtask]
            }
        }));

        const { data, error } = await supabase
            .from('subtasks')
            .insert({
                task_id: taskId,
                user_id: user.id,
                title,
                is_completed: false
            })
            .select()
            .single();

        if (error) {
            console.error("Error adding subtask:", error);
            set((state) => ({
                subtasks: {
                    ...state.subtasks,
                    [taskId]: state.subtasks[taskId].filter(s => s.id !== tempId)
                }
            }));
        } else if (data) {
            set((state) => ({
                subtasks: {
                    ...state.subtasks,
                    [taskId]: state.subtasks[taskId].map(s => s.id === tempId ? (data as Subtask) : s)
                }
            }));
        }
    },

    toggleSubtask: async (subtaskId, currentStatus) => {
        const { subtasks } = get();
        let foundTaskId = '';
        for (const [taskId, list] of Object.entries(subtasks)) {
            if (list.find(s => s.id === subtaskId)) {
                foundTaskId = taskId;
                break;
            }
        }
        if (!foundTaskId) return;

        set((state) => ({
            subtasks: {
                ...state.subtasks,
                [foundTaskId]: state.subtasks[foundTaskId].map(s =>
                    s.id === subtaskId ? { ...s, is_completed: !currentStatus } : s
                )
            }
        }));

        const { error } = await supabase
            .from('subtasks')
            .update({ is_completed: !currentStatus })
            .eq('id', subtaskId);

        if (error) console.error("Error toggling subtask:", error);
    },

    deleteSubtask: async (subtaskId, taskId) => {
        set((state) => ({
            subtasks: {
                ...state.subtasks,
                [taskId]: state.subtasks[taskId].filter(s => s.id !== subtaskId)
            }
        }));

        const { error } = await supabase
            .from('subtasks')
            .delete()
            .eq('id', subtaskId);

        if (error) console.error("Error deleting subtask:", error);
    },

    searchTasks: async (query: string) => {
        try {
            const { data, error } = await supabase.functions.invoke('smart-search', {
                body: { query }
            });
            if (error) throw error;
            return data.tasks || [];
        } catch (e) {
            console.error("Smart Search failed:", e);
            return [];
        }
    },

    reindexTasks: async () => {
        const { tasks } = get();
        console.log("Re-indexing tasks...");

        // Fetch all tasks from DB to get current embedding state (optional, or just iterate store)
        // Let's iterate tasks in store, or we can fetch tasks where embedding is null

        // Using "Backfill strategy" from memory: iterate through records where embedding is null
        const { data: missingEmbeddingTasks } = await supabase
            .from('tasks')
            .select('id, title')
            .is('embedding', null);

        if (!missingEmbeddingTasks) return;

        for (const task of missingEmbeddingTasks) {
            try {
                const { data: embedData } = await supabase.functions.invoke('generate-embedding', {
                    body: { text: task.title }
                });
                if (embedData && embedData.embedding) {
                    await supabase
                        .from('tasks')
                        .update({ embedding: embedData.embedding })
                        .eq('id', task.id);
                }
            } catch (e) {
                console.error(`Failed to reindex task ${task.id}`, e);
            }
        }
        console.log("Re-indexing complete.");
        // Should we refresh tasks?
        get().fetchTasks();
    }

}));
