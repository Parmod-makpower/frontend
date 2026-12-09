import { Navigate, Route, Routes } from 'react-router-dom';
import DocumentShell from './components/DocumentShell';
import OverviewPage from './pages/OverviewPage';
import DocumentsPage from './pages/DocumentsPage';
import UploadPage from './pages/UploadPage';
import DocumentDetailPage from './pages/DocumentDetailPage';
import SettingsPage from './pages/SettingsPage';
import './documents.css';

export default function DocumentsModule() {
  return (
    <Routes>
      <Route element={<DocumentShell />}>
        <Route index element={<OverviewPage />} />
        <Route path="list" element={<DocumentsPage />} />
        <Route path="upload" element={<UploadPage />} />
        <Route path="settings" element={<SettingsPage />} />
        <Route path=":id" element={<DocumentDetailPage />} />
        <Route path="*" element={<Navigate to="/documents" replace />} />
      </Route>
    </Routes>
  );
}
