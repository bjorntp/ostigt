import { Route, Routes } from 'react-router';
import { Layout } from './components/Layout';
import { RequireAuth } from './components/RequireAuth';
import { CheeseDetailPage } from './pages/CheeseDetailPage';
import { CheeseFormPage } from './pages/CheeseFormPage';
import { CheeseListPage } from './pages/CheeseListPage';
import { LoginPage } from './pages/LoginPage';
import { NotFoundPage } from './pages/NotFoundPage';

export function App() {
  return (
    <Routes>
      <Route path="/login" element={<LoginPage />} />
      <Route
        element={
          <RequireAuth>
            <Layout />
          </RequireAuth>
        }
      >
        <Route index element={<CheeseListPage />} />
        <Route path="cheeses/new" element={<CheeseFormPage />} />
        <Route path="cheeses/:id" element={<CheeseDetailPage />} />
        <Route path="cheeses/:id/edit" element={<CheeseFormPage />} />
        <Route path="*" element={<NotFoundPage />} />
      </Route>
    </Routes>
  );
}
