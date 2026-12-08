'use client';

// The left sidebar of the legacy SLA Tracking system (Phase 1), reproduced so the
// pages we mock from that system (คู่มือการใช้งาน, FAQs, …) sit in their familiar
// navigation. "กลับหน้าหลัก" is the one item added for the new system — every other
// item belongs to the old system and is not wired up here.
//
// Props:
//   active : key of the current page ('qir' | 'guide' | 'report' | 'faqs' | 'admin-guide' | …),
//            or an array of keys when both a main menu and one of its submenu items
//            belong to the current page, e.g. ['tracking','track-p2']
//   nav    : (optional) keys of the main menu items to keep, e.g. ['qir'] — default: all
//   help   : (optional) false hides the ช่วยเหลือ block
//   helpPosition : (optional) 'top' puts the ช่วยเหลือ block right under กลับหน้าหลัก
//                  instead of at the bottom (for pages that show no main menu)
//   admin  : (optional) false hides the ADMIN block at the bottom
//
// Pair it with legacy-sidebar.css and wrap the page in .lgshell > (sidebar + .lgmain).

const LGSB_NAV=[
  {key:'dashboard',icon:'dots-grid',label:'แดชบอร์ด',group:true,children:[
    {key:'dash-summary',label:'Exclusive Summary'},
    {key:'dash-p2',label:'P2 : กระบวนการแก้ไฟฟ้าขัดข้อง'},
    {key:'dash-p3',label:'P3 : กระบวนการขอใช้ไฟฟ้า'},
    {key:'dash-p3ps',label:'P3: กระบวนการขอใช้ไฟฟ้ากรณีขยายเขต'},
    {key:'dash-p4',label:'P4 : กระบวนการบริการด้านมิเตอร์ กรณีต่อกลับมิเตอร์'},
    {key:'dash-p5',label:'P5 : กระบวนการตอบข้อร้องเรียน'},
    {key:'dash-p6',label:'P6 : กระบวนการดับไฟล่วงหน้าแบบมีแผน'},
    {key:'dash-p9',label:'P9 : กระบวนการโอนชื่อผู้ใช้ไฟฟ้าและเปลี่ยนหลักทรัพย์ค้ำประกัน'},
    {key:'dash-p10',label:'P10 : กระบวนการจ่ายคืนหลักประกันการใช้ไฟฟ้า'}
  ]},
  {key:'tracking',icon:'target-04',label:'ติดตาม',group:true,children:[
    {key:'track-p2',label:'P2 : กระบวนการแก้กระแสไฟฟ้าขัดข้อง'},
    {key:'track-p3',label:'P3 : กระบวนการขอใช้ไฟฟ้า'},
    {key:'track-p3ps',label:'P3: กระบวนการขอใช้ไฟฟ้ากรณีขยายเขต'},
    {key:'track-p4',label:'P4 : กระบวนการด้านมิเตอร์ กรณีต่อกลับมิเตอร์'},
    {key:'track-p5',label:'P5 : กระบวนการตอบข้อร้องเรียน'},
    {key:'track-p6',label:'P6 : กระบวนการดับไฟล่วงหน้าแบบมีแผน'},
    {key:'track-p9',label:'P9 : กระบวนการโอนชื่อผู้ใช้ไฟฟ้าและเปลี่ยนหลักทรัพย์ค้ำประกัน'},
    {key:'track-p10',label:'P10 : กระบวนงานการจ่ายคืนหลักประกันการใช้ไฟฟ้า'}
  ]},
  {key:'qir',icon:'check-verified-01',label:'ข้อเสนอโอกาสในการปรับปรุงฯ (QIR)',group:true,children:[
    {key:'qir-annual',label:'P1-P11 / QIR ประจำปี'},
    {key:'qir-quarterly',label:'ติดตามผลรายไตรมาส',children:[
      {key:'qir-q-org',label:'ระดับองค์กร'},
      {key:'qir-q-org-add',label:'เพิ่ม QIR ระดับองค์กร'},
      {key:'qir-q-line',label:'ระดับสายงาน/สำนัก'},
      {key:'qir-q-zone',label:'ระดับการไฟฟ้าเขต'}
    ]}
  ]},
  {key:'requests',icon:'clipboard',label:'สรุปคำร้อง',group:true,children:[
    {key:'req-own',label:'ติดตามงานตัวเอง'},
    {key:'req-unit',label:'ติดตามงานหน่วยงาน'}
  ]},
  {key:'baqms',icon:'layers-three-01',label:'ระบบประเมินสถาปัตยกรรม (BAQMS)'}
];
const LGSB_HELP_NAV=[
  {key:'guide',icon:'book',label:'คู่มือการใช้งาน',href:'/user-guide'},
  {key:'report',icon:'alert-circle',label:'แจ้งปัญหาและข้อเสนอแนะ'},
  {key:'faqs',icon:'message-chat-circle',label:'FAQs',href:'/faqs'}
];
const LGSB_ADMIN_NAV=[
  {key:'admin-guide',icon:'book',label:'คู่มือการใช้งาน',href:'/admin-guide'},
  {key:'admin-notify',icon:'alert-circle',label:'การแจ้งเตือน',href:'/admin-notification'},
  {key:'admin-report',icon:'alert-circle',label:'แจ้งปัญหาและข้อเสนอแนะ',href:'/admin-report-issue'},
  {key:'admin-faqs',icon:'message-chat-circle',label:'FAQs',href:'/admin-faqs'}
];

// เมนูที่มี children กางได้จริง (ตั้งต้นกางไว้ถ้าหน้าปัจจุบันอยู่ข้างใน) ส่วนเมนูที่
// มีแค่ group:true เป็นหัวข้อของระบบเดิมที่ยังไม่ได้ทำ จึงเป็นลิงก์ว่างพร้อมลูกศรเหมือนเดิม
function lgsbKeys(active){return Array.isArray(active)?active:(active?[active]:[]);}
function lgsbHasActive(item,keys){
  return (item.children||[]).some(ch=>keys.includes(ch.key)||lgsbHasActive(ch,keys));
}

function LgsbItem({item,active,depth,defaultOpen}){
  const d=depth||0;
  const keys=lgsbKeys(active);
  const isActive=!!item.key&&keys.includes(item.key);
  const hasChildren=!!(item.children&&item.children.length);
  // เมนูของหน้าปัจจุบันกางค้างไว้เสมอ (พับไม่ได้) และใช้ลูกศรชี้ลงตลอด
  const locked=isActive&&hasChildren;
  const [expanded,setExpanded]=React.useState(!!defaultOpen||lgsbHasActive(item,keys));
  const open=locked||expanded;
  const className='lgsb-item'+(isActive?' is-active':'')+(d?' lgsb-item--sub':'');
  const style=d?{paddingLeft:(10+d*20)+'px'}:undefined;
  const inner=[
    item.icon&&React.createElement(Icon,{key:'i',name:item.icon,size:19}),
    React.createElement('span',{key:'l'},item.label),
    (hasChildren||item.group)&&React.createElement(Icon,{key:'c',name:open&&!locked?'chevron-up':'chevron-down',size:15,className:'lgsb-chevron'})
  ];
  const row=hasChildren&&!locked
    ?React.createElement('button',{type:'button',className,style,onClick:()=>setExpanded(o=>!o)},inner)
    :React.createElement('a',{href:isActive?'#':(item.href||'#'),className,style},inner);
  if(!hasChildren)return row;
  return React.createElement(React.Fragment,null,
    row,
    // เมนูย่อยที่อยู่ใต้เมนูของหน้าปัจจุบันกางไว้ให้เห็นทั้งหมดตั้งแต่แรก (ยังพับเองได้)
    open&&item.children.map((ch,i)=>React.createElement(LgsbItem,{key:ch.key||i,item:ch,active,depth:d+1,defaultOpen:locked||defaultOpen}))
  );
}

// จำสถานะเปิด/หุบของ sidebar ไว้ข้ามหน้า เพราะหน้าในกลุ่มนี้ลิงก์หากันไปมา
// ถ้าไม่จำไว้ พอกดเข้าหน้าถัดไป sidebar จะเด้งกลับมากางเองทุกครั้ง
const LGSB_OPEN_KEY='lgsb_open';
function lgsbReadOpen(){
  try{return localStorage.getItem(LGSB_OPEN_KEY)!=='0';}catch(e){return true;}
}
function lgsbWriteOpen(v){
  try{localStorage.setItem(LGSB_OPEN_KEY,v?'1':'0');}catch(e){}
}

function LegacySidebar({active,nav,help,admin,helpPosition}){
  const mainNav=nav?LGSB_NAV.filter(it=>nav.includes(it.key)):LGSB_NAV;
  const showHelp=help!==false;
  const helpOnTop=showHelp&&helpPosition==='top';
  const showAdmin=admin!==false;
  // ตั้งต้นกางไว้เสมอแล้วค่อยอ่านค่าที่จำไว้หลัง mount เพื่อไม่ให้ HTML ฝั่ง server ต่างจาก client
  const [open,setOpen]=React.useState(true);
  React.useEffect(()=>{setOpen(lgsbReadOpen());},[]);
  function toggle(){setOpen(v=>{lgsbWriteOpen(!v);return !v;});}
  // ตอนหุบยังเห็นไอคอนของทุกเมนูหลัก กดแล้วกางกลับมาเพื่อเลือกเมนูย่อย
  if(!open)return React.createElement('aside',{className:'lgsb lgsb--collapsed'},
    React.createElement('button',{type:'button',className:'lgsb-toggle',onClick:toggle,title:'เปิดเมนู','aria-label':'เปิดเมนู'},
      React.createElement(Icon,{name:'menu-01',size:20})
    ),
    React.createElement('a',{href:'/',className:'lgsb-toggle',title:'กลับหน้าหลัก','aria-label':'กลับหน้าหลัก'},
      React.createElement(Icon,{name:'home',size:20})
    ),
    (helpOnTop?LGSB_HELP_NAV:mainNav).map(it=>React.createElement(it.href?'a':'button',{key:it.key,type:'button',href:it.href,className:'lgsb-toggle'+(lgsbKeys(active).includes(it.key)?' is-active':''),onClick:it.href?undefined:toggle,title:it.label,'aria-label':it.label},
      React.createElement(Icon,{name:it.icon,size:20})
    ))
  );
  return React.createElement('aside',{className:'lgsb'},
    React.createElement('div',{className:'lgsb-brand'},
      React.createElement('img',{src:'/sla-logo.svg',alt:'SLA',className:'lgsb-logo',width:36,height:36}),
      React.createElement('span',{className:'lgsb-brand-text'},'SLA Tracking'),
      React.createElement('button',{type:'button',className:'lgsb-toggle lgsb-toggle--inline',onClick:toggle,title:'หุบเมนู','aria-label':'หุบเมนู'},
        React.createElement(Icon,{name:'menu-01',size:20})
      )
    ),
    React.createElement('nav',{className:'lgsb-nav'},
      React.createElement('a',{href:'/',className:'lgsb-item lgsb-item--back'},
        React.createElement(Icon,{name:'home',size:19}),
        React.createElement('span',null,'กลับหน้าหลัก')
      ),
      helpOnTop&&LGSB_HELP_NAV.map((it,i)=>React.createElement(LgsbItem,{key:'h'+i,item:it,active})),
      mainNav.map(it=>React.createElement(LgsbItem,{key:it.key,item:it,active}))
    ),
    ((showHelp&&!helpOnTop)||showAdmin)&&React.createElement('div',{className:'lgsb-footer'},
      showHelp&&!helpOnTop&&LGSB_HELP_NAV.map((it,i)=>React.createElement(LgsbItem,{key:i,item:it,active})),
      showAdmin&&React.createElement('div',{className:'lgsb-section'},'ADMIN'),
      showAdmin&&LGSB_ADMIN_NAV.map((it,i)=>React.createElement(LgsbItem,{key:'a'+i,item:it,active}))
    )
  );
}

Object.assign(window,{LegacySidebar});
