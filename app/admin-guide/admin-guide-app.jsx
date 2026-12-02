const {Button,Toggle}=window.DesignSystem_cbd181;

// Mock of the admin "จัดการคู่มือการใช้งาน" screen from the legacy SLA Tracking system
// (Phase 1), shown inside that system's own sidebar (window.LegacySidebar). The list
// and its detail panel are static — the real records live in the old system, so the
// dev note at the top says where to connect it from.
const AG_MANUALS=[
  {id:1,name:'ชื่อคู่มือ',type:'รูปภาพ',desc:'คำอธิบาย',file:'ชื่อคู่มือ',ext:'JPEG',active:true},
  {id:2,name:'คู่มือการใช้งาน P1-R11',type:'PDF',desc:'การใช้งานในไตรมาส',file:'คู่มือ P1-R11',ext:'PDF',active:true},
  {id:3,name:'คู่มือ 2',type:'PDF',desc:'คู่มือฉบับที่ 2',file:'คู่มือ 2',ext:'PDF',active:true},
  {id:4,name:'ชื่อคู่มือ',type:'รูปภาพ',desc:'คำอธิบาย',file:'ชื่อคู่มือ',ext:'JPEG',active:false},
  {id:5,name:'อัพเดทคู่มือใหม่',type:'PDF',desc:'คู่มือฉบับปรับปรุง',file:'อัพเดทคู่มือใหม่',ext:'PDF',active:true},
  {id:6,name:'TEST092026',type:'PDF',desc:'TEST092026',file:'TEST092026',ext:'PDF',active:false},
  {id:7,name:'PDF',type:'PDF',desc:'PDF',file:'PDF',ext:'PDF',active:true},
  {id:8,name:'คู่มือการใช้งาน p6',type:'PDF',desc:'p6',file:'คู่มือ p6',ext:'PDF',active:true},
  {id:9,name:'คู่มือการใช้งานติดตามสถานะ p5',type:'PDF',desc:'p5',file:'คู่มือ p5',ext:'PDF',active:true}
];

function DetailRow({label,children}){
  return React.createElement('div',{className:'amdrow'},
    React.createElement('span',{className:'amdrow-label'},label),
    React.createElement('div',{className:'amdrow-value'},children)
  );
}

function App(){
  const [search,setSearch]=React.useState('');
  const [selectedId,setSelectedId]=React.useState(AG_MANUALS[0].id);
  const [actives,setActives]=React.useState(()=>{
    const o={};AG_MANUALS.forEach(m=>{o[m.id]=m.active;});return o;
  });
  const q=search.trim().toLowerCase();
  const list=q?AG_MANUALS.filter(m=>m.name.toLowerCase().includes(q)):AG_MANUALS;
  const selected=AG_MANUALS.find(m=>m.id===selectedId);
  return React.createElement(React.Fragment,null,
    React.createElement('div',{className:'lgnote'},
      React.createElement(Icon,{name:'alert-triangle',size:18}),
      React.createElement('div',null,
        React.createElement('strong',null,'หมายเหตุสำหรับทีมพัฒนา'),
        React.createElement('p',null,'หน้านี้เป็นตัวอย่างหน้าจอ ยังไม่เชื่อมข้อมูลจริง — รายการคู่มือและการเพิ่ม/แก้ไข/ลบทั้งหมดอยู่ในระบบเดิม (SLA Tracking Phase 1)'),
        React.createElement('p',null,'ให้เชื่อมมาจากหน้า ',
          React.createElement('a',{className:'lgnote-link',href:'https://slatracking-dev.pea.co.th/admin/guide',target:'_blank',rel:'noreferrer'},'https://slatracking-dev.pea.co.th/admin/guide'),
          ' โดยแสดงผลอยู่ภายในระบบใหม่ ไม่ให้ผู้ใช้หลุดออกไปยังระบบเดิม'
        )
      )
    ),
    React.createElement('div',{className:'lgshell'},
      React.createElement(window.LegacySidebar,{active:'admin-guide'}),
      React.createElement('div',{className:'lgmain'},
        React.createElement(window.PageHeader,{
          backHref:'/',
          breadcrumb:[{label:'หน้าหลัก',href:'/'},{label:'Admin'},{label:'คู่มือการใช้งาน'}],
          title:'คู่มือการใช้งาน',
          subtitle:'เพิ่ม แก้ไข และเปิด/ปิดการแสดงคู่มือการใช้งานที่ผู้ใช้เห็นในระบบ',
          actions:React.createElement(Button,{variant:'primary',size:'md',leadingIcon:React.createElement(Icon,{name:'plus',size:16})},'เพิ่ม')
        }),
        React.createElement('main',{className:'amdcontent'},
          React.createElement('div',{className:'card amdside'},
            React.createElement('div',{className:'amdsearch'},
              React.createElement(Icon,{name:'search',size:18}),
              React.createElement('input',{placeholder:'ค้นหา...',value:search,onChange:e=>setSearch(e.target.value)})
            ),
            list.length===0
              ?React.createElement('div',{className:'amdside-empty'},'ไม่พบคู่มือที่ตรงกับคำค้นหา')
              :React.createElement('div',{className:'amdside-list'},
                  list.map(m=>React.createElement('button',{key:m.id,type:'button',
                    className:'amdside-item'+(m.id===selectedId?' is-active':''),
                    onClick:()=>setSelectedId(m.id)},m.name))
                )
          ),
          React.createElement('div',{className:'card amddetail'},
            React.createElement('div',{className:'amddetail-head'},
              React.createElement('span',{className:'amddetail-title'},selected.name),
              React.createElement(Toggle,{size:'md',isChecked:!!actives[selected.id],ariaLabel:'เปิด/ปิดการแสดงคู่มือนี้',
                onChange:checked=>setActives(a=>Object.assign({},a,{[selected.id]:checked}))}),
              React.createElement('div',{className:'amddetail-actions'},
                React.createElement('button',{type:'button',className:'amdicon-btn',title:'แก้ไข','aria-label':'แก้ไข'},React.createElement(Icon,{name:'edit',size:20})),
                React.createElement('button',{type:'button',className:'amdicon-btn amdicon-btn--danger',title:'ลบ','aria-label':'ลบ'},React.createElement(Icon,{name:'trash',size:20}))
              )
            ),
            React.createElement('div',{className:'amddetail-body'},
              React.createElement(DetailRow,{label:'ชื่อคู่มือ'},selected.name),
              React.createElement(DetailRow,{label:'ประเภทคู่มือ'},selected.type),
              React.createElement(DetailRow,{label:'คำอธิบาย'},selected.desc),
              React.createElement(DetailRow,{label:'อัพโหลด'},
                React.createElement('div',{className:'agfile'},
                  React.createElement('span',{className:'agfile-icon'},
                    React.createElement(Icon,{name:'file-text',size:28}),
                    React.createElement('span',{className:'agfile-ext'},selected.ext)
                  ),
                  React.createElement('span',{className:'agfile-name'},selected.file),
                  React.createElement('button',{type:'button',className:'amdicon-btn',title:'ดูไฟล์','aria-label':'ดูไฟล์'},React.createElement(Icon,{name:'eye',size:20}))
                )
              )
            )
          )
        )
      )
    )
  );
}

export default App;
