// Mock of the "คู่มือการใช้งาน" page that already exists in the legacy SLA Tracking
// system (Phase 1), shown inside that system's own sidebar (window.LegacySidebar).
// Only the layout is reproduced — the real list of manuals lives in the old system,
// so the dev note at the top says where to connect it from.
const GUIDE_ITEMS=[
  {title:'ชื่อคู่มือ',desc:'คำอธิบาย'},
  {title:'คู่มือการใช้งาน P1-R11',desc:'การใช้งานในไตรมาส'},
  {title:'ชื่อคู่มือ',desc:'คำอธิบาย'},
  {title:'TEST092026',desc:'TEST092026'},
  {title:'PDF',desc:'PDF'},
  {title:'คู่มือการใช้งาน p6',desc:'p6'}
];

function App(){
  const [search,setSearch]=React.useState('');
  const q=search.trim().toLowerCase();
  const items=q?GUIDE_ITEMS.filter(it=>(it.title+' '+it.desc).toLowerCase().includes(q)):GUIDE_ITEMS;
  return React.createElement(React.Fragment,null,
    React.createElement('div',{className:'lgnote'},
      React.createElement(Icon,{name:'alert-triangle',size:18}),
      React.createElement('div',null,
        React.createElement('strong',null,'หมายเหตุสำหรับทีมพัฒนา'),
        React.createElement('p',null,'หน้านี้เป็นตัวอย่างหน้าจอ ยังไม่เชื่อมข้อมูลจริง — รายการคู่มือและเมนูด้านซ้ายทั้งหมดอยู่ในระบบเดิม (SLA Tracking Phase 1)'),
        React.createElement('p',null,'ให้เชื่อมมาจากหน้า ',
          React.createElement('a',{className:'lgnote-link',href:'https://slatracking-dev.pea.co.th/guide',target:'_blank',rel:'noreferrer'},'https://slatracking-dev.pea.co.th/guide'),
          ' โดยแสดงผลอยู่ภายในระบบใหม่ ไม่ให้ผู้ใช้หลุดออกไปยังระบบเดิม'
        )
      )
    ),
    React.createElement('div',{className:'lgshell'},
      React.createElement(window.LegacySidebar,{active:'guide',nav:[],admin:false,helpPosition:'top'}),
      React.createElement('div',{className:'lgmain'},
        React.createElement(window.PageHeader,{
          backHref:'/',
          breadcrumb:[{label:'หน้าหลัก',href:'/'},{label:'คู่มือการใช้งาน'}],
          title:'คู่มือการใช้งาน',
          subtitle:'รวมคู่มือการใช้งานระบบ PEA-SLA Tracking ทุกส่วนงาน'
        }),
        React.createElement('main',{className:'ugcontent'},
          React.createElement('div',{className:'ugsearch'},
            React.createElement(Icon,{name:'search',size:18}),
            React.createElement('input',{placeholder:'ค้นหา',value:search,onChange:e=>setSearch(e.target.value)})
          ),
          items.length===0
            ?React.createElement('div',{className:'ugempty'},'ไม่พบคู่มือที่ตรงกับคำค้นหา')
            :React.createElement('div',{className:'uglist'},
                items.map((it,i)=>React.createElement('a',{key:i,className:'ugitem',href:'#'},
                  React.createElement('div',null,
                    React.createElement('div',{className:'ugitem-title'},it.title),
                    React.createElement('div',{className:'ugitem-desc'},it.desc)
                  ),
                  React.createElement(Icon,{name:'chevron-right',size:18})
                ))
              )
        )
      )
    )
  );
}

export default App;
