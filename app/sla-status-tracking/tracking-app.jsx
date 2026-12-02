import Image from 'next/image';
import Link from 'next/link';
const {Button,Badge,InputField}=window.DesignSystem_cbd181;

// จำสถานะเปิด/หุบของ sidebar ไว้ เพื่อไม่ให้กลับมากางเองทุกครั้งที่โหลดหน้าใหม่
const TSB_OPEN_KEY='tsb_open';
function tsbReadOpen(){try{return localStorage.getItem(TSB_OPEN_KEY)!=='0';}catch(e){return true;}}
function tsbWriteOpen(v){try{localStorage.setItem(TSB_OPEN_KEY,v?'1':'0');}catch(e){}}

// เมนูย่อยของ "สรุปคำร้อง" — mockup ของระบบเดิม ยังไม่ได้ต่อหน้าจริง
const TSB_SUMMARY_ITEMS=['ติดตามงานตัวเอง','ติดตามงานหน่วยงาน'];

function Sidebar(){
  const [open,setOpen]=React.useState(true);
  const [sumOpen,setSumOpen]=React.useState(true);
  // ตั้งต้นกางไว้ก่อนแล้วค่อยอ่านค่าที่จำไว้หลัง mount เพื่อให้ HTML ฝั่ง server ตรงกับ client
  const [shown,setShown]=React.useState(true);
  React.useEffect(()=>{setShown(tsbReadOpen());},[]);
  function toggleShown(){setShown(v=>{tsbWriteOpen(!v);return !v;});}
  // ตอนหุบยังเห็นไอคอนของทุกเมนูหลัก กดแล้วกางกลับมาเพื่อเลือกเมนูย่อย
  if(!shown)return React.createElement('aside',{className:'tsb tsb--collapsed'},
    React.createElement('button',{type:'button',className:'tsb-toggle',onClick:toggleShown,title:'เปิดเมนู','aria-label':'เปิดเมนู'},React.createElement(Icon,{name:'menu-01',size:20})),
    React.createElement(Link,{href:'/',className:'tsb-toggle',title:'กลับหน้าหลัก','aria-label':'กลับหน้าหลัก'},React.createElement(Icon,{name:'home',size:20})),
    React.createElement('button',{type:'button',className:'tsb-toggle is-active',onClick:toggleShown,title:'ติดตามสถานะ','aria-label':'ติดตามสถานะ'},React.createElement(Icon,{name:'clock',size:20})),
    React.createElement('button',{type:'button',className:'tsb-toggle',onClick:toggleShown,title:'สรุปคำร้อง','aria-label':'สรุปคำร้อง'},React.createElement(Icon,{name:'clipboard',size:20}))
  );
  return React.createElement('aside',{className:'tsb'},
    React.createElement('div',{className:'tsb-brand'},
      React.createElement(Image,{src:'/sla-logo.svg',alt:'SLA',className:'tsb-logo',width:36,height:36}),
      React.createElement('span',{className:'tsb-brand-text'},'SLA Tracking System'),
      React.createElement('button',{type:'button',className:'tsb-toggle tsb-toggle--inline',onClick:toggleShown,title:'หุบเมนู','aria-label':'หุบเมนู'},React.createElement(Icon,{name:'menu-01',size:20}))
    ),
    React.createElement('nav',{className:'tsb-nav'},
      React.createElement(Link,{href:'/',className:'tsb-item tsb-item--back'},React.createElement(Icon,{name:'home',size:19}),React.createElement('span',null,'กลับหน้าหลัก')),
      React.createElement('div',{className:'tsb-group'},
        React.createElement(Button,{variant:'tertiary',size:'md',className:'tsb-item tsb-group-head',leadingIcon:React.createElement(Icon,{name:'clock',size:19}),trailingIcon:React.createElement(Icon,{name:open?'chevron-down':'chevron-right',size:15}),onClick:()=>setOpen(v=>!v)},'ติดตามสถานะ'),
        open&&React.createElement('div',{className:'tsb-sub'},
          window.NAV_ITEMS[1].children.map((c,i)=>React.createElement('a',{key:c.key,href:'#',className:'tsb-sub-item'+(i===0?' is-active':'')},c.label))
        )
      ),
      React.createElement('div',{className:'tsb-group'},
        React.createElement(Button,{variant:'tertiary',size:'md',className:'tsb-item tsb-group-head',leadingIcon:React.createElement(Icon,{name:'clipboard',size:19}),trailingIcon:React.createElement(Icon,{name:sumOpen?'chevron-down':'chevron-right',size:15}),onClick:()=>setSumOpen(v=>!v)},'สรุปคำร้อง'),
        sumOpen&&React.createElement('div',{className:'tsb-sub'},
          TSB_SUMMARY_ITEMS.map(label=>React.createElement('a',{key:label,href:'#',className:'tsb-sub-item'},label))
        )
      )
    ),
    React.createElement('div',{className:'tsb-footer'},
      React.createElement('a',{href:'#',className:'tsb-item'},React.createElement(Icon,{name:'book',size:19}),React.createElement('span',null,'คู่มือ')),
      React.createElement('a',{href:'#',className:'tsb-item'},React.createElement(Icon,{name:'alert-triangle',size:19}),React.createElement('span',null,'แจ้งปัญหาและข้อเสนอแนะ')),
      React.createElement('a',{href:'#',className:'tsb-item'},React.createElement(Icon,{name:'help-circle',size:19}),React.createElement('span',null,'FAQs'))
    )
  );
}

function KpiCards(){
  return React.createElement('section',{className:'tkpi-grid'},
    window.KPI.map(k=>React.createElement('div',{key:k.key,className:'tkpi-card',style:{background:k.bg,borderColor:k.border}},
      React.createElement('span',{className:'tkpi-label'},k.label),
      React.createElement('span',{className:'tkpi-value',style:{color:k.color}},k.value)
    ))
  );
}

function SearchBar(){
  return React.createElement('div',{className:'card search-card'},
    React.createElement('div',{className:'search-row'},
      React.createElement('div',{className:'search-input-wrap'},
        React.createElement(InputField,{fieldType:'default',label:'ค้นหา',placeholder:'ค้นหาหมายเลขเหตุการณ์',size:'md',leadingIcon:React.createElement(Icon,{name:'search',size:18})})
      ),
      React.createElement('div',{className:'search-actions'},
        React.createElement(Button,{variant:'secondary',size:'md',leadingIcon:React.createElement(Icon,{name:'settings',size:16})},'ตัวกรอง ',React.createElement('span',{className:'filter-count'},'3')),
        React.createElement(Button,{variant:'primary',size:'md',leadingIcon:React.createElement(Icon,{name:'search',size:16})},'ค้นหา')
      )
    )
  );
}

function FilterChips(){
  return React.createElement('div',{className:'filter-row'},
    React.createElement('span',{className:'filter-row-label'},'ตัวกรอง :'),
    window.FILTERS.map((f,i)=>React.createElement('span',{key:i,className:'filter-chip'},f,React.createElement(Icon,{name:'x',size:14}))),
    React.createElement('div',{className:'filter-spacer'}),
    React.createElement(Button,{variant:'secondary',size:'sm',trailingIcon:React.createElement(Icon,{name:'chevron-down',size:15})},React.createElement(Icon,{name:'download',size:16}),' ส่งออกข้อมูล')
  );
}

function Tabs({active,setActive}){
  return React.createElement('div',{className:'tabs-row'},
    window.TABS.map(t=>React.createElement(Button,{key:t.key,variant:'tertiary',size:'md',className:'tab-btn'+(active===t.key?' is-active':''),onClick:()=>setActive(t.key)},
      t.label,React.createElement('span',{className:'tab-count'},t.count)
    ))
  );
}

function DataTable(){
  const cols=['ลำดับ','หมายเลขเหตุการณ์','กฟภ. ที่รับผิดชอบ','วันที่เริ่มดับไฟ','สถานะคำร้อง','สถานะ SLA'];
  return React.createElement('table',{className:'data-table'},
    React.createElement('thead',null,React.createElement('tr',null,
      cols.map(c=>React.createElement('th',{key:c},c,React.createElement(Icon,{name:'chevron-down',size:13,className:'th-sort'})))
    )),
    React.createElement('tbody',null,
      window.ROWS.map(r=>{
        const tag=window.slaTag(r.sla);
        return React.createElement('tr',{key:r.id},
          React.createElement('td',null,r.id),
          React.createElement('td',null,React.createElement('a',{href:'#',className:'case-link'},r.caseNo)),
          React.createElement('td',null,r.ba),
          React.createElement('td',null,r.date),
          React.createElement('td',null,r.status),
          React.createElement('td',null,React.createElement('span',{className:'sla-pill',style:{background:tag.bg,color:tag.color}},tag.label))
        );
      })
    )
  );
}

function TablePagination(){
  const [perPage,setPerPage]=React.useState('10');
  return React.createElement('div',{className:'pagination-row'},
    React.createElement('div',{className:'pagination-info'},
      'แสดง 1 ถึง '+perPage+' จาก 106 รายการ ',
      React.createElement(window.SelectMenu,{style:{width:'80px',display:'inline-block'},value:perPage,onChange:setPerPage,options:['10','25','50','100']})
    ),
    React.createElement('div',{className:'pagination-controls'},
      ['«','‹','1','2','…','10','11','»'].map((p,i)=>React.createElement(Button,{key:i,variant:'tertiary',size:'sm',className:'page-btn'+(p==='1'?' is-active':'')},p))
    )
  );
}

function App(){
  const [tab,setTab]=React.useState('all');
  return React.createElement(React.Fragment,null,
    React.createElement('div',{className:'tsnote'},
      React.createElement(Icon,{name:'alert-triangle',size:18}),
      React.createElement('div',null,
        React.createElement('strong',null,'หมายเหตุสำหรับทีมพัฒนา'),
        React.createElement('p',null,'หน้านี้ให้เชื่อมต่อข้อมูลไปที่ระบบ SLA Tracking (Phase 1)'),
        React.createElement('p',null,'ให้เชื่อมมาจากหน้า ',
          React.createElement('a',{className:'tsnote-link',href:'https://slatracking-dev.pea.co.th/tracking?stage=p3',target:'_blank',rel:'noreferrer'},'https://slatracking-dev.pea.co.th/tracking?stage=p3'),
          ' โดยข้อมูลที่แสดงให้ผูกกับผู้ใช้ที่ล็อกอินเข้ามา'
        )
      )
    ),
    React.createElement('div',{className:'shell'},
      React.createElement(Sidebar,null),
      React.createElement('div',{className:'main-col'},
        React.createElement(window.PageHeader,{
          backHref:'/',
          avatarText:'มจ',
          breadcrumb:[{label:'ติดตามสถานะ'},{label:'P2 : กระบวนการแก้กระแสไฟฟ้าขัดข้อง'}],
          title:'P2 : กระบวนการแก้กระแสไฟฟ้าขัดข้อง'
        }),
        React.createElement('main',{className:'content'},
          React.createElement(KpiCards,null),
          React.createElement(SearchBar,null),
          React.createElement(FilterChips,null),
          React.createElement('div',{className:'card table-card'},
            // แท็บย้ายลงมาอยู่หัวตาราง ใต้แถวผลลัพธ์ตัวกรอง (เดิมอยู่บน page header)
            React.createElement(Tabs,{active:tab,setActive:setTab}),
            React.createElement('div',{className:'table-scroll'},React.createElement(DataTable,null)),
            React.createElement(TablePagination,null)
          )
        )
      )
    )
  );
}

export default App;
