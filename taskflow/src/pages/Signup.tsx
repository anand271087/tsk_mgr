import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { supabase } from '../lib/supabase';
import { Layout } from '../components/Layout';
import { useTaskStore } from '../store/useTaskStore';

export const Signup: React.FC = () => {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const navigate = useNavigate();
    const setUser = useTaskStore((state) => state.setUser);

    const handleSignup = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        setError(null);

        const { data, error } = await supabase.auth.signUp({
            email,
            password,
        });

        if (error) {
            setError(error.message);
            setLoading(false);
        } else {
            // Immediate login handling since email confirmation is disabled per project memory
            if (data.session) {
                setUser(data.user);
                navigate('/');
            } else {
                // Fallback if session isn't immediately created (shouldn't happen with disabled confirm)
                setError("Signup successful. Please log in.");
                navigate('/login');
            }
        }
    };

    return (
        <Layout>
            <div className="flex-1 flex justify-center items-center py-10 px-4">
                <div className="flex flex-col w-full max-w-[480px] bg-white dark:bg-[#1a222c] rounded-xl shadow-lg p-6 md:p-10">
                    <div className="flex items-center justify-center gap-4 text-primary mb-8">
                        <span className="material-symbols-outlined text-4xl">task_alt</span>
                        <h2 className="text-[#111418] dark:text-white text-2xl font-bold">TaskFlow</h2>
                    </div>

                    <h1 className="text-[#111418] dark:text-white text-3xl font-black mb-6 text-center">Create Account</h1>

                    {error && (
                        <div className="bg-red-50 dark:bg-red-900/20 text-red-600 dark:text-red-400 p-3 rounded-lg mb-4 text-sm text-center">
                            {error}
                        </div>
                    )}

                    <form onSubmit={handleSignup} className="flex flex-col gap-4">
                        <label className="flex flex-col gap-2">
                            <span className="text-[#111418] dark:text-gray-200 font-semibold">Email</span>
                            <input
                                type="email"
                                required
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                className="form-input rounded-lg border border-[#dbe0e6] dark:border-[#4a5568] bg-white dark:bg-[#101922] p-4 text-[#111418] dark:text-white focus:ring-2 focus:ring-primary/50 outline-none"
                                placeholder="you@example.com"
                            />
                        </label>
                        <label className="flex flex-col gap-2">
                            <span className="text-[#111418] dark:text-gray-200 font-semibold">Password</span>
                            <input
                                type="password"
                                required
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                className="form-input rounded-lg border border-[#dbe0e6] dark:border-[#4a5568] bg-white dark:bg-[#101922] p-4 text-[#111418] dark:text-white focus:ring-2 focus:ring-primary/50 outline-none"
                                placeholder="••••••••"
                                minLength={6}
                            />
                        </label>

                        <button
                            type="submit"
                            disabled={loading}
                            className="mt-4 bg-primary hover:bg-primary/90 text-white font-bold py-4 rounded-lg shadow-md transition-all active:scale-[0.98] disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                            {loading ? 'Creating account...' : 'Sign Up'}
                        </button>
                    </form>

                    <p className="mt-8 text-center text-gray-500 dark:text-gray-400">
                        Already have an account?{' '}
                        <Link to="/login" className="text-primary hover:underline font-semibold">
                            Log In
                        </Link>
                    </p>
                </div>
            </div>
        </Layout>
    );
};
