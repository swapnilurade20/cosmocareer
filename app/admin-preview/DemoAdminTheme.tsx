"use client";
import {useEffect,useState,type ReactNode} from "react";

export default function DemoAdminTheme({children}:{children:ReactNode}){
 const [theme,setTheme]=useState<"light"|"dark">("light");
 const [ready,setReady]=useState(false);
 useEffect(()=>{
  try{
   const saved=localStorage.getItem("cosmocareer-admin-demo-theme");
   if(saved==="dark"||saved==="light")setTheme(saved);
  }catch{}
  setReady(true);
 },[]);
 function toggle(){
  const next=theme==="light"?"dark":"light";
  setTheme(next);
  try{localStorage.setItem("cosmocareer-admin-demo-theme",next)}catch{}
 }
 return <div data-admin-demo-theme={theme} style={{position:"relative",isolation:"isolate",minHeight:"75vh",background:theme==="dark"?"#0b1220":"#f4f6fb",color:theme==="dark"?"#e7ecf5":"#18233c"}}>
  <button type="button" onClick={toggle} aria-label={theme==="light"?"Switch to dark mode":"Switch to light mode"} style={{position:"absolute",right:18,top:12,zIndex:20,border:"1px solid "+(theme==="dark"?"#46536a":"#d8deea"),borderRadius:999,padding:"10px 15px",background:theme==="dark"?"#202c40":"#fff",color:theme==="dark"?"#f8fafc":"#18233c",fontWeight:750,fontSize:13,boxShadow:"0 5px 18px rgba(15,23,42,.14)",cursor:"pointer"}}>{ready?(theme==="light"?"☾ Dark mode":"☀ Light mode"):"Theme"}</button>
  {children}
  <style jsx global>{`
   [data-admin-demo-theme="dark"]{color-scheme:dark;background:#0b1220!important;color:#e7ecf5!important}
   [data-admin-demo-theme="dark"] main,
   [data-admin-demo-theme="dark"] .admin-preview-metrics>div,
   [data-admin-demo-theme="dark"] .admin-dashboard-page,
   [data-admin-demo-theme="dark"] .admin-dashboard-shell{background:#0b1220!important;color:#e7ecf5!important}
   [data-admin-demo-theme="dark"] article,
   [data-admin-demo-theme="dark"] section>div,
   [data-admin-demo-theme="dark"] .card,
   [data-admin-demo-theme="dark"] form,
   [data-admin-demo-theme="dark"] .admin-metric,
   [data-admin-demo-theme="dark"] .admin-overview-panel,
   [data-admin-demo-theme="dark"] .admin-content-card,
   [data-admin-demo-theme="dark"] .admin-students-card,
   [data-admin-demo-theme="dark"] .admin-student-detail,
   [data-admin-demo-theme="dark"] .admin-student-detail-grid>div,
   [data-admin-demo-theme="dark"] .admin-student-record,
   [data-admin-demo-theme="dark"] .dashboard-quick-start,
   [data-admin-demo-theme="dark"] .dashboard-quick-action,
   [data-admin-demo-theme="dark"] .classroom-section,
   [data-admin-demo-theme="dark"] .classroom-sidebar,
   [data-admin-demo-theme="dark"] .classroom-player,
   [data-admin-demo-theme="dark"] .classroom-notes{background:#172235!important;color:#e7ecf5!important;border-color:#334258!important}
   [data-admin-demo-theme="dark"] h1,
   [data-admin-demo-theme="dark"] h2,
   [data-admin-demo-theme="dark"] h3,
   [data-admin-demo-theme="dark"] h4,
   [data-admin-demo-theme="dark"] h5,
   [data-admin-demo-theme="dark"] h6,
   [data-admin-demo-theme="dark"] b,
   [data-admin-demo-theme="dark"] strong,
   [data-admin-demo-theme="dark"] label,
   [data-admin-demo-theme="dark"] td,
   [data-admin-demo-theme="dark"] th,
   [data-admin-demo-theme="dark"] li,
   [data-admin-demo-theme="dark"] dt,
   [data-admin-demo-theme="dark"] dd,
   [data-admin-demo-theme="dark"] legend,
   [data-admin-demo-theme="dark"] summary{color:#e7ecf5!important}
   [data-admin-demo-theme="dark"] .admin-preview-metrics>div>b{color:#f1f5fb!important}
   [data-admin-demo-theme="dark"] .admin-preview-metrics>div>p{color:#cbd5e1!important}
   [data-admin-demo-theme="dark"] p,
   [data-admin-demo-theme="dark"] small,
   [data-admin-demo-theme="dark"] .muted,
   [data-admin-demo-theme="dark"] .admin-metric p,
   [data-admin-demo-theme="dark"] .admin-metric small,
   [data-admin-demo-theme="dark"] .admin-overview-panel p,
   [data-admin-demo-theme="dark"] .admin-list-heading p,
   [data-admin-demo-theme="dark"] .admin-student-record span,
   [data-admin-demo-theme="dark"] .admin-student-record p,
   [data-admin-demo-theme="dark"] .classroom-description,
   [data-admin-demo-theme="dark"] .classroom-notes-content{color:#b8c5d8!important}
   [data-admin-demo-theme="dark"] a{color:#b8b1ff}
   [data-admin-demo-theme="dark"] button:not([aria-label="Switch to dark mode"]):not([aria-label="Switch to light mode"]){color:inherit}
   [data-admin-demo-theme="dark"] input,
   [data-admin-demo-theme="dark"] select,
   [data-admin-demo-theme="dark"] textarea,
   [data-admin-demo-theme="dark"] option,
   [data-admin-demo-theme="dark"] .admin-search{background:#111c2d!important;color:#f1f5fb!important;border-color:#46556c!important}
   [data-admin-demo-theme="dark"] input::placeholder,
   [data-admin-demo-theme="dark"] textarea::placeholder{color:#91a0b6!important;opacity:1}
   [data-admin-demo-theme="dark"] table{background:#172235!important;color:#e7ecf5!important;border-color:#334258!important}
   [data-admin-demo-theme="dark"] th{background:#1d2b40!important;color:#cbd5e1!important}
   [data-admin-demo-theme="dark"] td{background:transparent!important;color:#dce5f1!important;border-color:#334258!important}
   [data-admin-demo-theme="dark"] tr{border-color:#334258!important}
   [data-admin-demo-theme="dark"] .admin-dashboard-page .card{background:#172235!important;border-color:#334258!important}
   [data-admin-demo-theme="dark"] .admin-tabs{background:#172235!important;border-color:#334258!important}
   [data-admin-demo-theme="dark"] .admin-tabs button{color:#c2cde0!important}
   [data-admin-demo-theme="dark"] .admin-tabs button.is-active{background:#393568!important;color:#fff!important}
   [data-admin-demo-theme="dark"] .admin-students-table th{background:#1d2b40!important;color:#cbd5e1!important}
   [data-admin-demo-theme="dark"] .admin-students-table td{color:#dce5f1!important;border-color:#334258!important}
   [data-admin-demo-theme="dark"] .admin-student-status.active{background:#153b2d!important;color:#86efac!important}
   [data-admin-demo-theme="dark"] .admin-student-status.inactive{background:#482323!important;color:#fca5a5!important}
   [data-admin-demo-theme="dark"] .btn:not(.primary){background:#26344a!important;color:#e7ecf5!important;border-color:#46556c!important}
   [data-admin-demo-theme="dark"] .btn.primary{background:#6257e8!important;color:#fff!important}
   [data-admin-demo-theme="dark"] .admin-topbar{color:#fff!important}
   [data-admin-demo-theme="dark"] .admin-topbar h1,
   [data-admin-demo-theme="dark"] .admin-topbar p,
   [data-admin-demo-theme="dark"] .admin-topbar .muted,
   [data-admin-demo-theme="dark"] .admin-topbar a{color:#fff!important}
   [data-admin-demo-theme="dark"] .admin-dashboard-page svg{color:inherit}
   [data-admin-demo-theme="dark"] ::selection{background:#6257e8;color:#fff}
  `}</style>
 </div>;
}
