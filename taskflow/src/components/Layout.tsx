import React from 'react';

interface LayoutProps {
    children: React.ReactNode;
}

export const Layout: React.FC<LayoutProps> = ({ children }) => {
    return (
        <div className="bg-background-light dark:bg-background-dark font-display min-h-screen transition-colors duration-200">
            <div className="relative flex min-h-screen w-full flex-col group/design-root overflow-x-hidden">
                {children}
                <footer className="text-center py-6 text-gray-400 dark:text-gray-600 text-sm">
                    © 2024 TaskFlow Manager. Minimalist Design.
                </footer>
            </div>
        </div>
    );
};
