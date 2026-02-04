import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useTaskStore } from '../store/useTaskStore';
import { supabase } from '../lib/supabase';

export const Header: React.FC = () => {
    const { user, logout } = useTaskStore();
    const [avatarUrl, setAvatarUrl] = useState<string | null>(null);

    useEffect(() => {
        if (user) {
            getProfile();
        }
    }, [user]);

    const getProfile = async () => {
        const { data } = await supabase
            .from('profiles')
            .select('avatar_url')
            .eq('id', user?.id)
            .single();

        if (data) {
            setAvatarUrl(data.avatar_url);
        }
    };

    return (
        <header className="flex items-center justify-between whitespace-nowrap border-b border-solid border-b-[#f0f2f4] dark:border-b-[#2a3746] px-10 py-3">
            <div className="flex items-center gap-4 text-[#111418] dark:text-white">
                <div className="size-4">
                    <svg viewBox="0 0 48 48" fill="none" xmlns="http://www.w3.org/2000/svg">
                        <path d="M42.4379 44C42.4379 44 36.0744 33.9038 41.1692 24C46.8624 12.9336 42.2078 4 42.2078 4L7.0197 4C7.0197 4 11.6743 12.9336 5.98107 24C0.886326 33.9038 7.24987 44 7.24987 44H42.4379Z" fill="currentColor" />
                    </svg>
                </div>
                <h2 className="text-[#111418] dark:text-gray-200 text-lg font-bold leading-tight tracking-[-0.015em]">TaskFlow</h2>
            </div>
            <div className="flex flex-1 justify-end gap-8">
                <div className="flex items-center gap-4">
                    <Link to="/profile" className="flex items-center gap-2 hover:bg-gray-100 dark:hover:bg-gray-800 p-2 rounded-lg transition-colors group">
                        {avatarUrl ? (
                            <img src={avatarUrl} alt="Profile" className="w-8 h-8 rounded-full object-cover border border-gray-200" />
                        ) : (
                            <div className="w-8 h-8 rounded-full bg-gray-200 dark:bg-gray-700 flex items-center justify-center text-gray-400">
                                <span className="material-symbols-outlined text-sm">person</span>
                            </div>
                        )}
                        <span className="text-[#111418] dark:text-gray-200 text-sm font-medium hidden sm:block">Profile</span>
                    </Link>
                    <button
                        onClick={logout}
                        className="flex items-center gap-2 text-sm font-medium text-red-500 hover:text-red-700 transition-colors"
                    >
                        <span className="material-symbols-outlined text-lg">logout</span>
                        <span className="hidden sm:block">Log Out</span>
                    </button>
                </div>
            </div>
        </header>
    );
};
