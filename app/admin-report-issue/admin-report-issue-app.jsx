const {Button}=window.DesignSystem_cbd181;

// Mock of the admin "แจ้งปัญหาและข้อเสนอแนะ" screen from the legacy SLA Tracking system
// (Phase 1), shown inside that system's own sidebar (window.LegacySidebar). The rows
// mirror what the old system currently lists — the real records stay there, so the dev
// note at the top says where to connect it from.
const ARI_TYPES=['ปัญหาการใช้งานระบบ','ข้อเสนอแนะในการพัฒนาระบบ'];
const ARI_UNIT_DIGITAL='กองออกแบบและพัฒนาระบบดิจิทัล 2 ฝ่ายพัฒนาระบบดิจิทัล ผู้ช่วยผู้ว่าการดิจิทัลและการสื่อสาร (ดิจิทัล)';
const ARI_ROWS=[
  {no:1,date:'09/06/2569',type:'ข้อเสนอแนะในการพัฒนาระบบ',reporter:'Talonnet',code:'700001',unit:'กอพ.2/ฝพจ./ผชก.(ดส-ก)/สายงาน ดส/ผวก.'},
  {no:2,date:'13/11/2568',type:'ข้อเสนอแนะในการพัฒนาระบบ',reporter:'Talonnet',code:'700001',unit:ARI_UNIT_DIGITAL},
  {no:3,date:'14/11/2568',type:'ปัญหาการใช้งานระบบ',reporter:'Talonnet',code:'700001',unit:ARI_UNIT_DIGITAL},
  {no:4,date:'19/11/2568',type:'ปัญหาการใช้งานระบบ',reporter:'นางบุณยาพร นาเลิศ',code:'301723',unit:'แผนกสนับสนุน/การไฟฟ้าส่วนภูมิภาคสาขาสันทราย/การไฟฟ้าส่วนภูมิภาคจังหวัดเชียงใหม่ 2'},
  {no:5,date:'21/11/2568',type:'ปัญหาการใช้งานระบบ',reporter:'Talonnet',code:'700001',unit:ARI_UNIT_DIGITAL},
  {no:6,date:'13/11/2568',type:'ปัญหาการใช้งานระบบ',reporter:'Talonnet',code:'700001',unit:ARI_UNIT_DIGITAL}
];

function App(){
  const [search,setSearch]=React.useState('');
  const [query,setQuery]=React.useState('');   // ค่าที่กด "ค้นหา" แล้ว
  const [type,setType]=React.useState('all');
  function runSearch(){setQuery(search);}
  const q=query.trim().toLowerCase();
  const rows=ARI_ROWS
    .filter(r=>type==='all'||r.type===type)
    .filter(r=>!q||(r.code+' '+r.reporter).toLowerCase().includes(q));
  return React.createElement(React.Fragment,null,
    React.createElement('div',{className:'lgnote'},
      React.createElement(Icon,{name:'alert-triangle',size:18}),
      React.createElement('div',null,
        React.createElement('strong',null,'หมายเหตุสำหรับทีมพัฒนา'),
        React.createElement('p',null,'หน้านี้เป็นตัวอย่างหน้าจอ ยังไม่เชื่อมข้อมูลจริง — รายการแจ้งปัญหาและข้อเสนอแนะทั้งหมดอยู่ในระบบเดิม (SLA Tracking Phase 1)'),
        React.createElement('p',null,'ให้เชื่อมมาจากหน้า ',
          React.createElement('a',{className:'lgnote-link',href:'https://slatracking-dev.pea.co.th/admin/report-issue',target:'_blank',rel:'noreferrer'},'https://slatracking-dev.pea.co.th/admin/report-issue'),
          ' โดยแสดงผลอยู่ภายในระบบใหม่ ไม่ให้ผู้ใช้หลุดออกไปยังระบบเดิม'
        )
      )
    ),
    React.createElement('div',{className:'lgshell'},
      React.createElement(window.LegacySidebar,{active:'admin-report'}),
      React.createElement('div',{className:'lgmain'},
        React.createElement(window.PageHeader,{
          backHref:'/',
          breadcrumb:[{label:'หน้าหลัก',href:'/'},{label:'Admin'},{label:'แจ้งปัญหาและข้อเสนอแนะ'}],
          title:'แจ้งปัญหาและข้อเสนอแนะ',
          subtitle:'รายการปัญหาการใช้งานและข้อเสนอแนะที่ผู้ใช้ส่งเข้ามาในระบบ'
        }),
        React.createElement('main',{className:'aricontent'},
          React.createElement('div',{className:'arisearch-card'},
            React.createElement('div',{className:'arifield arifield--grow'},
              React.createElement('span',{className:'arifield-label'},'ค้นหา'),
              React.createElement('input',{className:'ariinput',placeholder:'ค้นหาหมายเลขเหตุการณ์/ชื่อผู้ใช้บริการ',value:search,
                onChange:e=>setSearch(e.target.value),onKeyDown:e=>{if(e.key==='Enter')runSearch();}})
            ),
            React.createElement('div',{className:'arifield arifield--type'},
              React.createElement('span',{className:'arifield-label'},'ประเภท'),
              React.createElement(window.SelectMenu,{value:type,onChange:setType,
                options:[{value:'all',label:'ทั้งหมด'},...ARI_TYPES.map(t=>({value:t,label:t}))],ariaLabel:'ประเภท'})
            ),
            React.createElement(Button,{variant:'primary',size:'lg',leadingIcon:React.createElement(Icon,{name:'search',size:18}),onClick:runSearch},'ค้นหา')
          ),
          React.createElement('div',{className:'card aritable-card'},
            React.createElement('div',{className:'aritable-scroll'},
              React.createElement('table',{className:'aritable'},
                React.createElement('thead',null,React.createElement('tr',null,
                  ['ลำดับ','วัน/เดือน/ปี','ประเภท','ชื่อผู้แจ้ง','รหัส','กฟฟ.ที่รับผิดชอบ'].map((h,i)=>React.createElement('th',{key:i},h))
                )),
                React.createElement('tbody',null,
                  rows.length===0
                    ?React.createElement('tr',null,React.createElement('td',{colSpan:6,className:'ariempty'},'ไม่พบรายการที่ตรงกับเงื่อนไขการค้นหา'))
                    :rows.map(r=>React.createElement('tr',{key:r.no},
                        React.createElement('td',null,r.no),
                        React.createElement('td',{className:'arinowrap'},r.date),
                        React.createElement('td',{className:'arinowrap'},r.type),
                        React.createElement('td',{className:'arinowrap'},r.reporter),
                        React.createElement('td',null,r.code),
                        React.createElement('td',{className:'ariunit'},r.unit)
                      ))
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
