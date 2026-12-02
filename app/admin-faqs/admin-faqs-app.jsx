const {Button,Toggle}=window.DesignSystem_cbd181;

// Mock of the admin "FAQs" screen from the legacy SLA Tracking system (Phase 1), shown
// inside that system's own sidebar (window.LegacySidebar). Same master/detail layout as
// /admin-guide (see admin-master-detail.css). The records are static — the real ones
// live in the old system, so the dev note at the top says where to connect it from.
const AF_FAQS=[
  {id:1,q:'faq คำถามที่พบ',a:'ทดสอบ',active:true},
  {id:2,q:'คำถาม',a:'คำตอบ',active:true},
  {id:3,q:'ทดสอบ Q',a:'ทดสอบ A',active:false},
  {id:4,q:'Q1',a:'A1',active:true},
  {id:5,q:'ทดสอบ FAQ',a:'ทดสอบคำตอบของ FAQ',active:true}
];

function DetailRow({label,children}){
  return React.createElement('div',{className:'amdrow'},
    React.createElement('span',{className:'amdrow-label'},label),
    React.createElement('div',{className:'amdrow-value'},children)
  );
}

function App(){
  const [search,setSearch]=React.useState('');
  const [selectedId,setSelectedId]=React.useState(AF_FAQS[0].id);
  const [actives,setActives]=React.useState(()=>{
    const o={};AF_FAQS.forEach(f=>{o[f.id]=f.active;});return o;
  });
  const q=search.trim().toLowerCase();
  const list=q?AF_FAQS.filter(f=>f.q.toLowerCase().includes(q)):AF_FAQS;
  const selected=AF_FAQS.find(f=>f.id===selectedId);
  return React.createElement(React.Fragment,null,
    React.createElement('div',{className:'lgnote'},
      React.createElement(Icon,{name:'alert-triangle',size:18}),
      React.createElement('div',null,
        React.createElement('strong',null,'หมายเหตุสำหรับทีมพัฒนา'),
        React.createElement('p',null,'หน้านี้เป็นตัวอย่างหน้าจอ ยังไม่เชื่อมข้อมูลจริง — รายการคำถามที่พบบ่อยและการเพิ่ม/แก้ไข/ลบทั้งหมดอยู่ในระบบเดิม (SLA Tracking Phase 1)'),
        React.createElement('p',null,'ให้เชื่อมมาจากหน้า ',
          React.createElement('a',{className:'lgnote-link',href:'https://slatracking-dev.pea.co.th/admin/faqs',target:'_blank',rel:'noreferrer'},'https://slatracking-dev.pea.co.th/admin/faqs'),
          ' โดยแสดงผลอยู่ภายในระบบใหม่ ไม่ให้ผู้ใช้หลุดออกไปยังระบบเดิม'
        )
      )
    ),
    React.createElement('div',{className:'lgshell'},
      React.createElement(window.LegacySidebar,{active:'admin-faqs'}),
      React.createElement('div',{className:'lgmain'},
        React.createElement(window.PageHeader,{
          backHref:'/',
          breadcrumb:[{label:'หน้าหลัก',href:'/'},{label:'Admin'},{label:'FAQs'}],
          title:'FAQs',
          subtitle:'เพิ่ม แก้ไข และเปิด/ปิดการแสดงคำถามที่พบบ่อยที่ผู้ใช้เห็นในระบบ',
          actions:React.createElement(Button,{variant:'primary',size:'md',leadingIcon:React.createElement(Icon,{name:'plus',size:16})},'เพิ่ม')
        }),
        React.createElement('main',{className:'amdcontent'},
          React.createElement('div',{className:'card amdside'},
            React.createElement('div',{className:'amdsearch'},
              React.createElement(Icon,{name:'search',size:18}),
              React.createElement('input',{placeholder:'ค้นหา...',value:search,onChange:e=>setSearch(e.target.value)})
            ),
            list.length===0
              ?React.createElement('div',{className:'amdside-empty'},'ไม่พบคำถามที่ตรงกับคำค้นหา')
              :React.createElement('div',{className:'amdside-list'},
                  list.map(f=>React.createElement('button',{key:f.id,type:'button',
                    className:'amdside-item'+(f.id===selectedId?' is-active':''),
                    onClick:()=>setSelectedId(f.id)},f.q))
                )
          ),
          React.createElement('div',{className:'card amddetail'},
            React.createElement('div',{className:'amddetail-head'},
              React.createElement('span',{className:'amddetail-title'},selected.q),
              React.createElement(Toggle,{size:'md',isChecked:!!actives[selected.id],ariaLabel:'เปิด/ปิดการแสดงคำถามนี้',
                onChange:checked=>setActives(a=>Object.assign({},a,{[selected.id]:checked}))}),
              React.createElement('div',{className:'amddetail-actions'},
                React.createElement('button',{type:'button',className:'amdicon-btn',title:'แก้ไข','aria-label':'แก้ไข'},React.createElement(Icon,{name:'edit',size:20})),
                React.createElement('button',{type:'button',className:'amdicon-btn amdicon-btn--danger',title:'ลบ','aria-label':'ลบ'},React.createElement(Icon,{name:'trash',size:20}))
              )
            ),
            React.createElement('div',{className:'amddetail-body'},
              React.createElement(DetailRow,{label:'คำถาม'},selected.q),
              React.createElement(DetailRow,{label:'คำตอบ'},selected.a)
            )
          )
        )
      )
    )
  );
}

export default App;
