import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Layout } from './components/Layout';
import { Header } from './components/Header';
import { TaskList } from './components/TaskList';
import { NewTaskInput } from './components/NewTaskInput';
import { Login } from './pages/Login';
import { Signup } from './pages/Signup';
import { Profile } from './pages/Profile';
import { ProtectedRoute } from './components/ProtectedRoute';
import { useTaskStore } from './store/useTaskStore';
import { supabase } from './lib/supabase';

function Dashboard() {
  const { logout } = useTaskStore();

  return (
    <Layout>
      <Header />
      <main className="flex-1 flex justify-center py-10 px-4 md:px-0">
        <div className="layout-content-container flex flex-col w-full max-w-[640px] bg-white dark:bg-[#1a222c] rounded-xl shadow-lg p-6 md:p-10">
          <div className="flex flex-wrap justify-between gap-3 mb-8">
            <h1 className="text-[#111418] dark:text-white text-4xl font-black leading-tight tracking-[-0.033em]">
              Your Tasks
            </h1>
          </div>

          <TaskList />

          <hr className="border-[#e5e7eb] dark:border-[#2d3748] mb-8" />

          <NewTaskInput />

          <div className="mt-auto pt-4 border-t border-[#e5e7eb] dark:border-[#2d3748] flex justify-center">
            <button
              onClick={logout}
              className="flex items-center gap-2 text-gray-500 dark:text-gray-400 hover:text-red-500 dark:hover:text-red-400 font-medium transition-colors p-2 rounded-lg"
            >
              <span className="material-symbols-outlined">logout</span>
              <span>Logout</span>
            </button>
          </div>
        </div>
      </main>
    </Layout>
  );
}

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route path="/signup" element={<Signup />} />
        <Route
          path="/"
          element={
            <ProtectedRoute>
              <Layout>
                <Header />
                <TaskList />
                <NewTaskInput />
              </Layout>
            </ProtectedRoute>
          }
        />
        <Route
          path="/profile"
          element={
            <ProtectedRoute>
              <Layout>
                <Header />
                <Profile />
              </Layout>
            </ProtectedRoute>
          }
        />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
