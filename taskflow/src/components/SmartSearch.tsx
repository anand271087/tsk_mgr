import React, { useState } from 'react';
import { useTaskStore, type SearchResult } from '../store/useTaskStore';

export const SmartSearch: React.FC = () => {
    const { searchTasks, reindexTasks } = useTaskStore();
    const [query, setQuery] = useState('');
    const [results, setResults] = useState<SearchResult[]>([]);
    const [searching, setSearching] = useState(false);
    const [hasSearched, setHasSearched] = useState(false);
    const [isReindexing, setIsReindexing] = useState(false);

    const handleSearch = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!query.trim()) return;

        setSearching(true);
        setHasSearched(false);
        const data = await searchTasks(query);
        setResults(data);
        setSearching(false);
        setHasSearched(true);
    };

    const handleReindex = async () => {
        setIsReindexing(true);
        await reindexTasks();
        setIsReindexing(false);
    };

    return (
        <div className="bg-blue-50 dark:bg-blue-900/10 p-6 rounded-xl border border-blue-100 dark:border-blue-900/30 mb-8 shadow-sm relative group">
            {/* Hidden Re-index button for troubleshooting/backfill - shown on hover or if no results found maybe? 
                 Let's make it small in corner */}
            <button
                onClick={handleReindex}
                disabled={isReindexing}
                className="absolute top-2 right-2 text-[10px] text-blue-300 hover:text-blue-500 uppercase tracking-wide opacity-0 group-hover:opacity-100 transition-opacity"
                title="Regenerate embeddings for missing tasks"
            >
                {isReindexing ? 'Indexing...' : 'Re-index Embeddings'}
            </button>

            <form onSubmit={handleSearch} className="flex gap-4 items-center">
                <div className="relative flex-1">
                    <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-gray-400">
                        search
                    </span>
                    <input
                        type="text"
                        value={query}
                        onChange={(e) => setQuery(e.target.value)}
                        placeholder="Try 'Find tasks about party planning'..."
                        className="w-full pl-10 pr-4 py-3 rounded-lg border border-blue-200 dark:border-blue-800 bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition-shadow"
                    />
                </div>
                <button
                    type="submit"
                    disabled={searching}
                    className="bg-blue-600 hover:bg-blue-700 text-white font-medium px-6 py-3 rounded-lg shadow-sm transition-colors flex items-center gap-2 disabled:bg-blue-400 whitespace-nowrap"
                >
                    {searching ? (
                        <span className="material-symbols-outlined animate-spin">refresh</span>
                    ) : (
                        <span className="material-symbols-outlined">auto_awesome</span>
                    )}
                    Smart Search
                </button>
            </form>

            {hasSearched && (
                <div className="mt-4">
                    {results.length > 0 ? (
                        <div className="flex flex-col gap-2">
                            <h4 className="text-sm font-semibold text-blue-800 dark:text-blue-300 mb-2">Top Results</h4>
                            {results.map((task) => (
                                <div key={task.id} className="bg-white dark:bg-gray-800 p-3 rounded-lg border border-gray-100 dark:border-gray-700 flex justify-between items-center shadow-sm">
                                    <span className="text-gray-800 dark:text-gray-200 font-medium">{task.title}</span>
                                    <span className="text-xs text-blue-600 dark:text-blue-400 font-mono bg-blue-50 dark:bg-blue-900/30 px-2 py-1 rounded">
                                        {Math.round(task.similarity * 100)}% Match
                                    </span>
                                </div>
                            ))}
                        </div>
                    ) : (
                        <div className="text-center py-2">
                            <p className="text-sm text-gray-500 italic mb-2">No similar tasks found matching your criteria.</p>
                            <button
                                onClick={handleReindex}
                                disabled={isReindexing}
                                className="text-xs text-blue-500 hover:underline"
                            >
                                {isReindexing ? 'Indexing missing tasks...' : 'Run Re-index to fix missing embeddings'}
                            </button>
                        </div>
                    )}
                </div>
            )}
        </div>
    );
};
