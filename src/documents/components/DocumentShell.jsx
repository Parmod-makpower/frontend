import { NavLink, Outlet, useNavigate, Navigate, useLocation } from 'react-router-dom';
import { ArrowLeft, Files, LayoutDashboard, Plus, Settings2, ShieldCheck, Camera } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useDocumentDashboard } from '../hooks/useDocuments';


const nav = [
  { to: '/documents', label: 'Overview', mobileLabel: 'Overview', icon: LayoutDashboard, end: true },
  { to: '/documents/list', label: 'All documents', mobileLabel: 'Gallery', icon: Files },
  { to: '/documents/upload', label: 'Upload document', mobileLabel: 'Scan', icon: Camera },
];

export default function DocumentShell() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const role = user?.role?.toUpperCase();
  const { data: capabilities, isLoading } = useDocumentDashboard();

  const canManage = role === 'ADMIN' || capabilities?.can_manage_settings === true;
  const canUpload = role === 'ADMIN' || capabilities?.can_upload_documents === true;

  if (location.pathname === '/documents/settings' && !isLoading && !canManage) {
    return <Navigate to="/documents" replace />;
  }
  if (location.pathname === '/documents/upload' && !isLoading && !canUpload) {
    return <Navigate to="/documents" replace />;
  }

  const workspaceLinks = canUpload ? nav : nav.filter((n) => n.to !== '/documents/upload');
  const roleLinks = workspaceLinks.map((n) =>
    n.to === '/documents/list' && !(capabilities?.is_admin || capabilities?.is_account_member)
      ? { ...n, label: 'My documents' }
      : n
  );
  const links = canManage
    ? [...roleLinks, { to: '/documents/settings', label: 'Team & policies', mobileLabel: 'Settings', icon: Settings2 }]
    : roleLinks;

  return (
    <div className=" text-slate-800 flex flex-col lg:flex-row font-sans antialiased selection:bg-blue-100 selection:text-blue-900">
     
     <main className="flex-1 w-full  mx-auto px-3.5 sm:px-6 sm:pt-0 pt-[80px]">
          <Outlet />
        </main>
    </div>
  );
}
