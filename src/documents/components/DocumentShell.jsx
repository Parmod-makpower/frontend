import { NavLink, Outlet, useNavigate, Navigate, useLocation } from 'react-router-dom';
import { ArrowLeft, Files, LayoutDashboard, Plus, Settings2, ShieldCheck } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useDocumentDashboard } from '../hooks/useDocuments';
const nav = [{to:'/documents',label:'Overview',icon:LayoutDashboard,end:true},{to:'/documents/list',label:'All documents',icon:Files},{to:'/documents/upload',label:'Upload document',icon:Plus}];
export default function DocumentShell(){
 const {user}=useAuth(); const navigate=useNavigate(); const location=useLocation(); const role=user?.role?.toUpperCase(); const {data:capabilities,isLoading}=useDocumentDashboard();
 const canManage=role==='ADMIN'||capabilities?.can_manage_settings===true; const canUpload=role==='ADMIN'||capabilities?.can_upload_documents===true;
 if(location.pathname==='/documents/settings'&&!isLoading&&!canManage)return <Navigate to="/documents" replace/>;
 if(location.pathname==='/documents/upload'&&!isLoading&&!canUpload)return <Navigate to="/documents" replace/>;
 const workspaceLinks=canUpload?nav:nav.filter(n=>n.to!=='/documents/upload'); const roleLinks=workspaceLinks.map(n=>n.to==='/documents/list'&&!(capabilities?.is_admin||capabilities?.is_account_member)?{...n,label:'My documents'}:n); const links=canManage?[...roleLinks,{to:'/documents/settings',label:'Team & policies',icon:Settings2}]:roleLinks;
 return <div className="doc-app"><aside className="doc-sidebar"><button className="doc-back" onClick={()=>navigate('/home')}><ArrowLeft size={16}/> Back to Makpower</button><div className="doc-brand"><div className="doc-brand-icon"><Files size={20}/></div><div><b>Documents</b><span>Management workspace</span></div></div><div className="doc-nav-label">WORKSPACE</div>{links.map(n=><NavLink key={n.to} to={n.to} end={n.end} className={({isActive})=>'doc-nav '+(isActive?'active':'')}><n.icon size={17}/>{n.label}</NavLink>)}
 <div className="doc-sidebar-bottom"><ShieldCheck size={17}/><div><b>Private document storage</b><span>Access controlled by your account</span></div></div></aside>
 <main className="doc-main"><header className="doc-topbar"><div className="doc-mobile-brand"><Files size={18}/> Documents</div><div className="doc-top-user"><span>{user?.name || user?.user_id || 'User'}</span><i>{(user?.name || 'U').slice(0,1).toUpperCase()}</i></div></header><div className="doc-content"><Outlet/></div></main>
 <nav className="doc-mobile-nav">{links.map(n=><NavLink key={n.to} to={n.to} end={n.end} className={({isActive})=>isActive?'active':''}><n.icon size={19}/><span>{n.label==='Upload document'?'Upload':n.label==='All documents'?'Documents':n.label==='Team & policies'?'Settings':'Home'}</span></NavLink>)}</nav></div>
}
