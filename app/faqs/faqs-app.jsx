// Mock of the "FAQs" page from the legacy SLA Tracking system (Phase 1), shown inside
// that system's own sidebar (window.LegacySidebar). The questions below are the ones
// the old system currently holds — the real content stays there, so the dev note at
// the top says where to connect it from.
const FAQ_ITEMS=[
  {q:'faq คำถามที่พบ',a:'ทดสอบ'},
  {q:'คำถาม',a:'คำตอบ'},
  {q:'ทดสอบ Q',a:'ทดสอบ A'},
  {q:'ทดสอบ FAQ',a:'ทดสอบคำตอบของ FAQ'},
  {q:'เพิ่ม FAQ',a:'รายละเอียดการเพิ่ม FAQ'},
  {q:'ข้อสงสัย',a:'รายละเอียดข้อสงสัย'}
];

function App(){
  const [search,setSearch]=React.useState('');
  // เปิดข้อแรกไว้ให้เห็นว่ากดกางได้ (เหมือนหน้าในระบบเดิม)
  const [openKey,setOpenKey]=React.useState(FAQ_ITEMS[0].q);
  const q=search.trim().toLowerCase();
  const items=q?FAQ_ITEMS.filter(it=>(it.q+' '+it.a).toLowerCase().includes(q)):FAQ_ITEMS;
  return React.createElement(React.Fragment,null,
    React.createElement('div',{className:'lgnote'},
      React.createElement(Icon,{name:'alert-triangle',size:18}),
      React.createElement('div',null,
        React.createElement('strong',null,'หมายเหตุสำหรับทีมพัฒนา'),
        React.createElement('p',null,'หน้านี้เป็นตัวอย่างหน้าจอ ยังไม่เชื่อมข้อมูลจริง — รายการคำถามที่พบบ่อยและเมนูด้านซ้ายทั้งหมดอยู่ในระบบเดิม (SLA Tracking Phase 1)'),
        React.createElement('p',null,'ให้เชื่อมมาจากหน้า ',
          React.createElement('a',{className:'lgnote-link',href:'https://slatracking-dev.pea.co.th/faqs',target:'_blank',rel:'noreferrer'},'https://slatracking-dev.pea.co.th/faqs'),
          ' โดยแสดงผลอยู่ภายในระบบใหม่ ไม่ให้ผู้ใช้หลุดออกไปยังระบบเดิม'
        )
      )
    ),
    React.createElement('div',{className:'lgshell'},
      React.createElement(window.LegacySidebar,{active:'faqs',nav:[],admin:false,helpPosition:'top'}),
      React.createElement('div',{className:'lgmain'},
        React.createElement(window.PageHeader,{
          backHref:'/',
          breadcrumb:[{label:'หน้าหลัก',href:'/'},{label:'FAQs'}],
          title:'FAQs',
          subtitle:'คำถามที่พบบ่อยเกี่ยวกับการใช้งานระบบ PEA-SLA Tracking'
        }),
        React.createElement('main',{className:'faqcontent'},
          React.createElement('div',{className:'faqsearch'},
            React.createElement(Icon,{name:'search',size:18}),
            React.createElement('input',{placeholder:'ค้นหา',value:search,onChange:e=>setSearch(e.target.value)})
          ),
          items.length===0
            ?React.createElement('div',{className:'faqempty'},'ไม่พบคำถามที่ตรงกับคำค้นหา')
            :React.createElement('div',{className:'faqlist'},
                items.map((it,i)=>{
                  const open=openKey===it.q;
                  return React.createElement('div',{key:i,className:'faqitem'+(open?' is-open':'')},
                    React.createElement('button',{type:'button',className:'faqitem-head','aria-expanded':open?'true':'false',onClick:()=>setOpenKey(open?null:it.q)},
                      React.createElement('span',{className:'faqitem-q'},it.q),
                      React.createElement(Icon,{name:open?'minus-circle':'plus-circle',size:24})
                    ),
                    open&&React.createElement('p',{className:'faqitem-a'},it.a)
                  );
                })
              )
        )
      )
    )
  );
}

export default App;
