import Lightbox from 'yet-another-react-lightbox';
import Zoom from 'yet-another-react-lightbox/plugins/zoom';
import Download from 'yet-another-react-lightbox/plugins/download';
import 'yet-another-react-lightbox/styles.css';
import { Document, Page, pdfjs } from 'react-pdf';
import 'react-pdf/dist/Page/AnnotationLayer.css';
import 'react-pdf/dist/Page/TextLayer.css';
import pdfMake from 'pdfmake';
pdfjs.GlobalWorkerOptions.workerSrc='https://unpkg.com/pdfjs-dist@'+pdfjs.version+'/build/pdf.worker.min.mjs';
const {Button,Badge,InputField,Textarea,Radio,Checkbox,Avatar}=window.DesignSystem_cbd181;
const MAX_DIAGRAM_FILE_SIZE=25*1024*1024;

// ---- Export PDF (official "ส่งรายงานแล้ว" report, matching the Word template) ----
let lfPdfFontsReady=null;
function lfPdfEnsureFonts(){
  if(lfPdfFontsReady)return lfPdfFontsReady;
  const names=['Regular','Bold','Italic','BoldItalic'];
  lfPdfFontsReady=Promise.all(names.map(n=>
    fetch('/fonts/sarabun/Sarabun-'+n+'.ttf').then(r=>r.arrayBuffer()).then(buf=>pdfMake.virtualfs.writeFileSync('Sarabun-'+n+'.ttf',new Uint8Array(buf)))
  )).then(()=>{
    pdfMake.addFonts({Sarabun:{normal:'Sarabun-Regular.ttf',bold:'Sarabun-Bold.ttf',italics:'Sarabun-Italic.ttf',bolditalics:'Sarabun-BoldItalic.ttf'}});
  });
  return lfPdfFontsReady;
}
// btoa() on a huge String.fromCharCode(...bytes) spread can blow the call stack — chunk it.
function lfPdfBytesToBase64(bytes){
  const chunk=0x8000;
  let out='';
  for(let i=0;i<bytes.length;i+=chunk)out+=String.fromCharCode.apply(null,bytes.subarray(i,i+chunk));
  return btoa(out);
}
function lfPdfFetchImageBase64(url){
  return fetch(url).then(r=>r.arrayBuffer()).then(buf=>{
    const ext=url.split('.').pop().toLowerCase();
    const mime=ext==='jpg'||ext==='jpeg'?'image/jpeg':'image/png';
    return 'data:'+mime+';base64,'+lfPdfBytesToBase64(new Uint8Array(buf));
  });
}

function SectionCard({title,hint,action,children}){
  return React.createElement('div',{className:'card lsection'},
    React.createElement('div',{className:'lsection-head'},
      React.createElement('div',null,
        React.createElement('h3',null,title),
        hint&&React.createElement('p',{className:'lsection-hint'},hint)
      ),
      action
    ),
    children
  );
}

function EmployeeSearchInput({value,onChange,onSelect}){
  const [open,setOpen]=React.useState(false);
  const digits=(value||'').replace(/[^0-9]/g,'');
  const matches=digits?Object.entries(window.LF_EMPLOYEES).filter(([id])=>id.startsWith(digits)):[];
  function pick(id,emp){onSelect(id,emp);setOpen(false);}
  return React.createElement('div',{className:'lemp-search'},
    React.createElement(InputField,{fieldType:'default',size:'md',placeholder:'ค้นหารหัสพนักงาน',leadingIcon:React.createElement(Icon,{name:'search',size:16}),value:value,onChange:v=>{onChange(v);setOpen(true);},onFocus:()=>setOpen(true)}),
    open&&matches.length>0&&React.createElement('div',{className:'lemp-dropdown'},
      matches.map(([id,emp])=>React.createElement('button',{key:id,type:'button',className:'lemp-option',onClick:()=>pick(id,emp)},
        React.createElement('span',{className:'lemp-option-prefix'},id.slice(0,digits.length)),id.slice(digits.length),
        ' '+emp.name+' ('+id+')'
      ))
    )
  );
}

function PersonEditField({label,person,onChange}){
  const resolved=!!person.name;
  function reset(){onChange({empId:'',name:'',position:'',tel:''});}
  return React.createElement('div',{className:'lperson-field'},
    React.createElement('span',{className:'lperson-role'},label),
    resolved?
      React.createElement('div',{className:'lperson-block lperson-block--resolved'},
        React.createElement('div',{className:'lperson-block--resolved-top'},
          React.createElement(Avatar,{variant:'image',size:'md',src:window.LF_AVATARS[person.empId]||('https://i.pravatar.cc/64?u='+person.empId),alt:person.name,className:'lperson-avatar'}),
          React.createElement('div',{className:'lperson-block-text'},
            React.createElement('span',{className:'lperson-name2'},person.name),
            React.createElement('div',{className:'lperson-meta lperson-meta--stacked'},
              React.createElement('span',null,'ตำแหน่ง: '+person.position),
              React.createElement('span',null,'รหัสพนักงาน: '+person.empId),
              React.createElement('span',null,'โทร: '+person.tel)
            )
          )
        ),
        React.createElement(Button,{variant:'secondary',size:'sm',onClick:reset},'เปลี่ยน')
      ):
      React.createElement(EmployeeSearchInput,{value:person.empId,onChange:v=>onChange({...person,empId:v.replace(/[^0-9]/g,'').slice(0,6)}),onSelect:(id,emp)=>onChange({empId:id,name:emp.name,position:emp.position,tel:emp.tel})})
  );
}

function ParticipantsEditRow({people,onChange}){
  function updateAt(i,next){onChange(people.map((p,idx)=>idx===i?next:p));}
  function addPerson(){onChange([...people,{name:'',position:'',empId:'',tel:''}]);}
  function removePerson(i){onChange(people.filter((_,idx)=>idx!==i));}
  return React.createElement('div',{className:'lparticipants'},
    React.createElement('div',{className:'lfield-label-row'},
      React.createElement('span',{className:'lfield-label'},'ผู้เข้าร่วมจัดทำ'),
      React.createElement(Button,{variant:'tertiary',size:'sm',className:'lfc-btn-purple',leadingIcon:React.createElement(Icon,{name:'plus',size:14}),onClick:addPerson},'เพิ่มคน')
    ),
    React.createElement('div',{className:'lpeople-grid'},
      people.map((p,i)=>{
        const resolved=!!p.name;
        function reset(){updateAt(i,{empId:'',name:'',position:'',tel:''});}
        return React.createElement('div',{key:i,className:'lparticipant-slot'},
          resolved?
            React.createElement('div',{className:'lperson-block lperson-block--resolved lperson-block--participant'},
              React.createElement('div',{className:'lperson-block--resolved-top'},
                React.createElement(Avatar,{variant:'image',size:'md',src:window.LF_AVATARS[p.empId]||('https://i.pravatar.cc/64?u='+p.empId),alt:p.name,className:'lperson-avatar'}),
                React.createElement('div',{className:'lperson-block-text'},
                  React.createElement('span',{className:'lperson-name2'},p.name),
                  React.createElement('div',{className:'lperson-meta lperson-meta--stacked'},
                    React.createElement('span',null,'ตำแหน่ง: '+p.position),
                    React.createElement('span',null,'รหัส: '+p.empId),
                    React.createElement('span',null,'โทร: '+p.tel)
                  )
                )
              ),
              React.createElement('div',{className:'lperson-block-actions'},
                React.createElement(Button,{variant:'secondary',size:'sm',onClick:reset},'เปลี่ยน'),
                React.createElement(Button,{variant:'secondary-destructive',size:'sm',onClick:()=>removePerson(i)},'ลบ')
              )
            ):
            React.createElement('div',{className:'lparticipant-search-row'},
              React.createElement(EmployeeSearchInput,{value:p.empId,onChange:v=>updateAt(i,{...p,empId:v.replace(/[^0-9]/g,'').slice(0,6)}),onSelect:(id,emp)=>updateAt(i,{empId:id,name:emp.name,position:emp.position,tel:emp.tel})}),
              React.createElement(Button,{variant:'secondary-destructive',size:'sm',onClick:()=>removePerson(i)},'ลบ')
            )
        );
      })
    )
  );
}

// สถานะความคืบหน้าของขั้นตอน: empty = ยังไม่กรอก, partial = กรอกไม่ครบ, complete = ครบแล้ว
function lfStateOf(touched,complete){return complete?'complete':(touched?'partial':'empty');}
function lfCombineStates(list){
  if(list.every(s=>s==='complete'))return 'complete';
  if(list.every(s=>s==='empty'))return 'empty';
  return 'partial';
}

function ProcessObjectiveList({objectives,onChange}){
  function update(i,v){onChange(objectives.map((o,idx)=>idx===i?v:o));}
  return React.createElement('div',{className:'lmeta-field lmeta-field--wide'},
    React.createElement('div',{className:'lprocobj-headrow'},
      React.createElement('span',{className:'lfield-label'},'ชื่อกระบวนการ'),
      React.createElement('span',{className:'lfield-label'},'วัตถุประสงค์ของกระบวนการ')
    ),
    window.LF_BA_PROCESS_OPTIONS.map((o,i)=>React.createElement('div',{key:o.key,className:'lprocobj-row'},
      React.createElement('div',{className:'lprocobj-name'},
        React.createElement('span',{className:'lba-process-num'},i+1),
        React.createElement('span',null,o.label)
      ),
      React.createElement(Textarea,{size:'md',placeholder:'ระบุวัตถุประสงค์',value:objectives[i],onChange:v=>update(i,v),rows:2})
    ))
  );
}

function PdfPreviewModal({file,onClose}){
  const [numPages,setNumPages]=React.useState(0);
  const [pageNum,setPageNum]=React.useState(1);
  return React.createElement('div',{className:'modal-overlay',onClick:onClose},
    React.createElement('div',{className:'modal-card lpdf-modal',onClick:e=>e.stopPropagation()},
      React.createElement('div',{className:'lpdf-modal-head'},
        React.createElement('span',{className:'lpdf-modal-title'},file.name),
        React.createElement('div',{className:'lpdf-modal-actions'},
          React.createElement('a',{className:'lpdf-modal-download',href:file.url,download:file.name,'aria-label':'ดาวน์โหลด'},React.createElement(Icon,{name:'download-01',size:16}),'ดาวน์โหลด'),
          React.createElement('button',{className:'lpdf-modal-close',onClick:onClose,'aria-label':'ปิด'},React.createElement(Icon,{name:'x',size:18}))
        )
      ),
      React.createElement('div',{className:'lpdf-modal-body'},
        React.createElement(Document,{file:file.url,onLoadSuccess:info=>{setNumPages(info.numPages);setPageNum(1);},loading:React.createElement('div',{className:'lpdf-loading'},'กำลังโหลด PDF...'),error:React.createElement('div',{className:'lpdf-loading'},'ไม่สามารถแสดงไฟล์ PDF นี้ได้')},
          React.createElement(Page,{pageNumber:pageNum,width:800})
        )
      ),
      numPages>1&&React.createElement('div',{className:'lpdf-modal-nav'},
        React.createElement(Button,{variant:'secondary',size:'sm',isDisabled:pageNum<=1,onClick:()=>setPageNum(p=>p-1)},'ก่อนหน้า'),
        React.createElement('span',{className:'lpdf-modal-page'},'หน้า '+pageNum+' / '+numPages),
        React.createElement(Button,{variant:'secondary',size:'sm',isDisabled:pageNum>=numPages,onClick:()=>setPageNum(p=>p+1)},'ถัดไป')
      )
    )
  );
}

function DiagramUploadSection({title,hint,redNote,step,seedName,onStateChange}){
  const [files,setFiles]=React.useState(()=>window.lfFill(step)==='full'?[{name:seedName,url:'/assets/target.png',isPdf:false}]:[]);
  React.useEffect(()=>{onStateChange&&onStateChange(files.length?'complete':'empty');},[files.length]);
  const [error,setError]=React.useState('');
  const [lightboxIndex,setLightboxIndex]=React.useState(-1);
  const [pdfPreview,setPdfPreview]=React.useState(null);
  function onPick(e){
    const picked=Array.from(e.target.files||[]);
    e.target.value='';
    const oversized=picked.filter(f=>f.size>MAX_DIAGRAM_FILE_SIZE);
    const accepted=picked.filter(f=>f.size<=MAX_DIAGRAM_FILE_SIZE);
    setError(oversized.length?'ไฟล์ขนาดเกิน 25 MB ไม่ถูกอัปโหลด: '+oversized.map(f=>f.name).join(', '):'');
    const list=accepted.map(f=>({name:f.name,url:URL.createObjectURL(f),isPdf:f.type==='application/pdf'||f.name.toLowerCase().endsWith('.pdf')}));
    setFiles(prev=>[...prev,...list]);
  }
  function removeFile(i){setFiles(files.filter((_,idx)=>idx!==i));}
  const imageFiles=files.filter(f=>!f.isPdf);
  function openPreview(f){
    if(f.isPdf){setPdfPreview(f);}
    else{
      const imgIndex=imageFiles.indexOf(f);
      setLightboxIndex(imgIndex<0?0:imgIndex);
    }
  }
  return React.createElement(SectionCard,{title,hint},
    redNote&&React.createElement('p',{className:'ldiagram-rednote'},React.createElement(Icon,{name:'alert-triangle',size:16}),redNote),
    React.createElement('label',{className:'ldiagram-drop'},
      React.createElement(Icon,{name:'upload',size:22}),
      React.createElement('span',null,'อัปโหลดรูปภาพหรือเอกสารแผนภาพกระบวนการ'),
      React.createElement('span',{className:'ldiagram-drop-hint'},'รองรับ PNG, JPG, PDF ขนาดไม่เกิน 25 MB ต่อไฟล์ (คลิกเพื่อเลือกไฟล์)'),
      React.createElement('input',{type:'file',accept:'image/*,application/pdf',multiple:true,onChange:onPick,style:{display:'none'}})
    ),
    error&&React.createElement('p',{className:'ldiagram-error'},React.createElement(Icon,{name:'alert-triangle',size:14}),error),
    files.length>0&&React.createElement('div',{className:'ldiagram-preview-grid'},
      files.map((f,i)=>React.createElement('div',{key:i,className:'ldiagram-preview',onClick:()=>openPreview(f)},
        f.isPdf?React.createElement('div',{className:'ldiagram-preview-pdf'},React.createElement(Icon,{name:'file-text',size:28})):React.createElement('img',{src:f.url,alt:f.name}),
        React.createElement('div',{className:'ldiagram-preview-name'},f.name),
        React.createElement('button',{className:'ldiagram-preview-remove',onClick:e=>{e.stopPropagation();removeFile(i);}},React.createElement(Icon,{name:'x',size:14}))
      ))
    ),
    React.createElement(Lightbox,{
      open:lightboxIndex>=0,
      close:()=>setLightboxIndex(-1),
      index:lightboxIndex<0?0:lightboxIndex,
      slides:imageFiles.map(f=>({src:f.url,title:f.name})),
      plugins:[Zoom,Download]
    }),
    pdfPreview&&React.createElement(PdfPreviewModal,{file:pdfPreview,onClose:()=>setPdfPreview(null)})
  );
}

function DiagramBeforeSection({onStateChange}){
  return React.createElement(DiagramUploadSection,{
    title:'ส่วนที่ 1 — แผนภาพกระบวนการก่อนการปรับปรุงประจำปี',
    hint:'แผนภาพรวมทั้งกระบวนการก่อนการปรับปรุง อาจอยู่ในรูปแบบ Work Flow หรือ SIPOC (ถ้ามี)',
    redNote:'สำหรับหน่วยงานที่ใช้ตอบเกณฑ์ Core Business Enabler ของ กฟภ. ให้แสดงภาพกระบวนการในส่วนนี้',
    step:1,seedName:'แผนภาพกระบวนการก่อนปรับปรุง-2569.png',onStateChange
  });
}

function DiagramAfterSection({onStateChange}){
  return React.createElement(DiagramUploadSection,{
    title:'ส่วนที่ 4 — ผลการปรับปรุงกระบวนการประจำปี',
    hint:'แผนภาพกระบวนการหลังการปรับปรุงและนำมาใช้ในการดำเนินการประจำปีถัดไป ซึ่งเกิดจากการกำหนดการพัฒนา/ปรับปรุงในส่วนที่ 3 (ถ้ามี)',
    redNote:'สำหรับหน่วยงานที่ใช้ตอบเกณฑ์ Core Business Enabler ของ กฟภ. ให้แสดงภาพกระบวนการในส่วนนี้',
    step:4,seedName:'แผนภาพกระบวนการหลังปรับปรุง-2569.png',onStateChange
  });
}

const LF_BLANK_PERSON={empId:'',name:'',position:'',tel:''};
function MetaSection({onStateChange}){
  const m=window.LF_META;
  const blank=window.lfFill(0)==='empty';
  const [objectives,setObjectives]=React.useState(()=>window.LF_BA_PROCESS_OPTIONS.map(o=>blank?'':(o.objective||'')));
  const [recorder,setRecorder]=React.useState(()=>blank?{...LF_BLANK_PERSON,role:'ผู้บันทึกข้อมูล'}:{...window.LF_CURRENT_USER,role:'ผู้บันทึกข้อมูล'});
  const [reviewer,setReviewer]=React.useState(()=>blank?{...LF_BLANK_PERSON}:m.reviewer);
  const [approver,setApprover]=React.useState(()=>blank?{...LF_BLANK_PERSON}:m.approver);
  const [participants,setParticipants]=React.useState(()=>blank?[]:m.participants);
  const people=[recorder,reviewer,approver];
  const touched=objectives.some(o=>String(o||'').trim()!=='')||people.some(p=>!!p.name)||participants.some(p=>!!p.name);
  const complete=objectives.every(o=>String(o||'').trim()!=='')&&people.every(p=>!!p.name);
  React.useEffect(()=>{onStateChange&&onStateChange(lfStateOf(touched,complete));},[touched,complete]);
  return React.createElement(SectionCard,{title:'ส่วนที่ 0 — ข้อมูลพื้นฐานการประเมินและปรับปรุงกระบวนการ'},
    React.createElement('div',{className:'lmeta-grid'},
      React.createElement(ProcessObjectiveList,{objectives,onChange:setObjectives}),
      React.createElement('div',{className:'lmeta-field lmeta-field--wide'},
        React.createElement('span',{className:'lfield-label'},'หน่วยงานผู้รับผิดชอบ'),
        React.createElement('div',{className:'lfield-static'},m.division)
      )
    ),
    React.createElement('div',{className:'lpeople-grid'},
      React.createElement(PersonEditField,{label:'ผู้บันทึกข้อมูล',person:recorder,onChange:setRecorder}),
      React.createElement(PersonEditField,{label:'ผู้ตรวจสอบข้อมูล',person:reviewer,onChange:setReviewer}),
      React.createElement(PersonEditField,{label:'ผู้อนุมัติข้อมูล',person:approver,onChange:setApprover})
    ),
    React.createElement(ParticipantsEditRow,{people:participants,onChange:setParticipants})
  );
}

function metricIsTouched(item){
  return String(item.target||'').trim()!==''||String(item.result2568||'').trim()!==''||String(item.competitorTarget||'').trim()!==''
    ||String(item.controlFix||'').trim()!==''||(item.controlCriteria||[]).length>0||(item.followup||[]).length>0;
}
function lfSeedMetricList(list){
  const f=window.lfFill(2);
  if(f==='empty')return list.map(m=>({...m,target:'',result2568:'',competitorTarget:'',analysis:'',analysisList:[],analysisDetail:'',improvementDetail:'',followup:[],controlCriteria:[],controlFix:''}));
  const filled=m=>({...m,competitorTarget:'ร้อยละ 95',controlCriteria:m.isControl?['oversight']:[],controlFix:m.isControl?'กำกับดูแลให้ปฏิบัติงานตามมาตรฐานและติดตามผลทุกไตรมาส':''});
  if(f==='full')return list.map(filled);
  return list.map((m,i)=>i===0?filled(m):{...m,competitorTarget:'',controlCriteria:[],controlFix:''});
}
function metricIsComplete(item){
  const pointType=item.isControl?'control':(item.isCritical?'critical':'none');
  const hasTarget=String(item.target||'').trim()!=='';
  const hasResult=String(item.result2568||'').trim()!=='';
  const hasCompetitorTarget=String(item.competitorTarget||'').trim()!=='';
  return pointType==='control'
    ?hasTarget&&hasResult&&hasCompetitorTarget&&(item.controlCriteria||[]).length>0&&String(item.controlFix||'').trim()!==''
    :hasTarget&&hasResult&&hasCompetitorTarget;
}
function MetricCard({item,onChange,slaLabel}){
  function set(field,value){onChange({...item,[field]:value});}
  function toggleFollowup(key){
    const has=item.followup.includes(key);
    set('followup',has?item.followup.filter(k=>k!==key):[...item.followup,key]);
  }
  function toggleControlCriteria(key){
    const list=item.controlCriteria||[];
    const has=list.includes(key);
    set('controlCriteria',has?list.filter(k=>k!==key):[...list,key]);
  }
  const pointType=item.isControl?'control':(item.isCritical?'critical':'none');
  const [open,setOpen]=React.useState(true);
  const isComplete=metricIsComplete(item);
  return React.createElement('div',{className:'card lmetric-card'},
    React.createElement('button',{type:'button',className:'lmetric-toggle',onClick:()=>setOpen(!open)},
      React.createElement('div',{className:'lmetric-toggle-text'},
        item.subProcess&&React.createElement('div',{className:'lmetric-subproc'},item.subProcess),
        React.createElement('div',{className:'lmetric-metric-block'},
          React.createElement('span',{className:'lfield-label'},slaLabel||'ตัวชี้วัด'),
          React.createElement('p',{className:'lmetric-name'},item.metric)
        )
      ),
      React.createElement('span',{className:'lpoint-acc-right'},
        React.createElement(Badge,{size:'sm',type:'pill-color',color:isComplete?'success':'warning',icon:isComplete?'check':undefined,label:isComplete?'ครบแล้ว':'ยังไม่ครบ'}),
        React.createElement(Icon,{name:open?'chevron-up':'chevron-down',size:20})
      )
    ),
    open&&React.createElement('div',{className:'lmetric-body'},
      React.createElement('span',{className:'lfield-label lfield-label-lg'},'ผลการดำเนินงานตามตัวชี้วัด'),
      React.createElement('div',{className:'lmetric-stats'},
        React.createElement('div',{className:'lstat'},React.createElement('span',{className:'lstat-label lstat-label-purple'},'เป้าหมายปี 2569',React.createElement('span',{className:'lc-required'},' *')),React.createElement(InputField,{fieldType:'default',size:'sm',value:item.target,onChange:v=>set('target',v)})),
        React.createElement('div',{className:'lstat'},React.createElement('span',{className:'lstat-label lstat-label-purple'},'ผล 2569',React.createElement('span',{className:'lc-required'},' *')),React.createElement(InputField,{fieldType:'default',size:'sm',value:item.result2568,onChange:v=>set('result2568',v)})),
        React.createElement('div',{className:'lstat'},React.createElement('span',{className:'lstat-label'},'ผล 2568'),React.createElement(InputField,{fieldType:'default',size:'sm',value:item.result2567,onChange:v=>set('result2567',v)})),
        React.createElement('div',{className:'lstat'},React.createElement('span',{className:'lstat-label'},'ผล 2567'),React.createElement(InputField,{fieldType:'default',size:'sm',value:item.result2566,onChange:v=>set('result2566',v)}))
      ),
      React.createElement('span',{className:'lfield-label lfield-label-lg'},'ผลการดำเนินงานของคู่แข่ง/คู่เทียบ'),
      React.createElement('div',{className:'lmetric-stats lmetric-stats--single'},
        React.createElement('div',{className:'lstat'},React.createElement('span',{className:'lstat-label lstat-label-purple'},'เป้าหมายปี 2569',React.createElement('span',{className:'lc-required'},' *')),React.createElement(InputField,{fieldType:'default',size:'sm',isRequired:true,value:item.competitorTarget||'',onChange:v=>set('competitorTarget',v)}))
      ),
      React.createElement('div',{className:'lissue-parent-label'},'ประเด็นพิจารณาผลการดำเนินงานตามตัวชี้วัด'),
      pointType!=='control'?
      React.createElement('div',{className:'lmetric-analysis-grid'},
        React.createElement('div',{className:'lmetric-pbar'},
          React.createElement('div',{className:'lmetric-pbar-head'},'ผลการวิเคราะห์'),
          React.createElement('div',{className:'lmetric-pbar-body'},
            React.createElement('div',{className:'lcheck-group'},
              window.LF_ANALYSIS_OPTIONS.map(o=>React.createElement(Radio,{key:o.key,size:'sm',label:o.label,isChecked:(item.analysisList||(item.analysis?[item.analysis]:[])).includes(o.key),onChange:()=>set('analysisList',[o.key])}))
            ),
            React.createElement(Textarea,{label:'รายละเอียดการวิเคราะห์',placeholder:'ระบุรายละเอียดการวิเคราะห์',value:item.analysisDetail,onChange:v=>set('analysisDetail',v)})
          )
        ),
        React.createElement('div',{className:'lmetric-pbar'},
          React.createElement('div',{className:'lmetric-pbar-head'},'แนวทางการพัฒนา/ปรับปรุง'),
          React.createElement('div',{className:'lmetric-pbar-body'},
            React.createElement('div',{className:'lcheck-group'},
              window.LF_FOLLOWUP_OPTIONS.map(o=>React.createElement(Checkbox,{key:o.key,size:'sm',label:o.label,isChecked:item.followup.includes(o.key),onChange:()=>toggleFollowup(o.key)}))
            ),
            React.createElement(Textarea,{label:'รายละเอียดการพัฒนา/ปรับปรุง',placeholder:'ระบุแนวทางการพัฒนา/ปรับปรุง',value:item.improvementDetail,onChange:v=>set('improvementDetail',v)})
          )
        )
      ):
      React.createElement('div',{className:'lmetric-analysis-grid'},
        React.createElement('div',{className:'lmetric-pbar'},
          React.createElement('div',{className:'lmetric-pbar-head'},'หลักเกณฑ์การประเมิน',React.createElement('span',{className:'lc-required'},' *')),
          React.createElement('div',{className:'lmetric-pbar-body'},
            React.createElement('div',{className:'lcheck-group'},
              window.LF_CONTROL_CRITERIA.map(o=>React.createElement(Checkbox,{key:o.key,size:'sm',label:o.label+' ('+o.tag+')',isChecked:(item.controlCriteria||[]).includes(o.key),onChange:()=>toggleControlCriteria(o.key)}))
            )
          )
        ),
        React.createElement('div',{className:'lmetric-pbar'},
          React.createElement('div',{className:'lmetric-pbar-head'},'แนวทางการแก้ไข',React.createElement('span',{className:'lc-required'},' *')),
          React.createElement('div',{className:'lmetric-pbar-body'},
            React.createElement(Textarea,{label:'รายละเอียดแนวทางการแก้ไข',placeholder:'ระบุแนวทางการแก้ไข',value:item.controlFix||'',onChange:v=>set('controlFix',v)})
          )
        )
      )
    )
  );
}

function EffectivenessSection({onStateChange}){
  const [leading,setLeading]=React.useState(()=>lfSeedMetricList(window.LF_LEADING_METRICS));
  const [lagging,setLagging]=React.useState(()=>lfSeedMetricList(window.LF_LAGGING_METRICS));
  const [tab,setTab]=React.useState(window.LF_BA_PROCESS_OPTIONS[0].label);
  function updateLeading(next){setLeading(leading.map(i=>i.id===next.id?next:i));}
  function updateLagging(next){setLagging(lagging.map(i=>i.id===next.id?next:i));}
  const all=[...leading,...lagging];
  const state=lfStateOf(all.some(metricIsTouched),all.every(metricIsComplete));
  React.useEffect(()=>{onStateChange&&onStateChange(state);},[state]);
  return React.createElement(SectionCard,{title:'ส่วนที่ 2.1 — ผลการดำเนินงานตามตัวชี้วัด (ย้อนหลัง 3 ปี)'},
    React.createElement('div',{className:'lmetric-tabs'},
      window.LF_BA_PROCESS_OPTIONS.map(o=>React.createElement('button',{key:o.key,type:'button',className:'lmetric-tab'+(tab===o.label?' is-active':''),onClick:()=>setTab(o.label)},o.label))
    ),
    React.createElement('div',{className:'lmetric-list'},
      React.createElement('div',{className:'lmetric-group lmetric-group--leading'},
        React.createElement('div',{className:'lmetric-group-label'},'ตัวชี้วัดประสิทธิภาพ / ตัวชี้วัดนำ (Leading)'),
        leading.filter(i=>i.step===tab).map(item=>React.createElement(MetricCard,{key:item.id,item,onChange:updateLeading}))
      ),
      React.createElement('div',{className:'lmetric-group lmetric-group--lagging'},
        React.createElement('div',{className:'lmetric-group-label'},'ตัวชี้วัดประสิทธิผล / ตัวชี้วัดตาม (Lagging)'),
        lagging.filter(i=>i.step===tab).map(item=>React.createElement(MetricCard,{key:item.id,item,slaLabel:'ตัวชี้วัดกระบวนการ (ระดับฝ่าย)',onChange:updateLagging}))
      )
    )
  );
}

const ADEQUACY_OPTIONS=[{key:'sufficient',label:'1. เพียงพอ'},{key:'insufficient',label:'2. ไม่เพียงพอ'}];

function PointFormCard({kind,onStateChange}){
  const isControl=kind==='control';
  const seeded=window.lfFill(2)==='full';
  const [step,setStep]=React.useState(()=>seeded?(isControl?'ขั้นตอนตรวจสอบและอนุมัติแผนงานประจำไตรมาส':'ขั้นตอนทบทวนขอบเขตงานร่วมกับผู้รับบริการก่อนเริ่มโครงการ'):'');
  const [analysisKey,setAnalysisKey]=React.useState(()=>seeded?'sufficient':'');
  const [detail,setDetail]=React.useState('');
  const [open,setOpen]=React.useState(!isControl);
  const baseFilled=String(step||'').trim()!=='';
  const analysisFilled=analysisKey==='sufficient'?true:(analysisKey==='insufficient'?String(detail||'').trim()!=='':false);
  const complete=baseFilled&&analysisFilled;
  const state=lfStateOf(baseFilled||!!analysisKey,complete);
  React.useEffect(()=>{onStateChange&&onStateChange(state);},[state]);
  return React.createElement('div',{className:'lpoint-acc'},
    React.createElement('button',{type:'button',className:'lpoint-acc-head',onClick:()=>setOpen(!open)},
      React.createElement('span',{className:'lpoint-acc-titlewrap'},
        React.createElement('span',{className:'lpoint-acc-title'},isControl?'Control Point':'Critical Point',React.createElement('span',{className:'lc-required'},' *')),
        React.createElement('span',{className:'lpoint-acc-sub'},isControl?'จุดที่ต้องควบคุมให้เป็นไปตามเกณฑ์/มาตรฐาน — ต้องครบทุกช่องก่อนจึงจะบันทึกได้':'จุดที่ส่งผลสำคัญต่อผลลัพธ์ของกระบวนการ — ต้องครบทุกช่องก่อนจึงจะบันทึกได้')
      ),
      React.createElement('span',{className:'lpoint-acc-right'},
        React.createElement(Badge,{size:'sm',type:'pill-color',color:complete?'success':'warning',icon:complete?'check':undefined,label:complete?'ครบแล้ว':'ยังไม่ครบ'}),
        React.createElement(Icon,{name:open?'chevron-up':'chevron-down',size:20})
      )
    ),
    open&&React.createElement('div',{className:'card lmetric-card'},
      React.createElement(Textarea,{label:'ขั้นตอน',placeholder:'ระบุขั้นตอน',value:step,onChange:setStep}),
      React.createElement('div',{className:'lmetric-body'},
        React.createElement('div',{className:'lissue-parent-label'},'การประเมินการควบคุมภายใน'),
        React.createElement('div',{className:'lmetric-pbar'},
          React.createElement('div',{className:'lmetric-pbar-head'},'ผลการวิเคราะห์'),
          React.createElement('div',{className:'lmetric-pbar-body'},
            React.createElement('div',{className:'lcheck-group'},
              ADEQUACY_OPTIONS.map(o=>React.createElement(Radio,{key:o.key,size:'sm',label:o.label,isChecked:analysisKey===o.key,onChange:()=>setAnalysisKey(o.key)}))
            ),
            analysisKey==='insufficient'&&React.createElement(Textarea,{label:'รายละเอียด',placeholder:'ระบุรายละเอียด',value:detail,onChange:setDetail})
          )
        )
      )
    )
  );
}

function PointSection({onStateChange}){
  const [criticalState,setCriticalState]=React.useState('empty');
  const [controlState,setControlState]=React.useState('empty');
  const state=lfCombineStates([criticalState,controlState]);
  React.useEffect(()=>{onStateChange&&onStateChange(state);},[state]);
  return React.createElement(SectionCard,{
    title:'ส่วนที่ 2.2 — การระบุ Critical Point และ Control Point',
    hint:'ระบุจุดที่ส่งผลสำคัญต่อผลลัพธ์ และจุดที่ต้องควบคุมให้เป็นไปตามเกณฑ์ — จำเป็นต้องบันทึกทั้งสองส่วน'},
    React.createElement('div',{className:'lpoint-wrap'},
      React.createElement(PointFormCard,{kind:'critical',onStateChange:setCriticalState}),
      React.createElement(PointFormCard,{kind:'control',onStateChange:setControlState})
    )
  );
}

function CheckDropdown({options,value,onChange,placeholder}){
  const [open,setOpen]=React.useState(false);
  const [rect,setRect]=React.useState(null);
  const ref=React.useRef(null);
  const triggerRef=React.useRef(null);
  React.useEffect(()=>{
    function onDocClick(e){if(ref.current&&!ref.current.contains(e.target))setOpen(false);}
    document.addEventListener('mousedown',onDocClick);
    return ()=>document.removeEventListener('mousedown',onDocClick);
  },[]);
  React.useEffect(()=>{
    if(!open)return;
    function reposition(){if(triggerRef.current)setRect(triggerRef.current.getBoundingClientRect());}
    reposition();
    window.addEventListener('scroll',reposition,true);
    window.addEventListener('resize',reposition);
    return ()=>{window.removeEventListener('scroll',reposition,true);window.removeEventListener('resize',reposition);};
  },[open]);
  const selected=value||[];
  function toggle(key){onChange(selected.includes(key)?selected.filter(k=>k!==key):[...selected,key]);}
  const labelText=selected.length?options.filter(o=>selected.includes(o.key)).map(o=>o.label).join(', '):(placeholder||'เลือก');
  return React.createElement('div',{className:'lprocess-multiselect',ref},
    React.createElement('button',{type:'button',ref:triggerRef,className:'lprocess-multiselect-trigger',onClick:()=>setOpen(o=>!o)},
      React.createElement('span',{className:'lprocess-multiselect-label'},labelText),
      React.createElement(Icon,{name:open?'chevron-up':'chevron-down',size:16})
    ),
    open&&rect&&React.createElement('div',{className:'lprocess-multiselect-panel',style:{position:'fixed',top:rect.bottom+4,left:rect.left,right:'auto',width:Math.max(rect.width,220)}},
      options.map(o=>React.createElement(Checkbox,{key:o.key,size:'sm',label:o.label,isChecked:selected.includes(o.key),onChange:()=>toggle(o.key)}))
    )
  );
}

function IssueCard({item,onChange}){
  function set(field,value){onChange({...item,[field]:value});}
  const yearOptions=Array.from({length:9},(_,i)=>2569+i);
  return React.createElement('div',{className:'card lissue-card'},
    React.createElement('div',{className:'lissue-head'},
      React.createElement('span',{className:'lissue-title'},item.title),
      React.createElement('span',{className:'lissue-hint'},item.hint)
    ),
    React.createElement('div',{className:'lissue-body'},
      React.createElement(Textarea,{label:'ผลการวิเคราะห์',value:item.analysis,onChange:v=>set('analysis',v)}),
      React.createElement(Textarea,{label:'แนวทางการพัฒนา/ปรับปรุง',value:item.direction,onChange:v=>set('direction',v)})
    ),
    React.createElement('div',{className:'lissue-meta-stack'},
      React.createElement('div',{className:'lissue-meta-row'},
        React.createElement('div',{className:'lissue-meta-field'},
          React.createElement('span',{className:'lfield-label'},'ชื่อกระบวนการที่ปรับปรุง'),
          React.createElement(CheckDropdown,{options:[...window.LF_BA_PROCESS_OPTIONS.map(o=>({key:o.key,label:o.label})),{key:'other',label:'อื่นๆ'}],value:item.improveProcesses,onChange:v=>set('improveProcesses',v),placeholder:'เลือกกระบวนการ'})
        ),
        React.createElement('div',{className:'lissue-meta-field lissue-meta-field--year'},
          React.createElement('span',{className:'lfield-label'},'ปีที่ดำเนินการ'),
          React.createElement(window.SelectMenu,{placeholder:'เลือกปี',value:item.improveYear||'',onChange:v=>set('improveYear',v),options:yearOptions.map(y=>({value:String(y),label:'พ.ศ. '+y}))})
        )
      ),
      React.createElement('div',{className:'lissue-meta-field'},
        React.createElement('span',{className:'lfield-label'},'ชื่อกระบวนการอื่นๆ'),
        React.createElement(InputField,{fieldType:'default',size:'sm',placeholder:'ระบุชื่อกระบวนการอื่นๆ',value:item.improveOther||'',isDisabled:!(item.improveProcesses||[]).includes('other'),onChange:v=>set('improveOther',v)})
      )
    )
  );
}

function lfSeedIssues(){
  const f=window.lfFill(3);
  if(f==='empty')return window.LF_ISSUES.map(it=>({...it,analysis:'',direction:'',improveProcesses:[],improveYear:'',improveOther:''}));
  if(f==='full')return window.LF_ISSUES.map(it=>({...it,direction:String(it.direction||'').trim()!==''?it.direction:'ทบทวนและปรับปรุงแนวทางการดำเนินงานให้สอดคล้องกับผลการวิเคราะห์'}));
  return window.LF_ISSUES.map(it=>({...it}));
}
function lfSeedQirRows(){
  const f=window.lfFill(3);
  if(f==='empty')return [{id:Date.now()+1,activity:'',weight:0,saved:false}];
  if(f==='full')return window.LF_QIR_ACTIVITIES.map(r=>({...r}));
  return window.LF_QIR_ACTIVITIES.map((r,i)=>({...r,weight:i===0?40:0}));
}
// Pulled out as a standalone function (rather than an inline useState initializer) so the
// PDF export can build the same "certified" QIR group data without needing this component
// to actually render.
function lfSeedQirGroups(){
  return [{id:Date.now(),issueText:window.lfFill(3)==='full'?'ปรับปรุงตัวชี้วัดกระบวนการให้สะท้อนผลลัพธ์':'',processKey:window.LF_BA_PROCESS_OPTIONS[0].key,processOther:'',criteria:window.lfFill(3)==='full'?['revenue']:[],rows:lfSeedQirRows()}];
}
function IssuesPrioritiesSection({onStateChange}){
  const [issues,setIssues]=React.useState(lfSeedIssues);
  const [qirGroups,setQirGroups]=React.useState(lfSeedQirGroups);
  const qirYear=String(Number(window.LF_META.formYear)+1);
  const hasAnyIssueFilled=issues.some(it=>String(it.analysis||'').trim()!==''&&String(it.direction||'').trim()!=='');
  const qirGroupsOk=qirGroups.every(g=>g.rows.reduce((s,r)=>s+(Number(r.weight)||0),0)===100);
  const touched=issues.some(it=>String(it.analysis||'').trim()!==''||String(it.direction||'').trim()!=='')
    ||qirGroups.some(g=>String(g.issueText||'').trim()!==''||g.rows.some(r=>String(r.activity||'').trim()!==''||Number(r.weight)>0));
  const state=lfStateOf(touched,hasAnyIssueFilled&&qirGroupsOk);
  React.useEffect(()=>{onStateChange&&onStateChange(state);},[state]);
  function updateIssue(next){setIssues(issues.map(i=>i.key===next.key?next:i));}
  function setGroupIssueText(gid,text){setQirGroups(qirGroups.map(g=>g.id===gid?{...g,issueText:text}:g));}
  function setGroupProcess(gid,key){setQirGroups(qirGroups.map(g=>g.id===gid?{...g,processKey:key}:g));}
  function setGroupProcessOther(gid,text){setQirGroups(qirGroups.map(g=>g.id===gid?{...g,processOther:text}:g));}
  function toggleGroupCriteria(gid,key){setQirGroups(qirGroups.map(g=>g.id!==gid?g:{...g,criteria:(g.criteria||[]).includes(key)?g.criteria.filter(k=>k!==key):[...(g.criteria||[]),key]}));}
  function updateQir(gid,rid,field,value){setQirGroups(qirGroups.map(g=>g.id!==gid?g:{...g,rows:g.rows.map(r=>r.id===rid?{...r,[field]:value}:r)}));}
  function addQirRow(gid){setQirGroups(qirGroups.map(g=>g.id!==gid?g:{...g,rows:[...g.rows,{id:Date.now(),activity:'',weight:0,saved:false}]}));}
  function removeQirRow(gid,rid){setQirGroups(qirGroups.map(g=>g.id!==gid?g:{...g,rows:g.rows.filter(r=>r.id!==rid)}));}
  function addGroup(){setQirGroups([...qirGroups,{id:Date.now(),issueText:'',processKey:window.LF_BA_PROCESS_OPTIONS[0].key,processOther:'',criteria:[],rows:[{id:Date.now()+1,activity:'',weight:0,saved:false}]}]);}
  function duplicateGroup(gid){
    const g=qirGroups.find(x=>x.id===gid);
    if(!g)return;
    const idx=qirGroups.findIndex(x=>x.id===gid);
    const copy={id:Date.now(),issueText:g.issueText,processKey:g.processKey,processOther:g.processOther,criteria:[...(g.criteria||[])],rows:g.rows.map((r,i)=>({...r,id:Date.now()+i+1,saved:false}))};
    const next=[...qirGroups];
    next.splice(idx+1,0,copy);
    setQirGroups(next);
  }
  function removeGroup(gid){setQirGroups(qirGroups.filter(g=>g.id!==gid));}
  return React.createElement(React.Fragment,null,
    React.createElement(SectionCard,{title:'ส่วนที่ 3 — ประเด็นพิจารณาสำหรับการประเมินและปรับปรุงกระบวนการและจัดลำดับความสำคัญของแนวทางการพัฒนา/ปรับปรุง',hint:'ต้องเลือกอย่างน้อย 1 ประเด็นพิจารณา'},
      issues.map(item=>React.createElement(IssueCard,{key:item.key,item,onChange:updateIssue}))
    ),
    React.createElement('div',{className:'lqir-spacer'}),
    React.createElement(SectionCard,{title:'QIR — บันทึกกิจกรรมที่จะดำเนินการ',hint:'จัดกลุ่มตามกิจกรรมตามข้อเสนอโอกาสในการปรับปรุงกระบวนการ (QIR)',
      action:React.createElement(Button,{variant:'primary',size:'sm',leadingIcon:React.createElement(Icon,{name:'plus',size:14}),onClick:addGroup},'เพิ่ม QIR')},
      qirGroups.map((g,gi)=>{
        const qirTotal=g.rows.reduce((s,r)=>s+(Number(r.weight)||0),0);
        return React.createElement('div',{key:g.id,className:'lqir-group'},
          React.createElement('div',{className:'lqir-group-head'},
            React.createElement('div',{className:'lqir-group-select'},
              React.createElement('span',{className:'lfield-label'},'ข้อเสนอโอกาสในการปรับปรุงกระบวนการ (QIR)'),
              React.createElement(InputField,{fieldType:'default',size:'sm',placeholder:'ระบุข้อเสนอโอกาสในการปรับปรุงกระบวนการ',value:g.issueText,onChange:v=>setGroupIssueText(g.id,v)})
            ),
            React.createElement('div',{className:'lqir-group-actions'},
              React.createElement(Button,{variant:'secondary',size:'sm',leadingIcon:React.createElement(Icon,{name:'copy-01',size:14}),onClick:()=>duplicateGroup(g.id)},'ทำซ้ำกลุ่มนี้'),
              qirGroups.length>1&&React.createElement(Button,{variant:'secondary-destructive',size:'sm',onClick:()=>removeGroup(g.id)},'ลบกลุ่ม')
            )
          ),
          React.createElement('div',{className:'lqir-group-select lqir-group-select--process'},
            React.createElement('span',{className:'lfield-label'},'สอดคล้องกับกระบวนการ'),
            React.createElement('div',{className:'lqir-process-inline'},
              React.createElement(window.SelectMenu,{value:g.processKey,onChange:v=>setGroupProcess(g.id,v),options:[...window.LF_BA_PROCESS_OPTIONS.map(o=>({value:o.key,label:o.label})),{value:'other',label:'อื่นๆ'}]}),
              g.processKey==='other'&&React.createElement(InputField,{fieldType:'default',size:'sm',placeholder:'ระบุชื่อกระบวนการอื่นๆ',value:g.processOther||'',onChange:v=>setGroupProcessOther(g.id,v)})
            )
          ),
          React.createElement('div',{className:'lqir-criteria'},
            React.createElement('div',{className:'lqir-criteria-head'},
              React.createElement(Icon,{name:'hand',size:16}),
              'หลักเกณฑ์ (Criteria) การพิจารณาคัดเลือก QIR ประจำปี '+qirYear+' (เลือกอย่างน้อย 1 ข้อ)'
            ),
            React.createElement('div',{className:'lqir-criteria-note'},
              React.createElement(Icon,{name:'alert-triangle',size:14}),
              '*กำหนดเป้าหมายที่สามารถวัดประสิทธิผลได้ และสามารถเพิ่ม Productivity อย่างน้อย 5%'
            ),
            React.createElement('div',{className:'lqir-criteria-list'},
              window.LF_QIR_CRITERIA_OPTIONS.map(o=>React.createElement(Checkbox,{key:o.key,label:o.label,isChecked:(g.criteria||[]).includes(o.key),onChange:()=>toggleGroupCriteria(g.id,o.key)}))
            )
          ),
          React.createElement('table',{className:'ltable'},
            React.createElement('thead',null,React.createElement('tr',null,['รายการ','กิจกรรมที่จะดำเนินการ','น้ำหนัก',''].map((h,i)=>React.createElement('th',{key:i},h)))),
            React.createElement('tbody',null,g.rows.map((r,i)=>React.createElement('tr',{key:r.id},
              React.createElement('td',null,i+1),
              React.createElement('td',null,React.createElement(InputField,{fieldType:'default',size:'sm',value:r.activity,onChange:v=>updateQir(g.id,r.id,'activity',v)})),
              React.createElement('td',{className:'lqir-weight'},React.createElement(InputField,{fieldType:'default',size:'sm',value:String(r.weight),onChange:v=>updateQir(g.id,r.id,'weight',v.replace(/[^0-9]/g,''))})),
              React.createElement('td',null,
                React.createElement('button',{className:'lqir-remove',onClick:()=>removeQirRow(g.id,r.id)},React.createElement(Icon,{name:'x',size:15}))
              )
            )))
          ),
          React.createElement(Button,{variant:'tertiary',size:'sm',className:'lfc-btn-purple',leadingIcon:React.createElement(Icon,{name:'plus',size:14}),onClick:()=>addQirRow(g.id)},'เพิ่มกิจกรรม'),
          React.createElement('div',{className:'lqir-footer'},
            React.createElement('span',null,'Info :: น้ำหนักรวมกัน ไม่เกิน 100'),
            React.createElement('div',{className:'lqir-total-status'},
              React.createElement('span',{className:'lqir-total'},qirTotal),
              React.createElement('span',{className:'lqir-status-inline'+(qirTotal===100?' is-ok':' is-error')},
                React.createElement(Icon,{name:qirTotal===100?'check':'alert-triangle',size:14}),
                qirTotal===100?'น้ำหนักรวมครบ 100':'ยังไม่ครบ'
              )
            )
          )
        );
      })
    )
  );
}

const NEXTYEAR_LEADING_STEPS=['E6.2.1 งานบริหารจัดการโครงการ','E6.2.2 งานบริหารสัญญา','E6.3.2 งานพัฒนาระบบดิจิทัล'];
const NEXTYEAR_LAGGING_STEPS=['E6.2 กระบวนการบริหารจัดการโครงการ','E6.3 กระบวนการพัฒนาระบบดิจิทัล'];

function NextYearReadonlyTable({label,rows}){
  return React.createElement(React.Fragment,null,
    React.createElement('div',{className:'lmetric-group-label'},label),
    React.createElement('table',{className:'ltable'},
      React.createElement('thead',null,React.createElement('tr',null,['ขั้นตอน','ตัวชี้วัด','เป้าหมายปีถัดไป'].map((h,i)=>React.createElement('th',{key:i},h)))),
      React.createElement('tbody',null,rows.map(r=>React.createElement('tr',{key:r.id},
        React.createElement('td',null,r.subProcess),React.createElement('td',null,r.metric),React.createElement('td',null,r.target)
      )))
    )
  );
}

function NextYearEditableTable({label,stepOptions,rows,setRows}){
  function update(id,field,value){setRows(rows.map(r=>r.id===id?{...r,[field]:value}:r));}
  function addRow(){setRows([...rows,{id:Date.now(),step:stepOptions[0],metric:'',target:''}]);}
  function removeRow(id){setRows(rows.filter(r=>r.id!==id));}
  return React.createElement(React.Fragment,null,
    React.createElement('div',{className:'lmetric-group-label'},label),
    React.createElement('table',{className:'ltable lnextyear-edit-table'},
      React.createElement('thead',null,React.createElement('tr',null,['ขั้นตอน','ตัวชี้วัด','เป้าหมายปีถัดไป',''].map((h,i)=>React.createElement('th',{key:i},h)))),
      React.createElement('tbody',null,rows.map(r=>React.createElement('tr',{key:r.id},
        React.createElement('td',null,
          React.createElement(window.SelectMenu,{value:r.step,onChange:v=>update(r.id,'step',v),options:stepOptions})
        ),
        React.createElement('td',null,React.createElement(Textarea,{size:'sm',rows:2,placeholder:'ระบุตัวชี้วัด',value:r.metric,onChange:v=>update(r.id,'metric',v)})),
        React.createElement('td',{className:'lqir-weight'},React.createElement(InputField,{fieldType:'default',size:'sm',placeholder:'ระบุเป้าหมาย',value:r.target,onChange:v=>update(r.id,'target',v)})),
        React.createElement('td',null,React.createElement('button',{className:'lqir-remove',onClick:()=>removeRow(r.id)},React.createElement(Icon,{name:'x',size:15})))
      )))
    ),
    rows.length===0&&React.createElement('p',{className:'lnextyear-note'},'ยังไม่มีตัวชี้วัดในกลุ่มนี้ — กด "เพิ่มตัวชี้วัด" เพื่อเริ่มบันทึก'),
    React.createElement(Button,{variant:'tertiary',size:'sm',className:'lfc-btn-purple',leadingIcon:React.createElement(Icon,{name:'plus',size:14}),onClick:addRow},'เพิ่มตัวชี้วัด')
  );
}

function NextYearMetricsSection({onStateChange}){
  const [mode,setMode]=React.useState(()=>window.lfFill(5)==='full'?'reuse':null);
  const [leadingRows,setLeadingRows]=React.useState([]);
  const [laggingRows,setLaggingRows]=React.useState([]);
  const [seeded,setSeeded]=React.useState(false);
  const rowsFilled=[...leadingRows,...laggingRows].every(r=>String(r.metric||'').trim()!==''&&String(r.target||'').trim()!=='');
  const complete=mode==='reuse'||(mode==='revise'&&leadingRows.length+laggingRows.length>0&&rowsFilled);
  const state=lfStateOf(mode!==null,complete);
  React.useEffect(()=>{onStateChange&&onStateChange(state);},[state]);
  function chooseReuse(){setMode('reuse');}
  function chooseRevise(){
    if(!seeded){
      setLeadingRows(window.LF_LEADING_METRICS.map((r,i)=>({id:Date.now()+i,step:r.subProcess,metric:r.metric,target:r.target})));
      setLaggingRows(window.LF_LAGGING_METRICS.map((r,i)=>({id:Date.now()+500+i,step:r.subProcess,metric:r.metric,target:r.target})));
      setSeeded(true);
    }
    setMode('revise');
  }
  return React.createElement(SectionCard,{title:'ส่วนที่ 5 — การกำหนดตัวชี้วัดและเป้าหมายของกระบวนการ ประจำปี'},
    React.createElement('div',{className:'lnextyear-card'},
      React.createElement('div',{className:'lnextyear-block-head'},
        React.createElement('h4',{className:'lnextyear-block-title'},'ปีปัจจุบัน')
      ),
      React.createElement('div',{className:'lmetric-group-label'},'ตัวชี้วัดประสิทธิภาพ / ตัวชี้วัดนำ (Leading)'),
      React.createElement('table',{className:'ltable'},
        React.createElement('thead',null,React.createElement('tr',null,['ขั้นตอน','ตัวชี้วัด','เป้าหมายปัจจุบัน'].map((h,i)=>React.createElement('th',{key:i},h)))),
        React.createElement('tbody',null,window.LF_LEADING_METRICS.map(r=>React.createElement('tr',{key:r.id},
          React.createElement('td',null,r.subProcess),React.createElement('td',null,r.metric),React.createElement('td',null,r.target)
        )))
      ),
      React.createElement('div',{className:'lmetric-group-label'},'ตัวชี้วัดประสิทธิผล / ตัวชี้วัดตาม (Lagging)'),
      React.createElement('table',{className:'ltable'},
        React.createElement('thead',null,React.createElement('tr',null,['ขั้นตอน','ตัวชี้วัด','เป้าหมายปัจจุบัน'].map((h,i)=>React.createElement('th',{key:i},h)))),
        React.createElement('tbody',null,window.LF_LAGGING_METRICS.map(r=>React.createElement('tr',{key:r.id},
          React.createElement('td',null,r.subProcess),React.createElement('td',null,r.metric),React.createElement('td',null,r.target)
        )))
      )
    ),
    React.createElement('div',{className:'lqir-spacer'}),
    React.createElement('div',{className:'lnextyear-card'},
      React.createElement('div',{className:'lnextyear-block-head'},
        React.createElement('h4',{className:'lnextyear-block-title'},'ปีถัดไป')
      ),
      React.createElement('p',{className:'lnextyear-empty-text',style:{margin:0}},'เลือกก่อนว่าจะใช้ตัวชี้วัดและเป้าหมายชุดเดิม หรือปรับปรุงใหม่สำหรับปีถัดไป'),
      React.createElement('div',{className:'lnextyear-choice'},
        React.createElement('button',{type:'button',className:'lnextyear-choice-btn'+(mode==='reuse'?' is-active':''),onClick:chooseReuse},
          React.createElement('span',{className:'lnextyear-choice-icon'},React.createElement(Icon,{name:'copy-01',size:18})),
          React.createElement('span',{className:'lnextyear-choice-title'},'ใช้ของเดิม (ปีปัจจุบัน)'),
          React.createElement('span',{className:'lnextyear-choice-desc'},'ใช้ตัวชี้วัดและเป้าหมายชุดเดิมตาม BA master โดยไม่แก้ไข')
        ),
        React.createElement('button',{type:'button',className:'lnextyear-choice-btn'+(mode==='revise'?' is-active':''),onClick:chooseRevise},
          React.createElement('span',{className:'lnextyear-choice-icon'},React.createElement(Icon,{name:'edit',size:18})),
          React.createElement('span',{className:'lnextyear-choice-title'},'ปรับปรุงใหม่'),
          React.createElement('span',{className:'lnextyear-choice-desc'},'ดึงตัวชี้วัดชุดเดิมมาแก้ไข เพิ่ม หรือลบ สำหรับปีถัดไป')
        )
      ),
      mode==='reuse'&&React.createElement('div',{className:'lnextyear-result'},
        React.createElement('p',{className:'lnextyear-note'},React.createElement(Icon,{name:'lock-01',size:14}),'ใช้ตัวชี้วัดและเป้าหมายเดิมตาม BA master — ไม่สามารถแก้ไขได้'),
        React.createElement(NextYearReadonlyTable,{label:'ตัวชี้วัดประสิทธิภาพ / ตัวชี้วัดนำ (Leading)',rows:window.LF_LEADING_METRICS}),
        React.createElement(NextYearReadonlyTable,{label:'ตัวชี้วัดประสิทธิผล / ตัวชี้วัดตาม (Lagging)',rows:window.LF_LAGGING_METRICS})
      ),
      mode==='revise'&&React.createElement('div',{className:'lnextyear-result'},
        React.createElement(NextYearEditableTable,{label:'ตัวชี้วัดประสิทธิภาพ / ตัวชี้วัดนำ (Leading)',stepOptions:NEXTYEAR_LEADING_STEPS,rows:leadingRows,setRows:setLeadingRows}),
        React.createElement('div',{className:'lqir-spacer'}),
        React.createElement(NextYearEditableTable,{label:'ตัวชี้วัดประสิทธิผล / ตัวชี้วัดตาม (Lagging)',stepOptions:NEXTYEAR_LAGGING_STEPS,rows:laggingRows,setRows:setLaggingRows})
      )
    )
  );
}

function KnowledgeCard({item,onChange}){
  function set(field,value){onChange({...item,[field]:value});}
  function toggleList(field,key){
    const list=item[field]||[];
    onChange({...item,[field]:list.includes(key)?list.filter(k=>k!==key):[...list,key]});
  }
  const LOCATIONS=[{key:'kmsi',label:'KM-Si'},{key:'kmcs',label:'KM-CS'},{key:'other',label:'อื่นๆ'}];
  const METHODS=[
    {key:'meeting',label:'การประชุม / บรรยาย / เสวนา'},
    {key:'story',label:'การเล่าประสบการณ์'},
    {key:'practice',label:'การฝึกปฏิบัติ'},
    {key:'lesson',label:'การถอดบทเรียน'},
    {key:'social',label:'Social Media/e-mail'},
    {key:'compile',label:'การรวบรวมแนวปฏิบัติที่ดี (Good Practice Compilation)'}
  ];
  const OUTCOMES=[
    {key:'time',label:'ระยะเวลา'},
    {key:'items',label:'จำนวนชิ้นงานที่เกิดขึ้น'},
    {key:'cost',label:'ลดค่าใช้จ่าย'},
    {key:'innovation',label:'ชิ้นงานนวัตกรรม'}
  ];
  const PROCESS_OPTIONS=[...window.LF_BA_PROCESS_OPTIONS.map(o=>({value:o.key,label:o.label})),{value:'other',label:'อื่นๆ'}];
  function updateEntry(id,field,value){set('entries',(item.entries||[]).map(e=>e.id===id?{...e,[field]:value}:e));}
  function addEntry(){set('entries',[...(item.entries||[]),{id:Date.now(),knowType:'existing',name:'',location:[],locationOther:'',processKey:window.LF_BA_PROCESS_OPTIONS[0].key,processOther:''}]);}
  function removeEntry(id){set('entries',(item.entries||[]).filter(e=>e.id!==id));}
  return React.createElement('div',{className:'card lknow-card2'},
    React.createElement('div',{className:'lknow-section lknow-section--fill'},
      React.createElement('span',{className:'lknow-section-head'},'1. หัวข้อองค์ความรู้',React.createElement('span',{className:'lc-required'},' *')),
      React.createElement('div',{className:'lknow-table-scroll'},
      React.createElement('table',{className:'ltable lknow-table'},
        React.createElement('thead',null,React.createElement('tr',null,
          React.createElement('th',null,'รายการ'),
          React.createElement('th',null,'ประเภทองค์ความรู้'),
          React.createElement('th',{className:'lknow-name-col'},'ระบุชื่อหัวข้อองค์ความรู้'),
          React.createElement('th',null,'ที่อยู่จัดเก็บ'),
          React.createElement('th',null,'สอดคล้องกับกระบวนการ'),
          React.createElement('th',null)
        )),
        React.createElement('tbody',null,(item.entries||[]).map((e,i)=>{
          const namePlaceholder=e.knowType==='new'?'ระบุหัวข้อองค์ความรู้':'ระบุชื่อองค์ความรู้ (Content ID)';
          return React.createElement('tr',{key:e.id},
            React.createElement('td',null,i+1),
            React.createElement('td',null,
              React.createElement(window.SelectMenu,{value:e.knowType,onChange:v=>updateEntry(e.id,'knowType',v),options:[
                {value:'existing',label:'องค์ความรู้เดิม'},
                {value:'new',label:'องค์ความรู้ใหม่'}
              ]})
            ),
            React.createElement('td',{className:'lknow-name-col'},React.createElement(InputField,{fieldType:'default',size:'sm',placeholder:namePlaceholder,value:e.name,onChange:v=>updateEntry(e.id,'name',v)})),
            React.createElement('td',null,
              React.createElement(CheckDropdown,{options:LOCATIONS,value:e.location,onChange:v=>updateEntry(e.id,'location',v),placeholder:'เลือกที่อยู่จัดเก็บ'}),
              (e.location||[]).includes('other')&&React.createElement('div',{className:'lknow-loc-other-input'},
                React.createElement(InputField,{fieldType:'default',size:'sm',placeholder:'ระบุแหล่งที่มา (Link)',value:e.locationOther,onChange:v=>updateEntry(e.id,'locationOther',v)})
              )
            ),
            React.createElement('td',null,
              React.createElement(window.SelectMenu,{value:e.processKey||window.LF_BA_PROCESS_OPTIONS[0].key,onChange:v=>updateEntry(e.id,'processKey',v),options:PROCESS_OPTIONS}),
              e.processKey==='other'&&React.createElement('div',{className:'lknow-loc-other-input'},
                React.createElement(InputField,{fieldType:'default',size:'sm',placeholder:'ระบุชื่อกระบวนการอื่นๆ',value:e.processOther||'',onChange:v=>updateEntry(e.id,'processOther',v)})
              )
            ),
            React.createElement('td',null,(item.entries||[]).length>1&&React.createElement('button',{className:'lqir-remove',onClick:()=>removeEntry(e.id)},React.createElement(Icon,{name:'x',size:15})))
          );
        }))
      )
      ),
      React.createElement(Button,{variant:'tertiary',size:'sm',className:'lfc-btn-purple',leadingIcon:React.createElement(Icon,{name:'plus',size:14}),onClick:addEntry},'เพิ่มองค์ความรู้')
    ),
    React.createElement('div',{className:'lknow-section lknow-section--fill'},
      React.createElement('span',{className:'lknow-section-head'},'2. รูปแบบ/วิธีการในการแลกเปลี่ยนเรียนรู้',React.createElement('span',{className:'lc-required'},' *')),
      React.createElement('div',{className:'lcheck-group lcheck-group--2col'},
        METHODS.map(o=>React.createElement(Checkbox,{key:o.key,size:'sm',label:o.label,isChecked:(item.methods||[]).includes(o.key),onChange:()=>toggleList('methods',o.key)}))
      )
    ),
    React.createElement('div',{className:'lknow-section lknow-section--fill'},
      React.createElement('span',{className:'lknow-section-head'},'3. ผลลัพธ์การแลกเปลี่ยนเรียนรู้',React.createElement('span',{className:'lc-required'},' *')),
      React.createElement('div',{className:'lcheck-group--2col-row'},
        OUTCOMES.map(o=>React.createElement(Checkbox,{key:o.key,size:'sm',label:o.label,isChecked:(item.outcomes||[]).includes(o.key),onChange:()=>toggleList('outcomes',o.key)})),
        React.createElement('div',{className:'lknow-loc-other'},
          React.createElement(Checkbox,{size:'sm',label:'อื่นๆ',isChecked:(item.outcomes||[]).includes('other'),onChange:()=>toggleList('outcomes','other')}),
          (item.outcomes||[]).includes('other')&&React.createElement(InputField,{fieldType:'default',size:'sm',placeholder:'ระบุ',value:item.outcomesOther,onChange:v=>set('outcomesOther',v)})
        )
      ),
      React.createElement('div',{className:'lknow-fields lknow-fields--pair'},
        React.createElement(InputField,{fieldType:'default',size:'sm',label:'รายละเอียดผลลัพธ์ก่อนปรับปรุง',placeholder:'ระบุ',value:item.before,onChange:v=>set('before',v)}),
        React.createElement(InputField,{fieldType:'default',size:'sm',label:'รายละเอียดผลลัพธ์หลังปรับปรุง',placeholder:'ระบุ',value:item.after,onChange:v=>set('after',v)})
      )
    )
  );
}

function knowledgeRowIsComplete(r){
  const entries=r.entries||[];
  const entriesOk=entries.length>0&&entries.every(e=>String(e.name||'').trim()!==''&&(e.location||[]).length>0);
  return entriesOk&&(r.methods||[]).length>0&&(r.outcomes||[]).length>0;
}
function knowledgeRowIsTouched(r){
  return (r.entries||[]).some(e=>String(e.name||'').trim()!==''||(e.location||[]).length>0)
    ||(r.methods||[]).length>0||(r.outcomes||[]).length>0
    ||String(r.before||'').trim()!==''||String(r.after||'').trim()!=='';
}
// Pulled out the same way as lfSeedQirGroups — lets the PDF export reuse the exact
// "certified" knowledge rows without rendering KnowledgeSection.
function lfSeedKnowledgeRows(){
  const fill=window.lfFill(6);
  return window.LF_KNOWLEDGE.map(r=>({
    id:r.id,
    entries:[{id:Date.now()+r.id,knowType:r.type==='existing'?'existing':'new',name:fill==='empty'?'':(r.type==='existing'?(r.contentId||''):(r.topic||'')),location:fill==='empty'?[]:(r.type==='existing'?['kmsi']:['kmcs']),locationOther:'',processKey:window.LF_BA_PROCESS_OPTIONS[0].key,processOther:''}],
    methods:fill==='full'?['meeting','lesson']:[],
    outcomes:fill==='full'?['time']:[],
    outcomesOther:'',
    before:fill==='full'?'ใช้เวลาดำเนินการเฉลี่ย 10 วันทำการ':'',
    after:fill==='full'?'ใช้เวลาดำเนินการเฉลี่ย 6 วันทำการ':''
  }));
}
function KnowledgeSection({onStateChange}){
  const [rows,setRows]=React.useState(lfSeedKnowledgeRows);
  function update(next){setRows(rows.map(r=>r.id===next.id?next:r));}
  function addRow(){setRows([...rows,{id:Date.now(),entries:[{id:Date.now()+1,knowType:'existing',name:'',location:[],locationOther:'',processKey:window.LF_BA_PROCESS_OPTIONS[0].key,processOther:''}],methods:[],outcomes:[],outcomesOther:'',before:'',after:''}]);}
  const state=lfStateOf(rows.some(knowledgeRowIsTouched),rows.every(knowledgeRowIsComplete));
  React.useEffect(()=>{onStateChange&&onStateChange(state);},[state]);
  return React.createElement(SectionCard,{title:'ส่วนที่ 6 — องค์ความรู้ที่ใช้ / องค์ความรู้ใหม่ที่เกิดขึ้นจากการปรับปรุงกระบวนการ'},
    rows.map(item=>React.createElement(KnowledgeCard,{key:item.id,item,onChange:update}))
  );
}

function EffectivenessAndPointSection({onStateChange}){
  const [effState,setEffState]=React.useState('empty');
  const [pointState,setPointState]=React.useState('empty');
  const state=lfCombineStates([effState,pointState]);
  React.useEffect(()=>{onStateChange&&onStateChange(state);},[state]);
  return React.createElement(React.Fragment,null,
    React.createElement(EffectivenessSection,{onStateChange:setEffState}),
    React.createElement('div',{className:'lqir-spacer'}),
    React.createElement(PointSection,{onStateChange:setPointState})
  );
}

const LF_STEPS=[
{key:'meta',label:'ข้อมูลพื้นฐาน',hint:'บันทึกข้อมูลพื้นฐานของกระบวนการและผู้เกี่ยวข้อง',Component:MetaSection},
{key:'diagram-before',label:'แผนภาพก่อนปรับปรุง',hint:'แนบแผนภาพกระบวนการก่อนการปรับปรุง (Work Flow/SIPOC)',Component:DiagramBeforeSection},
{key:'effectiveness',label:'ผลการดำเนินงานตามตัวชี้วัด',hint:'ทบทวนผลการดำเนินงานตามตัวชี้วัดย้อนหลัง 3 ปี และระบุ Critical/Control Point',Component:EffectivenessAndPointSection},
{key:'issues',label:'ประเด็นพิจารณา',hint:'ระบุประเด็นพิจารณาสำหรับการปรับปรุงกระบวนการ และบันทึกกิจกรรม QIR',Component:IssuesPrioritiesSection},
{key:'diagram-after',label:'ผลการปรับปรุงกระบวนการ',hint:'แนบแผนภาพกระบวนการหลังการปรับปรุง',Component:DiagramAfterSection},
{key:'nextyear',label:'ตัวชี้วัดปีถัดไป',hint:'กำหนดตัวชี้วัดและเป้าหมายสำหรับปีถัดไป',Component:NextYearMetricsSection},
{key:'knowledge',label:'องค์ความรู้',hint:'บันทึกองค์ความรู้เดิมและองค์ความรู้ใหม่',Component:KnowledgeSection}
];
// ขั้นตอนที่มีช่องบังคับกรอก (ขั้นตอนอื่นเป็นแนบไฟล์/ตัวเลือกเสริม)
const LF_REQUIRED_STEPS=[2,3,6];

function Stepper({step,setStep,stepState}){
  return React.createElement('div',{className:'lstepper'},
    LF_STEPS.map((s,i)=>{
      const state=(stepState&&stepState[i])||'empty';
      const cls='lstepper-item'+(i===step?' is-active':'')+(state==='complete'?' is-done':'')+(state==='partial'?' is-warning':'');
      const icon=state==='complete'?React.createElement(Icon,{name:'check',size:13})
        :state==='partial'?React.createElement(Icon,{name:'alert-circle',size:13}):i;
      return React.createElement('button',{key:s.key,type:'button',className:cls,onClick:()=>setStep(i)},
        React.createElement('span',{className:'lstepper-num'},icon),
        React.createElement('span',{className:'lstepper-label'},s.label)
      );
    })
  );
}

function FormGuideModal({onClose}){
  const [open,setOpen]=React.useState(0);
  return React.createElement('div',{className:'modal-overlay',onClick:onClose},
    React.createElement('div',{className:'modal-card lfguide-modal',onClick:e=>e.stopPropagation()},
      React.createElement('div',{className:'modal-head'},
        React.createElement('h3',null,'คำอธิบายแบบฟอร์ม'),
        React.createElement('button',{className:'lfa-modal-close',onClick:onClose},React.createElement(Icon,{name:'x',size:18}))
      ),
      React.createElement('div',{className:'lfguide-list'},
        window.LFO_FORM_GUIDE.map((g,i)=>React.createElement('div',{key:i,className:'lfguide-item'+(open===i?' is-open':'')},
          React.createElement('button',{type:'button',className:'lfguide-item-head',onClick:()=>setOpen(o=>o===i?-1:i)},
            React.createElement('span',{className:'lfguide-item-part'},g.part),
            React.createElement('span',{className:'lfguide-item-title'},g.title),
            React.createElement(Icon,{name:open===i?'chevron-down':'chevron-right',size:16})
          ),
          open===i&&React.createElement('p',{className:'lfguide-item-desc'},g.desc)
        ))
      )
    )
  );
}

function IncompleteStepsModal({stepIndexes,onClose,onGoTo}){
  return React.createElement('div',{className:'modal-overlay',onClick:onClose},
    React.createElement('div',{className:'modal-card lincomplete-modal',onClick:e=>e.stopPropagation()},
      React.createElement('div',{className:'lincomplete-body'},
        React.createElement('span',{className:'lincomplete-icon'},React.createElement(Icon,{name:'alert-triangle',size:28})),
        React.createElement('h3',null,'บันทึกข้อมูลไม่ครบถ้วน'),
        React.createElement('p',null,'กรุณากลับไปใส่ข้อมูลในขั้นตอนต่อไปนี้ให้ครบก่อนบันทึก')
      ),
      React.createElement('div',{className:'lincomplete-list'},
        stepIndexes.map(i=>React.createElement('button',{key:LF_STEPS[i].key,type:'button',className:'lincomplete-item',onClick:()=>onGoTo(i)},
          React.createElement('span',{className:'lincomplete-item-icon'},React.createElement(Icon,{name:'alert-triangle',size:15})),
          React.createElement('span',{className:'lincomplete-item-text'},(i+1)+'. '+LF_STEPS[i].label),
          React.createElement(Icon,{name:'chevron-right',size:16})
        ))
      ),
      React.createElement('div',{className:'lmodal-foot'},
        React.createElement(Button,{variant:'secondary',size:'md',onClick:onClose},'ปิด')
      )
    )
  );
}

function SaveAllConfirmModal({onClose,onConfirm,lastEdited}){
  return React.createElement('div',{className:'modal-overlay',onClick:onClose},
    React.createElement('div',{className:'modal-card lsaveconfirm-modal',onClick:e=>e.stopPropagation()},
      React.createElement('div',{className:'lsaveconfirm-body'},
        React.createElement('span',{className:'lsaveconfirm-icon'},React.createElement(Icon,{name:'check-circle',size:28})),
        React.createElement('h3',null,'ยืนยันบันทึกการประเมินและปรับปรุงกระบวนการ',React.createElement('br',null),'ประจำปี 2569'),
        React.createElement('p',null,
          lastEdited&&React.createElement('span',{className:'lsaveconfirm-edited'},'บันทึกการแก้ไขล่าสุด วันที่ '+lastEdited),
          'ระบบจะบันทึกข้อมูลทุกส่วนของแบบฟอร์มนี้ หลังจากกดยืนยันยังสามารถแก้ไขข้อมูลได้อีก'
        )
      ),
      React.createElement('div',{className:'lmodal-foot'},
        React.createElement(Button,{variant:'secondary',size:'md',onClick:onClose},'ยกเลิก'),
        React.createElement(Button,{variant:'primary',size:'md',onClick:onConfirm},'ยืนยัน')
      )
    )
  );
}

// ---- "เลือกขั้นตอนที่ต้องการ Export PDF" ----
// Keys match LF_PDF_SECTION_KEYS in src/shared/learning-form-pdf.jsx. ประเด็นพิจารณา is the
// only one with sub-parts, so a report can carry just its QIR activity block.
const LF_EXPORT_SECTIONS=[
  {key:'meta',label:'ข้อมูลพื้นฐาน'},
  {key:'diagramBefore',label:'แผนภาพก่อนปรับปรุง'},
  {key:'metrics',label:'ผลการดำเนินงานตามตัวชี้วัด'},
  {key:'issues',label:'ประเด็นพิจารณา',children:[
    {key:'issuesTable',label:'ตารางประเด็นพิจารณา'},
    {key:'issuesQir',label:'QIR — บันทึกกิจกรรมที่จะดำเนินการ'}
  ]},
  {key:'diagramAfter',label:'ผลการปรับปรุงกระบวนการ'},
  {key:'nextYear',label:'ตัวชี้วัดปีถัดไป'},
  {key:'knowledge',label:'องค์ความรู้'}
];
function lfExportAllSections(value){
  const out={};
  LF_EXPORT_SECTIONS.forEach(s=>{out[s.key]=value;(s.children||[]).forEach(c=>{out[c.key]=value;});});
  return out;
}

function ExportPdfModal({onClose,onConfirm}){
  const [sel,setSel]=React.useState(()=>lfExportAllSections(true));
  function patch(p){setSel(s=>Object.assign({},s,p));}
  function toggleSection(sec){
    const next=!sel[sec.key];
    const p={[sec.key]:next};
    (sec.children||[]).forEach(c=>{p[c.key]=next;});
    patch(p);
  }
  function toggleChild(sec,child){
    const next=!sel[child.key];
    const p={[child.key]:next};
    // the parent stays on as long as at least one of its parts is still selected
    p[sec.key]=(sec.children||[]).some(c=>c.key===child.key?next:sel[c.key]);
    patch(p);
  }
  const count=LF_EXPORT_SECTIONS.filter(s=>sel[s.key]).length;
  const allOn=LF_EXPORT_SECTIONS.every(s=>sel[s.key]&&(s.children||[]).every(c=>sel[c.key]));
  return React.createElement('div',{className:'modal-overlay',onClick:onClose},
    React.createElement('div',{className:'modal-card lexport-modal',onClick:e=>e.stopPropagation()},
      React.createElement('div',{className:'modal-head'},
        React.createElement('h3',null,'เลือกขั้นตอนที่ต้องการ Export PDF'),
        React.createElement('button',{className:'lfa-modal-close',onClick:onClose},React.createElement(Icon,{name:'x',size:18}))
      ),
      React.createElement('div',{className:'lexport-body'},
        React.createElement('p',{className:'lexport-hint'},'ระบบจะรวมขั้นตอนที่เลือกเป็นไฟล์ PDF เดียว โดยแต่ละขั้นตอนจะขึ้นหน้าใหม่'),
        React.createElement('div',{className:'lexport-all'},
          React.createElement(Checkbox,{label:'เลือกทั้งหมด',isChecked:allOn,onChange:()=>setSel(lfExportAllSections(!allOn))})
        ),
        React.createElement('div',{className:'lexport-list'},
          LF_EXPORT_SECTIONS.map((sec,i)=>React.createElement('div',{key:sec.key,className:'lexport-item'},
            React.createElement(Checkbox,{label:(i+1)+'. '+sec.label,isChecked:!!sel[sec.key],onChange:()=>toggleSection(sec)}),
            sec.children&&sel[sec.key]&&React.createElement('div',{className:'lexport-children'},
              sec.children.map(c=>React.createElement(Checkbox,{key:c.key,size:'sm',label:c.label,isChecked:!!sel[c.key],onChange:()=>toggleChild(sec,c)}))
            )
          ))
        )
      ),
      React.createElement('div',{className:'lmodal-foot'},
        React.createElement(Button,{variant:'secondary',size:'md',onClick:onClose},'ยกเลิก'),
        React.createElement(Button,{variant:'primary',size:'md',isDisabled:count===0,leadingIcon:React.createElement(Icon,{name:'download-01',size:16}),onClick:()=>onConfirm(sel)},'Export PDF ('+count+')')
      )
    )
  );
}

function App(){
  const [year,setYear]=React.useState(window.LF_META.year);
  const [step,setStep]=React.useState(0);
  const [guideOpen,setGuideOpen]=React.useState(false);
  const [draftToast,setDraftToast]=React.useState(null);
  const [saveConfirmOpen,setSaveConfirmOpen]=React.useState(false);
  const [exporting,setExporting]=React.useState(false);
  const [exportOpen,setExportOpen]=React.useState(false);
  const [exportToast,setExportToast]=React.useState(null);
  const [stepState,setStepState]=React.useState(()=>LF_STEPS.map(()=>'empty'));
  const [incompleteSteps,setIncompleteSteps]=React.useState(null);
  const [readOnly,setReadOnly]=React.useState(()=>window.LF_STATUS==='certified');
  const [lastEdited,setLastEdited]=React.useState(()=>window.lfoLastEdited(window.LF_REF));
  const stepContentRef=React.useRef(null);
  const lastStepIndex=LF_STEPS.length-1;
  const prevStepRef=React.useRef(step);
  function setStepStateAt(i,state){
    setStepState(prev=>{
      if(prev[i]===state)return prev;
      const next=[...prev];next[i]=state;return next;
    });
  }
  // ขั้นตอนที่มีช่องบังคับกรอก — ใช้ตัดสินว่าบันทึกทั้งหมดได้หรือยัง
  function findIncompleteSteps(){return LF_REQUIRED_STEPS.filter(i=>stepState[i]!=='complete');}
  React.useEffect(()=>{if(!draftToast)return;const t=setTimeout(()=>setDraftToast(null),2200);return()=>clearTimeout(t);},[draftToast]);
  React.useEffect(()=>{if(!exportToast)return;const t=setTimeout(()=>setExportToast(null),3200);return()=>clearTimeout(t);},[exportToast]);
  React.useEffect(()=>{
    const arrivedAtLast=step===lastStepIndex&&prevStepRef.current!==lastStepIndex;
    prevStepRef.current=step;
    if(arrivedAtLast){
      const incomplete=findIncompleteSteps();
      if(incomplete.length>0)setIncompleteSteps(incomplete);
    }
  },[step,stepState]);
  function handleFinalSaveClick(){
    const incomplete=findIncompleteSteps();
    if(incomplete.length>0){setIncompleteSteps(incomplete);return;}
    setSaveConfirmOpen(true);
  }
  function saveDraft(){
    try{localStorage.setItem('lf_draft_started','1');}catch(e){}
    // ฟอร์มที่ส่งไปแล้วและกำลังแก้ไขอยู่ ไม่ต้องถอยสถานะกลับเป็นร่าง
    if(window.LF_STATUS!=='certified')window.lfoSaveStatus(window.LF_REF,'draft');
    setDraftToast('บันทึกร่างเรียบร้อยแล้ว');
  }
  function confirmSaveAll(){
    const today=window.lfoThaiToday();
    window.lfoSaveLastEdited(window.LF_REF,today);
    // ส่งครบทุกส่วนแล้ว — รายการนี้เปลี่ยนเป็น "ส่งรายงานแล้ว" เมื่อกลับไปหน้าภาพรวม
    window.lfoSaveStatus(window.LF_REF,'certified');
    try{localStorage.setItem('lfo_just_saved','1');}catch(e){}
    window.location.href=window.LF_BACK;
  }
  const canExport=window.LF_STATUS==='certified';
  async function handleExportPdf(sections){
    if(exporting||!canExport)return;
    setExporting(true);
    try{
      await lfPdfEnsureFonts();
      const wants=key=>!sections||sections[key]!==false;
      const [logoBase64,diagramBeforeFile,diagramAfterFile]=await Promise.all([
        lfPdfFetchImageBase64('/assets/pea-logo.png'),
        wants('diagramBefore')&&window.lfFill(1)==='full'?lfPdfFetchImageBase64('/assets/target.png').then(b=>({base64:b})):Promise.resolve(null),
        wants('diagramAfter')&&window.lfFill(4)==='full'?lfPdfFetchImageBase64('/assets/target.png').then(b=>({base64:b})):Promise.resolve(null)
      ]);
      const leading=lfSeedMetricList(window.LF_LEADING_METRICS);
      const lagging=lfSeedMetricList(window.LF_LAGGING_METRICS);
      const issues=lfSeedIssues();
      const qirGroups=lfSeedQirGroups();
      const knowledgeRows=lfSeedKnowledgeRows();
      const opts={
        sections,
        meta:window.LF_META,
        baOptions:window.LF_BA_PROCESS_OPTIONS,
        recorder:{...window.LF_CURRENT_USER,role:'ผู้บันทึกข้อมูล'},
        diagramBefore:diagramBeforeFile,
        diagramAfter:diagramAfterFile,
        logoBase64,
        year:window.LF_META.formYear,
        formGuide:window.LFO_FORM_GUIDE,
        leading,lagging,
        analysisOptions:window.LF_ANALYSIS_OPTIONS,
        followupOptions:window.LF_FOLLOWUP_OPTIONS,
        controlCriteria:window.LF_CONTROL_CRITERIA,
        issues,
        qirGroups,
        qirCriteriaOptions:window.LF_QIR_CRITERIA_OPTIONS,
        leadingCurrent:window.LF_LEADING_METRICS,
        laggingCurrent:window.LF_LAGGING_METRICS,
        leadingNext:window.LF_LEADING_METRICS,
        laggingNext:window.LF_LAGGING_METRICS,
        rows:knowledgeRows,
        locationOptions:[{key:'kmsi',label:'KM-Si'},{key:'kmcs',label:'KM-CS'},{key:'other',label:'อื่นๆ'}],
        methodOptions:[
          {key:'meeting',label:'การประชุม / บรรยาย / เสวนา'},
          {key:'story',label:'การเล่าประสบการณ์'},
          {key:'practice',label:'การฝึกปฏิบัติ'},
          {key:'lesson',label:'การถอดบทเรียน'},
          {key:'social',label:'Social Media/e-mail'},
          {key:'compile',label:'การรวบรวมแนวปฏิบัติที่ดี (Good Practice Compilation)'}
        ],
        outcomeOptions:[
          {key:'time',label:'ระยะเวลา'},
          {key:'items',label:'จำนวนชิ้นงานที่เกิดขึ้น'},
          {key:'cost',label:'ลดค่าใช้จ่าย'},
          {key:'innovation',label:'ชิ้นงานนวัตกรรม'}
        ]
      };
      const docDefinition=window.lfBuildLearningFormPdfDocDefinition(opts);
      const fileName='LearningForm_'+window.LF_META.ba+'_'+window.LF_META.formYear+'.pdf';
      await pdfMake.createPdf(docDefinition).download(fileName);
      setExportToast('สร้าง PDF สำเร็จ · '+fileName);
    }catch(err){
      console.error('export pdf failed',err);
      setExportToast('สร้าง PDF ไม่สำเร็จ กรุณาลองใหม่อีกครั้ง');
    }finally{
      setExporting(false);
    }
  }
  const m=window.LF_META;
  const statusMeta=window.LFO_STATUS_MAP[window.LF_STATUS]||window.LFO_STATUS_MAP.pending;
  const isOverdue=window.LF_STATUS==='overdue';
  return React.createElement(React.Fragment,null,
    React.createElement(window.PageHeader,{
      backHref:window.LF_BACK,
      systemSubtitle:'Learning Form & QIR',
      breadcrumb:[{label:'หน้าหลัก',href:'/'},{label:'ภาพรวม Learning Form',href:window.LF_BACK},{label:'Learning Form · '+window.LF_META.processName}],
      title:React.createElement(React.Fragment,null,window.LF_META.processName,React.createElement('span',{style:{marginLeft:'16px'}},React.createElement(Badge,{label:statusMeta.label,type:'pill-color',color:statusMeta.color,size:'sm'}))),
      actions:React.createElement(React.Fragment,null,
        readOnly&&React.createElement(Button,{variant:'secondary',size:'md',leadingIcon:React.createElement(Icon,{name:'edit',size:16}),onClick:()=>setReadOnly(false)},'แก้ไข'),
        React.createElement('span',{title:canExport?undefined:'Export PDF ได้เมื่อสถานะเป็น "ส่งรายงานแล้ว" เท่านั้น'},
          React.createElement(Button,{variant:'secondary',size:'md',isDisabled:exporting||!canExport,leadingIcon:React.createElement(Icon,{name:'download-01',size:16}),onClick:()=>setExportOpen(true)},exporting?'กำลังสร้าง PDF...':'Export PDF')
        ),
        React.createElement(Button,{variant:'secondary',size:'md',leadingIcon:React.createElement(Icon,{name:'help-circle',size:16}),onClick:()=>setGuideOpen(true)},'คำอธิบายแบบฟอร์ม')
      ),
      subtitle:React.createElement('div',{className:'ltitle-meta'},
        React.createElement('span',{className:'ltitle-meta-item'},m.division),
        React.createElement('span',{className:'ltitle-meta-divider'}),
        React.createElement('span',{className:'ltitle-meta-item'},'จัดทำเมื่อวันที่ '+m.createdDate),
        lastEdited&&React.createElement('span',{className:'ltitle-meta-divider'}),
        lastEdited&&React.createElement('span',{className:'ltitle-meta-item'},'แก้ไขล่าสุดวันที่ '+lastEdited)
      )
    }),
    React.createElement('main',{className:'lcontent'},
      isOverdue&&React.createElement('div',{className:'ltitle-overdue'},
        React.createElement(Icon,{name:'alert-circle',size:16}),
        'เลยกำหนดส่งแล้ว — รอบการจัดทำ '+window.LFO_PERIOD.label+' กรุณาใส่ข้อมูลให้ครบแล้วกดบันทึกทั้งหมดเพื่อส่งรายงาน'
      ),
      React.createElement('div',{className:'lstep-layout'},
        React.createElement(Stepper,{step,setStep,stepState}),
        React.createElement('div',{className:'lstep-main'},
          readOnly&&React.createElement('div',{className:'lreadonly-note'},
            React.createElement(Icon,{name:'lock-01',size:16}),
            'ส่งรายงานแล้ว — แสดงแบบอ่านอย่างเดียว กดปุ่ม "แก้ไข" ด้านบนเพื่อแก้ไขข้อมูล'
          ),
          React.createElement('div',{ref:stepContentRef,className:'lstep-content'+(readOnly?' lstep-content--locked':'')},
            LF_STEPS.map((s,i)=>React.createElement('div',{key:s.key,style:i===step?undefined:{display:'none'}},
              React.createElement(s.Component,{onStateChange:state=>setStepStateAt(i,state)})
            ))
          ),
          React.createElement('div',{className:'lstep-nav'},
            React.createElement(Button,{variant:'secondary',size:'md',isDisabled:step===0,leadingIcon:React.createElement(Icon,{name:'chevron-left',size:16}),onClick:()=>setStep(s=>Math.max(0,s-1))},'ย้อนกลับ'),
            React.createElement('span',{className:'lstep-nav-count'},'ขั้นตอน '+(step+1)+' / '+LF_STEPS.length),
            React.createElement('div',{className:'lstep-nav-right'},
              !readOnly&&React.createElement(Button,{variant:'secondary',size:'md',leadingIcon:React.createElement(Icon,{name:'save-01',size:16}),onClick:saveDraft},'บันทึกร่าง'),
              step<LF_STEPS.length-1?React.createElement(Button,{variant:'primary',size:'md',trailingIcon:React.createElement(Icon,{name:'arrow-right',size:16}),onClick:()=>setStep(s=>Math.min(LF_STEPS.length-1,s+1))},'ถัดไป'):
              !readOnly&&React.createElement(Button,{variant:'primary',size:'md',leadingIcon:React.createElement(Icon,{name:'check',size:16}),onClick:handleFinalSaveClick},'บันทึกทั้งหมด')
            )
          )
        )
      )
    ),
    guideOpen&&React.createElement(FormGuideModal,{onClose:()=>setGuideOpen(false)}),
    exportOpen&&React.createElement(ExportPdfModal,{onClose:()=>setExportOpen(false),onConfirm:sections=>{setExportOpen(false);handleExportPdf(sections);}}),
    saveConfirmOpen&&React.createElement(SaveAllConfirmModal,{onClose:()=>setSaveConfirmOpen(false),onConfirm:confirmSaveAll,lastEdited:lastEdited||window.lfoThaiToday()}),
    incompleteSteps&&React.createElement(IncompleteStepsModal,{stepIndexes:incompleteSteps,onClose:()=>setIncompleteSteps(null),onGoTo:i=>{setStep(i);setIncompleteSteps(null);}}),
    draftToast&&React.createElement('div',{className:'toast'},React.createElement(Icon,{name:'check',size:16}),draftToast),
    exportToast&&React.createElement('div',{className:'toast'},React.createElement(Icon,{name:'check',size:16}),exportToast)
  );
}

export default App;
