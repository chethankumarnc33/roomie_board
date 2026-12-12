import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import AppLayout from './components/layout/AppLayout';
import { BoardProvider } from './context/BoardContext';
import DashboardPage from './pages/DashboardPage';
import GroceriesPage from './pages/GroceriesPage';
import TasksPage from './pages/TasksPage';

function App() {
  return (
    <BoardProvider>
      <BrowserRouter>
        <Routes>
          <Route element={<AppLayout />}>
            <Route path="/" element={<DashboardPage />} />
            <Route path="/tasks" element={<TasksPage />} />
            <Route path="/groceries" element={<GroceriesPage />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Route>
        </Routes>
      </BrowserRouter>
    </BoardProvider>
  );
}

export default App;
