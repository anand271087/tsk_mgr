import React, { useState, useEffect } from 'react';
import { useTaskStore } from '../store/useTaskStore';
import { supabase } from '../lib/supabase';
import { Link } from 'react-router-dom';

export const Profile: React.FC = () => {
    const { user } = useTaskStore();
    const [avatarUrl, setAvatarUrl] = useState<string | null>(null);
    const [uploading, setUploading] = useState(false);
    const [message, setMessage] = useState('');

    useEffect(() => {
        if (user) {
            getProfile();
        }
    }, [user]);

    const getProfile = async () => {
        try {
            const { data, error } = await supabase
                .from('profiles')
                .select('avatar_url')
                .eq('id', user?.id)
                .single();

            if (error) {
                console.warn('Error loading user profile:', error);
            } else if (data) {
                setAvatarUrl(data.avatar_url);
            }
        } catch (error) {
            console.error('Error loading user data:', error);
        }
    };

    const uploadAvatar = async (event: React.ChangeEvent<HTMLInputElement>) => {
        try {
            setUploading(true);
            setMessage('');

            if (!event.target.files || event.target.files.length === 0) {
                throw new Error('You must select an image to upload.');
            }

            const file = event.target.files[0];
            const fileExt = file.name.split('.').pop();
            const fileName = `${user?.id}/${Math.random()}.${fileExt}`;
            const filePath = `${fileName}`;

            const { error: uploadError } = await supabase.storage
                .from('profile-pictures')
                .upload(filePath, file);

            if (uploadError) {
                throw uploadError;
            }

            const { data } = supabase.storage.from('profile-pictures').getPublicUrl(filePath);

            const { error: updateError } = await supabase
                .from('profiles')
                .upsert({ id: user?.id, avatar_url: data.publicUrl, updated_at: new Date() });

            if (updateError) {
                throw updateError;
            }

            setAvatarUrl(data.publicUrl);
            setMessage('Profile updated!');
        } catch (error: any) {
            console.error("Upload error:", error);
            setMessage('Error uploading image: ' + error.message);
        } finally {
            setUploading(false);
        }
    };

    return (
        <div className="flex flex-col items-center justify-center min-h-[60vh]">
            <div className="w-full max-w-md bg-white dark:bg-[#101922] rounded-xl shadow-lg border border-gray-200 dark:border-gray-800 p-8 flex flex-col items-center gap-6">
                <h2 className="text-2xl font-bold text-gray-900 dark:text-white">Profile</h2>

                <div className="relative group">
                    {avatarUrl ? (
                        <img
                            src={avatarUrl}
                            alt="Avatar"
                            className="w-32 h-32 rounded-full object-cover border-4 border-primary/20"
                        />
                    ) : (
                        <div className="w-32 h-32 rounded-full bg-gray-200 dark:bg-gray-700 flex items-center justify-center text-gray-400">
                            <span className="material-symbols-outlined text-6xl">person</span>
                        </div>
                    )}
                </div>

                <div className="w-full">
                    <label
                        htmlFor="single"
                        className={`flex w-full cursor-pointer items-center justify-center overflow-hidden rounded-lg h-12 px-5 ${uploading ? 'bg-gray-400' : 'bg-primary hover:bg-primary/90'} text-white text-base font-bold transition-colors`}
                    >
                        {uploading ? 'Uploading ...' : 'Upload Profile Picture'}
                    </label>
                    <input
                        style={{ visibility: 'hidden', position: 'absolute' }}
                        type="file"
                        id="single"
                        accept="image/*"
                        onChange={uploadAvatar}
                        disabled={uploading}
                    />
                </div>

                {message && (
                    <p className={`text-sm ${message.includes('Error') ? 'text-red-500' : 'text-green-500'}`}>
                        {message}
                    </p>
                )}

                <div className="w-full border-t border-gray-200 dark:border-gray-800 pt-4 mt-2">
                    <Link to="/" className="flex items-center justify-center gap-2 text-gray-600 dark:text-gray-400 hover:text-primary transition-colors text-sm font-medium">
                        <span className="material-symbols-outlined">arrow_back</span>
                        Back to Dashboard
                    </Link>
                </div>
            </div>
        </div>
    );
};
