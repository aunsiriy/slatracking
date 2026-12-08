const {Button,Badge}=window.DesignSystem_cbd181;
const P11_VIEW=(typeof window!=='undefined'&&new URLSearchParams(window.location.search).get('view')==='1');
const P11_VQ=P11_VIEW?'view=1':'';
// การไฟฟ้าสาขาเข้าหน้านี้จากการ์ดหน้าหลัก (?role=branch) — ยังไม่ได้ต่อข้อมูลจริง จึงขึ้นหมายเหตุ
// บอกทีมพัฒนาว่าต้องดึงจากระบบเดิมและกรองตามสังกัดของผู้ใช้
const P11_IS_BRANCH=(typeof window!=='undefined'&&new URLSearchParams(window.location.search).get('role')==='branch');
// การไฟฟ้าจังหวัดก็เข้าหน้านี้จากการ์ดหน้าหลักเช่นกัน (?role=province) และต้องผูกข้อมูล
// กับหน่วยงานของผู้ใช้ที่ล็อกอินอยู่ จึงขึ้นหมายเหตุคนละข้อความกับระดับสาขา
const P11_IS_PROVINCE=(typeof window!=='undefined'&&new URLSearchParams(window.location.search).get('role')==='province');

function StatusIcon({color}){
  return React.createElement('span',{className:`pstatus-icon pstatus-icon--${color}`},React.createElement(Icon,{name:'file-text',size:14}));
}

function TreeRow({node,depth,onQirClick}){
  const [open,setOpen]=React.useState(true);
  const hasChildren=node.children&&node.children.length>0;
  let approved=false;
  try{approved=localStorage.getItem('p11_unit_approved_'+encodeURIComponent(node.name))==='1';}catch(e){}
  return React.createElement(React.Fragment,null,
    React.createElement('tr',{className:'ptree-row'},
      React.createElement('td',{className:'ptree-name',style:{paddingLeft:(20+depth*28)+'px'}},
        hasChildren?React.createElement('button',{className:'ptree-toggle',onClick:()=>setOpen(v=>!v)},React.createElement(Icon,{name:open?'minus-circle':'plus-circle',size:16})):React.createElement('span',{className:'ptree-toggle-spacer'}),
        React.createElement('span',null,node.name)
      ),
      React.createElement('td',{className:'ptree-qir'},React.createElement('button',{className:'pqir-btn'+(approved?' pqir-btn--success':''),onClick:()=>{window.location.href='/p1-p11-summary?unit='+encodeURIComponent(node.name)+'&year=2569'+(P11_VQ?'&'+P11_VQ:'')+P11_ROLE_Q;}},React.createElement(Icon,{name:'file-search-02',size:15}))),
      window.P11_COLUMNS.map(c=>React.createElement('td',{key:c,className:'ptree-qir'},React.createElement('button',{className:'pqir-btn',onClick:()=>onQirClick(node)},React.createElement(Icon,{name:'file-search-02',size:15})))),
      React.createElement('td',{className:'ptree-qir'},React.createElement('button',{className:'pqir-btn',onClick:()=>onQirClick(node)},React.createElement(Icon,{name:'file-search-02',size:15})))
    ),
    open&&hasChildren&&node.children.map(ch=>React.createElement(TreeRow,{key:ch.id,node:ch,depth:depth+1,onQirClick}))
  );
}

// role การไฟฟ้าสาขาเห็นได้เฉพาะระดับสาขา — ตัดแถวระดับจังหวัดออกและดันสาขาที่อยู่ใต้
// จังหวัดขึ้นมาเป็นระดับบนสุดแทน (ระดับที่เหลือใต้สาขายังกางได้เหมือนเดิม)
function p11VisibleTree(){
  const tree=window.P11_TREE||[];
  if(!P11_IS_BRANCH)return tree;
  return tree.reduce((rows,node)=>rows.concat(node.level===0?(node.children||[]):[node]),[]);
}

// การไฟฟ้าจังหวัด/สาขาเข้าหน้านี้แทนหน้า P1-P11 ของระบบเดิม จึงแสดงในกรอบ sidebar
// ของระบบเดิม (mockup) โดย focus ที่เมนู QIR ส่วน role อื่นยังเข้าหน้านี้แบบเต็มจอเหมือนเดิม
const P11_WITH_SIDEBAR=P11_IS_PROVINCE||P11_IS_BRANCH;
// ส่ง role ต่อไปหน้าถัดไปด้วย เพื่อให้หน้าสรุป/ฟอร์มรายงานรู้ว่าต้องแสดง sidebar เหมือนกัน
const P11_ROLE_Q=P11_IS_PROVINCE?'&role=province':(P11_IS_BRANCH?'&role=branch':'');

function App(){
  const [month,setMonth]=React.useState('กรกฎาคม');
  const [year,setYear]=React.useState('2569');
  const [search,setSearch]=React.useState('');
  const filters=[];
  const [activeFilters,setActiveFilters]=React.useState([]);
  function removeFilter(f){setActiveFilters(activeFilters.filter(x=>x!==f));}
  function goToQir(node){window.location.href='/qir-annual-form'+(P11_VQ?'?'+P11_VQ:'');}
  const page=React.createElement(React.Fragment,null,
    React.createElement(window.PageHeader,{
      backHref:'/',
      systemSubtitle:'P1-P11 / QIR ประจำปี',
      title:React.createElement(React.Fragment,null,'P1-P11 / QIR ประจำปี',P11_VIEW&&React.createElement('span',{style:{marginLeft:'16px'}},React.createElement(Badge,{label:'ดูอย่างเดียว',type:'pill-color',color:'gray',size:'sm'}))),
      actions:React.createElement(React.Fragment,null,
        React.createElement(window.SelectMenu,{style:{width:'150px'},value:month,onChange:setMonth,options:window.P11_MONTHS.map(m=>({value:m,label:'เดือน '+m}))}),
        React.createElement(window.SelectMenu,{style:{width:'120px'},value:year,onChange:setYear,options:window.P11_YEARS.map(y=>({value:y,label:'ปี '+y}))})
      )
    }),
    React.createElement('main',{className:'pcontent'},
      React.createElement('div',{className:'card psearch-card'},
        React.createElement('span',{className:'psearch-label'},'ค้นหา'),
        React.createElement('div',{className:'psearch-row'},
          React.createElement('div',{className:'psearch-input'},React.createElement(Icon,{name:'search',size:16}),
            React.createElement('input',{placeholder:'ค้นหา...',value:search,onChange:e=>setSearch(e.target.value)})
          ),
          React.createElement(Button,{variant:'secondary',size:'md',leadingIcon:React.createElement(Icon,{name:'filter',size:15})},'ตัวกรอง '+activeFilters.length),
          React.createElement(Button,{variant:'primary',size:'md',leadingIcon:React.createElement(Icon,{name:'search',size:15})},'ค้นหา')
        )
      ),
      React.createElement('div',{className:'pfilter-chips'},
        React.createElement('span',{className:'pfilter-label'},'ตัวกรอง :'),
        activeFilters.length===0&&React.createElement('span',{className:'pfilter-empty'},'ไม่มีตัวกรอง'),
        activeFilters.map(f=>React.createElement('span',{key:f,className:'pchip'},f,React.createElement('button',{onClick:()=>removeFilter(f)},React.createElement(Icon,{name:'x',size:13}))))
      ),
      React.createElement('div',{className:'plegend-row'},
        React.createElement('span',{className:'plegend-label'},'สถานะ QIR :'),
        window.P11_STATUS_LEGEND.map(s=>React.createElement('span',{key:s.key,className:'plegend-item'},React.createElement(StatusIcon,{color:s.color}),s.label)),
        React.createElement('a',{href:'#',className:'plegend-sla'},'เกณฑ์ SLA',React.createElement(Icon,{name:'help-circle',size:13}))
      ),
      React.createElement('div',{className:'card ptable-card'},
        React.createElement('table',{className:'ptable'},
          React.createElement('thead',null,React.createElement('tr',null,
            React.createElement('th',null,'หน่วยงาน'),
            React.createElement('th',null,'สรุปรายงานภาพรวม P1-P11'),
            window.P11_COLUMNS.map(c=>React.createElement('th',{key:c},c)),
            React.createElement('th',null,'QIR')
          )),
          React.createElement('tbody',null,
            p11VisibleTree().map(node=>React.createElement(TreeRow,{key:node.id,node,depth:0,onQirClick:goToQir}))
          )
        )
      )
    )
  );
  if(!P11_WITH_SIDEBAR)return page;
  // หมายเหตุสำหรับทีมพัฒนาวางนอก .lgshell เพื่อให้อยู่บนสุดเต็มความกว้าง เหนือทั้ง sidebar
  // และ header เหมือนหน้า mockup อื่นที่ครอบด้วย sidebar ของระบบเดิม
  return React.createElement(React.Fragment,null,
    P11_IS_PROVINCE&&React.createElement('div',{className:'lgnote'},
      React.createElement(Icon,{name:'alert-triangle',size:18}),
      React.createElement('div',null,
        React.createElement('strong',null,'หมายเหตุสำหรับทีมพัฒนา'),
        React.createElement('p',null,'หน้านี้ให้เชื่อมต่อข้อมูลไปที่ระบบ SLA Tracking (Phase 1) โดยเชื่อมมาจากหน้า P1-P11 / QIR ประจำปี ',
          React.createElement('a',{className:'lgnote-link',href:'https://slatracking-dev.pea.co.th/qir/overall',target:'_blank',rel:'noreferrer'},'https://slatracking-dev.pea.co.th/qir/overall')
        ),
        React.createElement('p',null,'ข้อมูลที่แสดงให้ผูกกับผู้ใช้ที่ล็อกอินเข้ามา คือแสดงเฉพาะการไฟฟ้าส่วนภูมิภาคจังหวัดที่ผู้ใช้สังกัดอยู่ (รวมสาขาภายใต้จังหวัดนั้น) ไม่ให้เห็นข้อมูลของจังหวัดอื่น')
      )
    ),
    P11_IS_BRANCH&&React.createElement('div',{className:'lgnote'},
      React.createElement(Icon,{name:'alert-triangle',size:18}),
      React.createElement('div',null,
        React.createElement('strong',null,'หมายเหตุสำหรับทีมพัฒนา'),
        React.createElement('p',null,'หน้านี้ของ role การไฟฟ้าสาขา ให้เชื่อมต่อข้อมูลไปที่ระบบ SLA Tracking (Phase 1) โดยกรองข้อมูลตามสังกัดของผู้ใช้ที่ล็อกอินเข้ามาเท่านั้น เช่น ผู้ใช้สังกัดการไฟฟ้าส่วนภูมิภาคสาขาบางระกำ จะเห็นเฉพาะข้อมูลระดับสาขาของตัวเอง ไม่เห็นระดับจังหวัดหรือสาขาอื่น')
      )
    ),
    React.createElement('div',{className:'lgshell'},
      React.createElement(window.LegacySidebar,{active:['qir','qir-annual'],nav:['dashboard','tracking','qir','requests'],admin:false}),
      React.createElement('div',{className:'lgmain'},page)
    )
  );
}

export default App;
