'use client';

import * as XLSX from 'xlsx';

// Quarterly progress tracking for QIR items a line (สายงาน) already selected via
// /qir-line-form. The selection itself (ownGroups + the dept proposals it picked)
// lives in window.QLF_STORE / window.QLF_DEPT_SUBMISSIONS — this file only adds the
// ONGOING quarterly progress layer on top of that already-confirmed selection, plus
// its own localStorage-backed draft/submit store (same pattern as qlf-store.jsx).
// Shared (not page-local) because both /qir-line-overview's "รายงานรายไตรมาส" tab and
// its detail modal need this data layer.

const QIR_QUARTERLY_YEAR='2568'; // the most recently fully-submitted selection to track
const QIR_QUARTERLY_QUARTERS=[
  {key:'q1',index:0,label:'ไตรมาส 1',range:'ต.ค.-ธ.ค. 2568'},
  {key:'q2',index:1,label:'ไตรมาส 2',range:'ม.ค.-มี.ค. 2569'},
  {key:'q3',index:2,label:'ไตรมาส 3',range:'เม.ย.-มิ.ย. 2569'},
  {key:'q4',index:3,label:'ไตรมาส 4',range:'ก.ค.-ก.ย. 2569',isCurrent:true}
];
const QIR_QUARTERLY_APPROVER={name:'ปราณี มั่นคง',empId:'470915',ext:'9501',position:'ผู้ช่วยผู้ว่าการดิจิทัลและการสื่อสาร (ดิจิทัล)'};

// Deterministic mock progress curves (cumulative % at the end of each quarter) — picked
// per activity so some finish early (locked at 100 going forward) and some are still
// catching up by the current quarter, same texture as the reference mockup.
const QQ_CURVES=[
  [30,60,100,100],
  [25,55,80,100],
  [0,40,75,100],
  [50,100,100,100],
  [20,45,70,95],
  [35,65,90,100]
];
function qqCurveFor(seed){return QQ_CURVES[seed%QQ_CURVES.length];}

// scope 'line' = สายงาน ติดตามทั้ง QIR ของตัวเองและข้อเสนอที่คัดเลือกมาจากฝ่ายในสังกัด
// scope 'zone' = เขต ติดตามเฉพาะ QIR ของเขตเอง (ข้อเสนอของฝ่าย/กองในเขตไม่เข้ามาที่ตารางนี้)
// key ของ scope line คงรูปเดิมไว้ ('own-'/'dept-') เพื่อไม่ให้ข้อมูลที่ seed ไว้แล้วหลุด
function qqScopeName(scope){return scope==='zone'?window.QLF_ZONE_NAME:window.QLF_LINE_NAME;}
function qqBuildProcesses(scope){
  const sc=scope==='zone'?'zone':'line';
  const stored=window.QLF_STORE.get(QIR_QUARTERLY_YEAR,sc);
  const prefix=sc==='zone'?'zone-':'';
  const list=[];
  (stored&&stored.ownGroups||[]).forEach((g,gi)=>{
    list.push({
      key:prefix+'own-'+g.id,
      group:qqScopeName(sc),
      isOwn:true,
      title:g.proposal,
      processKey:g.processKey,
      activities:g.rows.map((r,ri)=>({id:r.id,name:r.activity,weight:r.weight,curve:qqCurveFor(gi*7+ri*3)}))
    });
  });
  if(sc==='zone')return list;
  const selectedIds=(stored&&stored.selectedIds)||[];
  let di=0;
  (window.QLF_DEPT_SUBMISSIONS||[]).forEach(sub=>{
    sub.proposals.filter(p=>selectedIds.includes(p.id)).forEach(p=>{
      list.push({
        key:'dept-'+p.id,
        group:sub.dept,
        isOwn:false,
        title:p.proposal,
        processKey:p.processKey,
        activities:p.activities.map((a,ai)=>({id:p.id+'-'+ai,name:a.name,weight:a.weight,curve:qqCurveFor((di+1)*5+ai*2)}))
      });
      di++;
    });
  });
  return list;
}

// ความคืบหน้าสะสมของกิจกรรมที่ปลายไตรมาสนั้น ใช้เป็นค่าตั้งต้นและเกณฑ์ว่าห้ามถอยหลัง
// (เดิมมี qqIsLocked ไว้ล็อกไตรมาสที่ไตรมาสก่อนถึง 100% แล้ว — เอาออกเพราะต้องกรอกเองได้ทุกไตรมาส)
function qqValueAt(activity,qIndex){return activity.curve[qIndex];}
function qqWeightedTotal(activity,qIndex){return activity.weight*qqValueAt(activity,qIndex)/100;}
function qqProcessTotal(process,qIndex){
  return Math.round(process.activities.reduce((s,a)=>s+qqWeightedTotal(a,qIndex),0));
}

function qqKey(year){return 'qq_quarterly_'+year;}
function qqGetAll(year){try{const raw=localStorage.getItem(qqKey(year));return raw?JSON.parse(raw):{};}catch(e){return {};}}
function qqNow(){
  const d=new Date();
  const p=n=>String(n).padStart(2,'0');
  return p(d.getDate())+'/'+p(d.getMonth()+1)+'/'+(d.getFullYear()+543)+' '+p(d.getHours())+':'+p(d.getMinutes());
}
// Per (process, quarter) saved record: {status:'draft'|'submitted', values:{activityId:number},
// narrative, effectiveness:{before,after,gain} (q4 only), reportedBy, reportedAt, approvedBy, approvedAt}
function qqGet(year,processKey,quarterKey){
  const all=qqGetAll(year);
  return (all[processKey]&&all[processKey][quarterKey])||null;
}
function qqSave(year,processKey,quarterKey,record){
  const all=qqGetAll(year);
  all[processKey]=all[processKey]||{};
  all[processKey][quarterKey]=record;
  try{localStorage.setItem(qqKey(year),JSON.stringify(all));}catch(e){}
  return record;
}

// Seeds ไตรมาส 1-3 as already-reported history for every process, so the overview has
// real-looking data to show and the current quarter's form has a "ไตรมาสก่อน" baseline.
// Guarded per PROCESS (not per year) — a process that already has any saved record is
// left alone, but a process added to the mock data later (a new dept proposal, a new
// own QIR group picked in a later selection round) still gets its history backfilled
// instead of silently showing "ยังไม่ถึงรอบ" forever just because other processes in
// the same year already had data when this last ran.
function qqSeedHistory(){
  try{
    const processes=qqBuildProcesses('line').concat(qqBuildProcesses('zone'));
    const all=qqGetAll(QIR_QUARTERLY_YEAR);
    processes.forEach((p,pi)=>{
      if(all[p.key])return;
      [0,1,2].forEach(qIndex=>{
        const q=QIR_QUARTERLY_QUARTERS[qIndex];
        const values={};
        p.activities.forEach(a=>{values[a.id]=qqValueAt(a,qIndex);});
        const narrative='ดำเนินการตามแผนงาน'+q.label+'ตามที่กำหนดไว้ ไม่มีประเด็นติดขัด';
        const by=window.LF_CURRENT_USER?window.LF_CURRENT_USER.name:'-';
        qqSave(QIR_QUARTERLY_YEAR,p.key,q.key,{
          status:'submitted',values,narrative,
          effectiveness:null,
          reportedBy:by,reportedAt:q.range,
          // ประวัติตั้งต้นของรอบที่ปิดไปแล้ว: บรรทัดเดียวคือตอนยืนยันรายงานครั้งแรก
          history:[{action:'ยืนยันการรายงาน',by,at:q.range,
            changes:p.activities.map(a=>({label:a.name,from:'',to:values[a.id]+'%'}))
              .concat([{label:'รายละเอียดผลการดำเนินงาน',from:'',to:narrative}])}],
          approvedBy:QIR_QUARTERLY_APPROVER.name,approvedAt:q.range
        });
      });
    });
  }catch(e){}
}

// One row per (process, quarter) — the flat shape reads better in a spreadsheet than
// trying to reproduce the overview grid's own layout.
function qqExportExcel(processes,quarters){
  const rows=[];
  processes.forEach(p=>{
    quarters.forEach(q=>{
      const rec=qqGet(QIR_QUARTERLY_YEAR,p.key,q.key);
      const total=rec?qqProcessTotal(p,q.index):null;
      rows.push({
        'หน่วยงาน/สายงาน':p.group,
        'กระบวนการ / ข้อเสนอ QIR':p.title,
        'ไตรมาส':q.label,
        'ช่วงเวลา':q.range,
        'ความคืบหน้า (%)':total===null?'':total,
        'สถานะ':!rec?'ยังไม่ถึงรอบ':'ส่งรายงานแล้ว',
        'รายละเอียดผลการดำเนินงาน':rec?rec.narrative:'',
        'ผู้รายงาน':rec?rec.reportedBy:'',
        'วันที่รายงาน':rec?rec.reportedAt:'',
        'ผู้อนุมัติ':rec?(rec.approvedBy||QIR_QUARTERLY_APPROVER.name):''
      });
    });
  });
  const ws=XLSX.utils.json_to_sheet(rows);
  ws['!cols']=[{wch:26},{wch:44},{wch:10},{wch:16},{wch:14},{wch:12},{wch:40},{wch:18},{wch:14},{wch:18},{wch:14}];
  const wb=XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb,ws,'รายไตรมาส');
  XLSX.writeFile(wb,'รายงานผล QIR รายไตรมาส ปี '+QIR_QUARTERLY_YEAR+'.xlsx');
}

Object.assign(window,{
  QIR_QUARTERLY_YEAR,QIR_QUARTERLY_QUARTERS,QIR_QUARTERLY_APPROVER,
  qqBuildProcesses,qqScopeName,qqValueAt,qqWeightedTotal,qqProcessTotal,qqNow,qqExportExcel,
  QQ_STORE:{get:qqGet,save:qqSave}
});
qqSeedHistory();

// เรกคอร์ดที่บันทึกไว้ก่อนจะมีฟีเจอร์ประวัติการแก้ไข ยังไม่มี history ติดมา
// เติมบรรทัดตั้งต้นให้จากค่าที่บันทึกไว้ เพื่อไม่ให้ไตรมาสเก่าขึ้นว่า "ยังไม่มีประวัติ" ทั้งที่รายงานไปแล้ว
function qqBackfillHistory(){
  try{
    const processes=qqBuildProcesses('line').concat(qqBuildProcesses('zone'));
    const all=qqGetAll(QIR_QUARTERLY_YEAR);
    let touched=false;
    processes.forEach(p=>{
      const byQuarter=all[p.key];
      if(!byQuarter)return;
      QIR_QUARTERLY_QUARTERS.forEach(q=>{
        const rec=byQuarter[q.key];
        if(!rec||rec.history)return;
        const changes=p.activities
          .filter(a=>rec.values&&rec.values[a.id]!==''&&rec.values[a.id]!==undefined&&rec.values[a.id]!==null)
          .map(a=>({label:a.name,from:'',to:rec.values[a.id]+'%'}));
        if(rec.narrative)changes.push({label:'รายละเอียดผลการดำเนินงาน',from:'',to:rec.narrative});
        rec.history=[{action:rec.status==='submitted'?'ยืนยันการรายงาน':'บันทึกร่าง',
          by:rec.reportedBy||'-',at:rec.reportedAt||'-',changes}];
        touched=true;
      });
    });
    if(touched)localStorage.setItem(qqKey(QIR_QUARTERLY_YEAR),JSON.stringify(all));
  }catch(e){}
}
qqBackfillHistory();
