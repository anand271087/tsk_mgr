import { Layout } from './components/Layout';
import { Header } from './components/Header';
import { TaskBoard } from './components/TaskBoard';

function App() {
  return (
    <Layout>
      <Header />
      <TaskBoard />
    </Layout>
  );
}

export default App;
