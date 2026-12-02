const {Button}=window.DesignSystem_cbd181;

// Mock of the admin "การแจ้งเตือน" screen from the legacy SLA Tracking system (Phase 1),
// shown inside that system's own sidebar (window.LegacySidebar). The table is empty
// because the real announcements live in the old system — the dev note at the top says
// where to connect it from.
const AN_ROWS=[];
const AN_PAGE_SIZES=[
  {value:'10',label:'10'},
  {value:'25',label:'25'},
  {value:'50',label:'50'}
];

function App(){
  const [pageSize,setPageSize]=React.useState('10');
  const total=AN_ROWS.length;
  const from=total?1:0;
  const to=Math.min(total,Number(pageSize));
  return React.createElement(React.Fragment,null,
    React.createElement('div',{className:'lgnote'},
      React.createElement(Icon,{name:'alert-triangle',size:18}),
      React.createElement('div',null,
        React.createElement('strong',null,'หมายเหตุสำหรับทีมพัฒนา'),
        React.createElement('p',null,'หน้านี้เป็นตัวอย่างหน้าจอ ยังไม่เชื่อมข้อมูลจริง — รายการแจ้งเตือนและการสร้างการแจ้งเตือนทั้งหมดอยู่ในระบบเดิม (SLA Tracking Phase 1)'),
        React.createElement('p',null,'ให้เชื่อมมาจากหน้า ',
          React.createElement('a',{className:'lgnote-link',href:'https://slatracking-dev.pea.co.th/admin/notification',target:'_blank',rel:'noreferrer'},'https://slatracking-dev.pea.co.th/admin/notification'),
          ' โดยแสดงผลอยู่ภายในระบบใหม่ ไม่ให้ผู้ใช้หลุดออกไปยังระบบเดิม'
        )
      )
    ),
    React.createElement('div',{className:'lgshell'},
      React.createElement(window.LegacySidebar,{active:'admin-notify'}),
      React.createElement('div',{className:'lgmain'},
        React.createElement(window.PageHeader,{
          backHref:'/',
          breadcrumb:[{label:'หน้าหลัก',href:'/'},{label:'Admin'},{label:'การแจ้งเตือน'}],
          title:'การแจ้งเตือน',
          subtitle:'สร้างและจัดการข้อความแจ้งเตือนที่ส่งถึงผู้ใช้ในระบบ'
        }),
        React.createElement('main',{className:'ancontent'},
          React.createElement('div',{className:'anbar'},
            React.createElement(Button,{variant:'primary',size:'md',leadingIcon:React.createElement(Icon,{name:'plus',size:16})},'สร้างการแจ้งเตือน')
          ),
          React.createElement('div',{className:'card antable-card'},
            React.createElement('table',{className:'antable'},
              React.createElement('thead',null,React.createElement('tr',null,
                ['วันที่สร้าง','เวลาแจ้งเตือน','หัวข้อ','รายละเอียด'].map((h,i)=>React.createElement('th',{key:i},h))
              )),
              AN_ROWS.length>0&&React.createElement('tbody',null,
                AN_ROWS.map((r,i)=>React.createElement('tr',{key:i},
                  React.createElement('td',null,r.createdAt),
                  React.createElement('td',null,r.notifyAt),
                  React.createElement('td',null,r.title),
                  React.createElement('td',null,r.detail)
                ))
              )
            ),
            React.createElement('div',{className:'antable-foot'},
              React.createElement('span',null,'แสดง '+from+' ถึง '+to+' จาก '+total+' รายการ'),
              React.createElement(window.SelectMenu,{style:{width:'88px'},value:pageSize,onChange:setPageSize,options:AN_PAGE_SIZES,ariaLabel:'จำนวนรายการต่อหน้า'})
            )
          )
        )
      )
    )
  );
}

export default App;
