import { useNavigate } from 'react-router-dom';
import { ArrowUpRight, FileCheck2, Files, FolderClock, Plus, UploadCloud, Archive, RefreshCw } from 'lucide-react';
import { useDocumentDashboard } from '../hooks/useDocuments';
const names={SALES:'Sales',PURCHASE:'Purchase',REWORK:'Rework',REJECTION:'Rejection',RETURN:'Return',OTHER:'Other'};
const tones=['blue','green','amber','violet'];
export default function OverviewPage(){
 const {data,isLoading,error,refetch}=useDocumentDashboard();const go=useNavigate();
 const metrics=[['Total documents',data?.total_documents??0,Files],['Uploaded today',data?.today_uploads??0,FileCheck2],['Draft documents',data?.draft_documents??0,FolderClock],['Archived',data?.archived_documents??0,Archive]];
 const max=Math.max(1,...(data?.by_type||[]).map(x=>x.count));
 return <><div className="doc-page-head"><div><div className="doc-eyebrow">DOCUMENT CONTROL CENTER</div><h1>Document overview</h1><p>Company bills and supporting documents in one secure workspace.</p></div>{data?.can_upload_documents&&<button className="doc-primary" onClick={()=>go('/documents/upload')}><Plus size={17}/> Upload document</button>}</div>
 {error&&<div className="doc-alert error">Unable to load dashboard. {error.message} <button onClick={()=>refetch()}>Retry</button></div>}
 <div className="doc-metrics">{metrics.map(([label,value,Icon],i)=><div className={`doc-metric doc-metric-${tones[i]}`} key={label}><div className="doc-metric-icon"><Icon size={19}/></div><span>{label}</span><strong>{isLoading?<RefreshCw className="spin" size={19}/>:value}</strong><small>{['All records in your access scope','New records added today','Incomplete or interrupted uploads','Hidden from the active library'][i]}</small></div>)}</div>
 <div className="doc-dashboard-grid"><section className="doc-card doc-chart-card"><div className="doc-section-head"><div><h2>Documents by department</h2><p>Distribution of records across teams</p></div><button className="doc-link-btn" onClick={()=>go('/documents/list')}>View records <ArrowUpRight size={15}/></button></div>
 {isLoading?<div className="doc-empty"><RefreshCw className="spin"/> Loading statistics…</div>:<div className="doc-bars">{Object.entries(names).map(([key,label],i)=>{const count=data?.by_type?.find(x=>x.document_type===key)?.count||0;return <button className="doc-bar-row" key={key} onClick={()=>go(`/documents/list?team=${key}`)}><span>{label}</span><div className="doc-bar-track"><i className={`bar-tone-${i}`} style={{width:`${count/max*100}%`}}/></div><b>{count}</b></button>})}</div>}</section>
 {data?.can_upload_documents&&<aside className="doc-card doc-quick-card"><div className="doc-quick-icon"><UploadCloud size={22}/></div><h2>Quick upload</h2><p>Capture a bill using your phone camera. Multiple pages stay together as one document.</p><button className="doc-primary" onClick={()=>go('/documents/upload')}>Start uploading <ArrowUpRight size={15}/></button><div className="doc-quick-note"><FileCheck2 size={15}/> One optimized WebP per page</div></aside>}</div>
 <div className="doc-upload-banner"><div className="doc-upload-art"><Files size={26}/></div><div><b>Find an existing document</b><p>Search by document ID, employee, department or bill date.</p></div><button onClick={()=>go('/documents/list')}>Open document library <ArrowUpRight size={15}/></button></div>
 </>;
}
