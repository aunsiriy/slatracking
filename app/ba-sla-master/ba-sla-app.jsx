import { ORG_TREE } from '@/src/shared/org-tree-data.js';

const {Button,Badge,InputField,Toggle,FeaturedIcon}=window.DesignSystem_cbd181;

const TABS=[
{key:'org',icon:'building',label:'ตั้งค่าหน่วยงาน'},
{key:'arch',icon:'layout-grid',label:'ตั้งค่า Business Architecture'},
{key:'sla',icon:'file-text',label:'ตั้งค่า SLA Master'}
];

function TopTabs({active,setActive}){
  return React.createElement('nav',{className:'top-tabs'},
    TABS.map(t=>React.createElement(Button,{key:t.key,variant:'tertiary',size:'md',className:'top-tab'+(active===t.key?' is-active':''),leadingIcon:React.createElement(Icon,{name:t.icon,size:18}),onClick:()=>setActive(t.key)},t.label))
  );
}

function countNodes(nodes){
  let total=0,maxDepth=0;
  const byLevel={'สายงาน':0,'ฝ่าย':0,'กอง':0};
  function bucket(level){
    if(level==='สายงาน'||level==='กลุ่มสนับสนุน'||level==='ผู้ช่วยผู้ว่าการ'||level==='กลุ่มธุรกิจจำหน่าย บริการ'||level==='กลุ่มธุรกิจลงทุน'||level==='กลุ่มยุทธศาสตร์พัฒนา'||level==='กลุ่มเครือข่ายและบริการ')return 'สายงาน';
    if(level==='ฝ่าย/สำนัก')return 'ฝ่าย';
    if(level==='กอง/ร.ร.ช่าง กฟภ./สนง.'||level==='แผนก/ส่วนงาน')return 'กอง';
    return null;
  }
  function walk(list,d){
    list.forEach(n=>{total++;if(d>maxDepth)maxDepth=d;const b=bucket(n.level);if(b)byLevel[b]++;if(n.children&&n.children.length)walk(n.children,d+1);});
  }
  walk(nodes,0);
  return {total,maxDepth,byLevel};
}

function filterTree(nodes,search){
  const s=search.trim().toLowerCase();
  if(!s)return nodes;
  function walk(list){
    return list.reduce((acc,n)=>{
      const children=n.children?walk(n.children):[];
      const selfMatch=n.name.toLowerCase().includes(s)||n.code.toLowerCase().includes(s)||n.level.toLowerCase().includes(s)||deriveOrgAbbr(n.name,n.level).toLowerCase().includes(s);
      if(selfMatch||children.length){
        acc.push({...n,children,_forceOpen:true});
      }
      return acc;
    },[]);
  }
  return walk(nodes);
}

// Known real PEA abbreviations for units named explicitly elsewhere in this app's mock
// data — kept exact so this column agrees with every other page, everything else falls
// back to the generic heuristic below.
const ORG_ABBR_OVERRIDES={
  'สายงานดิจิทัลและการสื่อสาร':'สายงาน ดส.',
  'ฝ่ายพัฒนาระบบดิจิทัล':'ฝพจ.',
  'กองออกแบบและพัฒนาระบบดิจิทัล 1':'กอพ. 1'
};
// Unit names rarely break into space-separated words, so a plain word-initial
// abbreviation isn't possible — this maps the recurring vocabulary in this org chart
// to the consonant PEA conventionally uses for it. Anything not listed here falls back
// to its own first character, so every row still gets a short, deterministic mock value.
const ORG_ABBR_WORD_LETTER={
  'ดิจิทัล':'จ','สื่อสาร':'ส','พัฒนา':'พ','ระบบ':'ร','ออกแบบ':'อ','บริหาร':'บ','ปฏิบัติ':'ป',
  'วิศวกรรม':'ว','บริการ':'บ','จัดการ':'จ','วางแผน':'ว','ยุทธศาสตร์':'ย','องค์กร':'อ',
  'เปลี่ยนแปลง':'ปล','ทรัพยากร':'ทบ','บุคคล':'บค','กฎหมาย':'กม','ตรวจสอบ':'ตส','ลูกค้า':'ลค',
  'ตลาด':'ตล','ธุรกิจ':'ธก','เทคโนโลยี':'ทค','สารสนเทศ':'สท','สิ่งแวดล้อม':'สว','ความปลอดภัย':'คป',
  'คุณภาพ':'คภ','งบประมาณ':'งป','ประชาสัมพันธ์':'ปช','การเงิน':'งก','บัญชี':'บช','ก่อสร้าง':'กส',
  'สถานีไฟฟ้า':'สฟ','สายไฟฟ้า':'สฟ','มิเตอร์':'มต','คลังพัสดุ':'คพ','ซ่อมบำรุง':'ซบ','ตรวจการ':'ตก',
  'จำหน่าย':'จน','ไฟฟ้า':'ฟฟ','มาตรฐาน':'มฐ','จัดซื้อ':'จซ','จัดจ้าง':'จจ','ประเมินผล':'ปม',
  'แผนงาน':'ผง','สนับสนุน':'สน','เครือข่าย':'คข','อุปกรณ์':'อป','โยธา':'ยธ'
};
const ORG_ABBR_SKIP_WORDS=['และ','การ','ของ','ที่','ใน','เพื่อ','ให้','ด้วย','เป็น','ต่อ','จาก','ไป','มา','กับ','หรือ','แห่ง','งาน'];
const ORG_ABBR_LEVEL_PREFIX={
  'กลุ่มเครือข่ายและบริการ':{word:'สายงาน',letters:''},'กลุ่มธุรกิจจำหน่าย บริการ':{word:'สายงาน',letters:''},
  'กลุ่มธุรกิจลงทุน':{word:'สายงาน',letters:''},'กลุ่มยุทธศาสตร์พัฒนา':{word:'สายงาน',letters:''},
  'กลุ่มสนับสนุน':{word:'สายงาน',letters:''},'สายงาน':{word:'สายงาน',letters:''},
  'ฝ่าย/สำนัก':{word:'',letters:'ฝ'},'กอง/ร.ร.ช่าง กฟภ./สนง.':{word:'',letters:'กอ'},'แผนก/ส่วนงาน':{word:'',letters:'ผ'}
};
function deriveOrgAbbr(name,level){
  if(ORG_ABBR_OVERRIDES[name])return ORG_ABBR_OVERRIDES[name];
  const trailingNumMatch=name.match(/\s*(\d+)\s*$/);
  const trailingNum=trailingNumMatch?trailingNumMatch[1]:'';
  let body=(trailingNumMatch?name.slice(0,trailingNumMatch.index):name).trim();
  const prefix=ORG_ABBR_LEVEL_PREFIX[level];
  if(prefix){
    if(prefix.word&&body.startsWith(prefix.word))body=body.slice(prefix.word.length);
    else if(!prefix.word){
      ['ฝ่าย','สำนัก','กอง','แผนก'].forEach(w=>{if(body.startsWith(w))body=body.slice(w.length);});
    }
  }
  const letters=[];
  let rest=body;
  while(rest.length&&letters.length<2){
    const skip=ORG_ABBR_SKIP_WORDS.find(w=>rest.startsWith(w));
    if(skip){rest=rest.slice(skip.length);continue;}
    const known=Object.keys(ORG_ABBR_WORD_LETTER).find(w=>rest.startsWith(w));
    if(known){letters.push(ORG_ABBR_WORD_LETTER[known]);rest=rest.slice(known.length);continue;}
    letters.push(rest[0]);
    rest=rest.slice(1);
  }
  const head=(prefix&&prefix.word?prefix.word+' ':'')+(prefix?prefix.letters:'');
  return head+letters.join('')+'.'+(trailingNum?' '+trailingNum:'');
}

function OrgTreeNode({node,depth,allOpen}){
  const [open,setOpen]=React.useState(depth<1);
  React.useEffect(()=>{if(node._forceOpen)setOpen(true);},[node._forceOpen]);
  React.useEffect(()=>{if(allOpen!=null)setOpen(allOpen);},[allOpen]);
  const hasChildren=node.children&&node.children.length>0;
  return React.createElement('div',{className:'org-node'},
    React.createElement('div',{className:'org-row',style:{paddingLeft:depth*24}},
      hasChildren?React.createElement(Button,{variant:'tertiary',size:'sm',iconOnly:true,className:'org-caret',onClick:()=>setOpen(v=>!v),leadingIcon:React.createElement(Icon,{name:open?'chevron-down':'chevron-right',size:15})}):React.createElement('span',{className:'org-caret-spacer'}),
      React.createElement('span',{className:'org-name'},node.name),
      React.createElement('span',{className:'org-abbr'},deriveOrgAbbr(node.name,node.level)),
      React.createElement(Badge,{label:node.status==='active'?'ใช้งาน':'ปิดใช้งาน',type:'pill-color',color:node.status==='active'?'success':'gray',size:'sm'})
    ),
    hasChildren&&open&&React.createElement('div',{className:'org-children'},
      node.children.map(c=>React.createElement(OrgTreeNode,{key:c.id,node:c,depth:depth+1,allOpen}))
    )
  );
}

function collectByLevel(nodes,levelName,acc){
  nodes.forEach(n=>{if(n.level===levelName)acc.push(n);if(n.children&&n.children.length)collectByLevel(n.children,levelName,acc);});
  return acc;
}

// ตัวเลือกหน่วยงานรับผิดชอบแบบลำดับชั้น สายงาน → ฝ่าย → กอง
// เดิมเป็นรายการแบน ๆ ระดับเดียว (สายงานล้วน / ฝ่ายล้วน / กองล้วน) ทำให้มองไม่ออกว่า
// ฝ่ายหรือกองที่เลือกอยู่ใต้สายงานไหน และเลือกข้ามระดับไม่ได้
let ORG_SCOPE_TREE=null;
function buildOrgScopeTree(){
  if(ORG_SCOPE_TREE)return ORG_SCOPE_TREE;
  const root=ORG_TREE[0];
  const active=n=>n.status==='active';
  // ข้ามชั้น "ผู้ช่วยผู้ว่าการ" ไป เพราะลำดับที่ใช้งานจริงคือ สายงาน → ฝ่าย → กอง
  ORG_SCOPE_TREE=((root&&root.children)||[]).filter(active).map(div=>({
    name:div.name,level:'สายงาน',
    children:collectByLevel(div.children||[],'ฝ่าย/สำนัก',[]).filter(active).map(fai=>({
      name:fai.name,level:'ฝ่าย',
      children:collectByLevel(fai.children||[],'กอง/ร.ร.ช่าง กฟภ./สนง.',[]).filter(active)
        .map(kong=>({name:kong.name,level:'กอง',children:[]}))
    }))
  }));
  return ORG_SCOPE_TREE;
}
function filterOrgScope(nodes,q){
  const t=q.trim().toLowerCase();
  if(!t)return nodes;
  return (nodes||[]).map(n=>{
    if(n.name.toLowerCase().includes(t))return n;
    const kids=filterOrgScope(n.children,q);
    return kids.length?{...n,children:kids}:null;
  }).filter(Boolean);
}
function countPickedInside(nodes,selected){
  return (nodes||[]).reduce((sum,n)=>sum+(selected.includes(n.name)?1:0)+countPickedInside(n.children,selected),0);
}

function OrgScopeNode({node,depth,selected,onToggle,forceOpen}){
  const [open,setOpen]=React.useState(false);
  const isOpen=forceOpen||open;
  const kids=node.children||[];
  const inside=countPickedInside(kids,selected);
  return React.createElement('div',{className:'org-scope-node'},
    React.createElement('div',{className:'org-scope-row','data-depth':depth},
      kids.length
        ?React.createElement('button',{type:'button',className:'org-scope-caret',onClick:()=>setOpen(!isOpen),
            'aria-label':isOpen?'ย่อ':'ขยาย'},React.createElement(Icon,{name:isOpen?'chevron-down':'chevron-right',size:14}))
        :React.createElement('span',{className:'org-scope-caret-space'}),
      React.createElement('label',{className:'org-scope-label'},
        React.createElement('input',{type:'checkbox',checked:selected.includes(node.name),onChange:()=>onToggle(node.name)}),
        React.createElement('span',{className:'org-scope-level org-scope-level--'+(node.level==='สายงาน'?'div':node.level==='ฝ่าย'?'fai':'kong')},node.level),
        React.createElement('span',{className:'org-scope-name'},node.name),
        !isOpen&&inside>0&&React.createElement('span',{className:'org-scope-inside'},'เลือกข้างใน '+inside)
      )
    ),
    isOpen&&kids.length>0&&React.createElement('div',{className:'org-scope-children'},
      kids.map(k=>React.createElement(OrgScopeNode,{key:k.name,node:k,depth:depth+1,selected,onToggle,forceOpen}))
    )
  );
}

function OrgScopePicker({selected,onToggle}){
  const tree=React.useMemo(buildOrgScopeTree,[]);
  const [q,setQ]=React.useState('');
  const shown=React.useMemo(()=>filterOrgScope(tree,q),[tree,q]);
  return React.createElement('div',{className:'org-scope'},
    React.createElement('div',{className:'org-scope-search'},
      React.createElement(Icon,{name:'search',size:15}),
      React.createElement('input',{placeholder:'ค้นหาสายงาน / ฝ่าย / กอง...',value:q,onChange:e=>setQ(e.target.value)})
    ),
    React.createElement('div',{className:'org-scope-list'},
      shown.length===0
        ?React.createElement('div',{className:'org-scope-empty'},'ไม่พบหน่วยงานตามที่ค้นหา')
        :shown.map(n=>React.createElement(OrgScopeNode,{key:n.name,node:n,depth:0,selected,onToggle,forceOpen:q.trim()!==''}))
    )
  );
}

function Toast({message,onDone}){
  React.useEffect(()=>{const t=setTimeout(onDone,2600);return ()=>clearTimeout(t);},[]);
  return React.createElement('div',{className:'toast'},React.createElement(Icon,{name:'check',size:16}),message);
}

function OrgPanel(){
  const [year,setYear]=React.useState('2569');
  const [search,setSearch]=React.useState('');
  const [allOpen,setAllOpen]=React.useState(null);
  const stats=React.useMemo(()=>countNodes(ORG_TREE),[]);
  const filtered=React.useMemo(()=>filterTree(ORG_TREE,search),[search]);
  return React.createElement('div',{className:'card panel'},
    React.createElement('div',{className:'panel-head'},
      React.createElement('div',null,
        React.createElement('h2',null,'ตั้งค่าหน่วยงาน ปี '+year),
        React.createElement('p',null,'โครงสร้างหน่วยงานเรียงลำดับตามลำดับชั้นขององค์กร ดึงข้อมูลจากฐานข้อมูลองค์กร')
      ),
      React.createElement('div',{className:'panel-head-actions'},
        React.createElement(window.SelectMenu,{style:{width:'120px'},value:year,onChange:setYear,options:['2569','2568','2567'].map(y=>({value:y,label:'ปี '+y}))})
      )
    ),
    React.createElement('div',{className:'org-toolbar'},
      React.createElement('div',{className:'org-search'},
        React.createElement(InputField,{fieldType:'default',placeholder:'ค้นหาหน่วยงาน...',size:'md',value:search,onChange:setSearch,leadingIcon:React.createElement(Icon,{name:'search',size:17})})
      ),
      React.createElement('div',{className:'org-summary'},
        React.createElement(Badge,{label:'หน่วยงานทั้งหมด '+stats.total,type:'pill-color',color:'brand',size:'md'}),
        React.createElement(Badge,{label:'สายงาน '+stats.byLevel['สายงาน'],type:'pill-color',color:'blue',size:'md'}),
        React.createElement(Badge,{label:'ฝ่าย '+stats.byLevel['ฝ่าย'],type:'pill-color',color:'blue',size:'md'}),
        React.createElement(Badge,{label:'กอง '+stats.byLevel['กอง'],type:'pill-color',color:'blue',size:'md'}),
        React.createElement(Badge,{label:'ลึกสุด '+(stats.maxDepth+1)+' ชั้น',type:'pill-color',color:'gray',size:'md'})
      ),
      React.createElement('div',{className:'org-expand-actions'},
        React.createElement(Button,{variant:'secondary',size:'sm',onClick:()=>setAllOpen(o=>o===true?null:true)},'ขยายทั้งหมด'),
        React.createElement(Button,{variant:'secondary',size:'sm',onClick:()=>setAllOpen(o=>o===false?null:false)},'ยุบทั้งหมด')
      )
    ),
    filtered.length>0&&React.createElement('div',{className:'org-tree-head'},
      React.createElement('span',{className:'org-tree-head-name'},'ชื่อหน่วยงาน'),
      React.createElement('span',{className:'org-tree-head-abbr'},'ตัวย่อ'),
      React.createElement('span',{className:'org-tree-head-status'},'สถานะ')
    ),
    React.createElement('div',{className:'org-tree'},
      filtered.length?filtered.map(n=>React.createElement(OrgTreeNode,{key:n.id,node:n,depth:0,allOpen})):
      React.createElement('div',{className:'org-empty'},'ไม่พบหน่วยงานที่ตรงกับเงื่อนไข')
    )
  );
}

function cloneTree(nodes){return JSON.parse(JSON.stringify(nodes));}
function treeUpdate(nodes,id,updater){
  return nodes.map(n=>n.id===id?updater(n):(n.children?{...n,children:treeUpdate(n.children,id,updater)}:n));
}
function treeDelete(nodes,id){
  return nodes.filter(n=>n.id!==id).map(n=>n.children?{...n,children:treeDelete(n.children,id)}:n);
}
function treeInsert(nodes,parentId,child){
  return nodes.map(n=>{
    if(n.id===parentId)return {...n,children:[...(n.children||[]),child]};
    if(n.children)return {...n,children:treeInsert(n.children,parentId,child)};
    return n;
  });
}
function arrayMove(arr,from,to){
  const copy=[...arr];
  const [moved]=copy.splice(from,1);
  copy.splice(to,0,moved);
  return copy;
}
// After a drag-reorder, siblings' codes are regenerated as <parentCode>.<position> so
// the numbering always reflects the new order — never left stale from before the move.
function renumberSiblings(children,parentCode){
  return children.map((c,i)=>({...c,code:parentCode+'.'+(i+1)}));
}
function countChildren(node){return node.children?node.children.length:0;}
function ownUnitCount(node){
  if(!node.unit)return 0;
  return new Set(node.unit.split(',').map(s=>s.trim()).filter(Boolean)).size;
}
function unitCount(node){
  const units=new Set();
  (node.children||[]).forEach(c=>{if(c.unit)c.unit.split(',').forEach(u=>units.add(u.trim()));});
  return units.size;
}
function unitNames(node){
  const units=new Set();
  if(node.unit)node.unit.split(',').forEach(u=>units.add(u.trim()));
  (node.children||[]).forEach(c=>{if(c.unit)c.unit.split(',').forEach(u=>units.add(u.trim()));});
  return Array.from(units).join(', ');
}
function archSearch(children,term){
  const q=term.trim().toLowerCase();
  if(!q)return [];
  const results=[];
  children.forEach(l0=>{
    if((l0.code+' '+l0.name).toLowerCase().includes(q))results.push({level:0,node:l0,l0});
    (l0.children||[]).forEach(l1=>{
      if((l1.code+' '+l1.name).toLowerCase().includes(q))results.push({level:1,node:l1,l0});
      (l1.children||[]).forEach(l2=>{
        if((l2.code+' '+l2.name).toLowerCase().includes(q))results.push({level:2,node:l2,l0,l1});
      });
    });
  });
  return results;
}
function ArchSearchResults({results,onJump}){
  if(!results.length)return React.createElement('div',{className:'arch-empty'},'ไม่พบผลลัพธ์ที่ตรงกับคำค้นหา');
  return React.createElement('div',{className:'arch-search-results'},
    results.map((r,i)=>React.createElement('button',{key:i,className:'arch-search-row',onClick:()=>onJump(r)},
      React.createElement(Badge,{label:r.level===0?'LEVEL 0':r.level===1?'L1':'L2',type:'pill-color',color:ARCH_LEVEL_COLOR[r.level],size:'sm'}),
      React.createElement('span',{className:'arch-code'},r.node.code),
      React.createElement('span',{className:'arch-name'},r.node.name),
      React.createElement('span',{className:'arch-search-path'},r.level>0&&(r.l0.code+(r.level===2?' › '+r.l1.code:'')))
    ))
  );
}

const ARCH_LEVEL_COLOR={0:'purple',1:'blue',2:'warning'};
const ARCH_LEVEL_HINT={0:'กระบวนการทำงานที่สำคัญ - ระดับสายงานเป็นผู้รับผิดชอบ',1:'กระบวนการทำงาน (Work Process) ระดับฝ่ายเป็นผู้รับผิดชอบ',2:'งาน (Job) · กอง รับผิดชอบ'};

function ArchNodeModal({title,groupLabel,levelLabel,initial,onClose,onSubmit,codeExample,year,ancestors}){
  const [code,setCode]=React.useState(initial?initial.code:'');
  const [name,setName]=React.useState(initial?initial.name:'');
  const [unitList,setUnitList]=React.useState(initial&&initial.unit?initial.unit.split(',').map(s=>s.trim()).filter(Boolean):[]);
  const [status,setStatus]=React.useState(initial?initial.status:'active');
  const [owners,setOwners]=React.useState(initial?(initial.owners||[]):[]);
  function toggleOwner(name){setOwners(o=>o.includes(name)?o.filter(x=>x!==name):[...o,name]);}
  function toggleUnit(name){setUnitList(o=>o.includes(name)?o.filter(x=>x!==name):[...o,name]);}
  const isValid=code.trim()!==''&&name.trim()!==''&&(levelLabel==='LEVEL 0'?owners.length>0:unitList.length>0);
  return React.createElement('div',{className:'modal-overlay',onClick:onClose},
    React.createElement('div',{className:'modal-card',onClick:e=>e.stopPropagation()},
      React.createElement('div',{className:'modal-head'},
        React.createElement('div',{className:'modal-head-text'},
          React.createElement('h3',null,title),
          year&&React.createElement('p',{className:'modal-head-sub'},'ประจำปี '+year)
        ),
        React.createElement(Button,{variant:'tertiary',size:'sm',iconOnly:true,className:'modal-close',leadingIcon:React.createElement(Icon,{name:'x',size:18}),onClick:onClose,'aria-label':'ปิด'})
      ),
      React.createElement('div',{className:'modal-body'},
        React.createElement('div',{className:'modal-field'},
          React.createElement('label',{className:'modal-label'},'อยู่ภายใต้'),
          React.createElement('div',{className:'modal-path'},
            React.createElement('span',{className:'modal-path-item'},groupLabel),
            (ancestors||[]).map((a,i)=>React.createElement(React.Fragment,{key:i},
              React.createElement(Icon,{name:'chevron-right',size:12,className:'modal-path-sep'}),
              React.createElement('span',{className:'modal-path-item'},a.code+' '+a.name)
            )),
            React.createElement(Icon,{name:'chevron-right',size:12,className:'modal-path-sep'}),
            React.createElement('span',{className:'modal-path-item modal-path-current'},levelLabel)
          )
        ),
        React.createElement(InputField,{fieldType:'default',label:React.createElement(React.Fragment,null,'รหัส (Code) ',React.createElement('span',{className:'modal-label-required'},'*')),placeholder:codeExample||'เช่น S1, S2',size:'md',value:code,onChange:setCode}),
        React.createElement(InputField,{fieldType:'default',label:React.createElement(React.Fragment,null,'ชื่อ (Name) ',React.createElement('span',{className:'modal-label-required'},'*')),placeholder:'ระบุชื่อกระบวนการ/งาน',size:'md',value:name,onChange:setName}),
        levelLabel!=='LEVEL 0'&&React.createElement('div',{className:'modal-field'},
          React.createElement('label',{className:'modal-label'},'หน่วยงานรับผิดชอบ (เลือกได้หลายรายการ)',React.createElement('span',{className:'modal-label-required'},' *')),
          React.createElement('div',{className:'modal-help'},'เลือกได้ทั้งระดับสายงาน ฝ่าย และกอง กดลูกศรเพื่อขยายดูหน่วยงานย่อย'),
          unitList.length>0&&React.createElement('div',{className:'modal-selected-chips'},
            unitList.map(o=>React.createElement('span',{key:o,className:'modal-selected-chip'},o,React.createElement('button',{onClick:()=>toggleUnit(o)},React.createElement(Icon,{name:'x',size:12}))))
          ),
          React.createElement(OrgScopePicker,{selected:unitList,onToggle:toggleUnit})
        ),
        levelLabel==='LEVEL 0'&&React.createElement('div',{className:'modal-field'},
          React.createElement('label',{className:'modal-label'},'สายงานที่รับผิดชอบ (เลือกได้หลายรายการ)',React.createElement('span',{className:'modal-label-required'},' *')),
          React.createElement('div',{className:'modal-help'},'เลือกได้ทั้งระดับสายงาน ฝ่าย และกอง กดลูกศรเพื่อขยายดูหน่วยงานย่อย'),
          owners.length>0&&React.createElement('div',{className:'modal-selected-chips'},
            owners.map(o=>React.createElement('span',{key:o,className:'modal-selected-chip'},o,React.createElement('button',{onClick:()=>toggleOwner(o)},React.createElement(Icon,{name:'x',size:12}))))
          ),
          React.createElement(OrgScopePicker,{selected:owners,onToggle:toggleOwner})
        ),
        React.createElement('div',{className:'modal-field'},
          React.createElement(Toggle,{size:'md',label:'สถานะใช้งาน',isChecked:status==='active',onChange:checked=>setStatus(checked?'active':'inactive')})
        )
      ),
      React.createElement('div',{className:'modal-footer'},
        React.createElement(Button,{variant:'secondary',size:'md',onClick:onClose},'ยกเลิก'),
        React.createElement(Button,{variant:'primary',size:'md',isDisabled:!isValid,onClick:()=>isValid&&onSubmit({code,name,unit:unitList.join(', '),status,owners})},initial?'บันทึก':'เพิ่ม')
      )
    )
  );
}

function ArchDeleteModal({node,onClose,onConfirm}){
  return React.createElement('div',{className:'modal-overlay',onClick:onClose},
    React.createElement('div',{className:'modal-card modal-card--sm',onClick:e=>e.stopPropagation()},
      React.createElement('div',{className:'modal-head'},
        React.createElement('h3',null,React.createElement(Icon,{name:'alert-triangle',size:18,className:'delete-warn-icon-inline'}),'ยืนยันการลบ'),
        React.createElement(Button,{variant:'tertiary',size:'sm',iconOnly:true,className:'modal-close',leadingIcon:React.createElement(Icon,{name:'x',size:18}),onClick:onClose,'aria-label':'ปิด'})
      ),
      React.createElement('div',{className:'modal-body'},
        React.createElement('p',{className:'delete-warn-text'},
          'คุณกำลังจะลบ ',React.createElement('strong',null,node.code+' '+node.name),
          countChildren(node)>0?' และรายการย่อยอีก '+countChildren(node)+' รายการภายใต้':''
        ),
        React.createElement('p',{className:'delete-warn-sub'},'การกระทำนี้ไม่สามารถย้อนกลับได้')
      ),
      React.createElement('div',{className:'modal-footer'},
        React.createElement(Button,{variant:'secondary',size:'md',onClick:onClose},'ยกเลิก'),
        React.createElement(Button,{variant:'primary',size:'md',className:'btn-danger',onClick:()=>onConfirm('ลบเรียบร้อยแล้ว')},'ลบ')
      )
    )
  );
}

function ArchLevel2Row({node,l0,l1,group,index,onEdit,onDelete,onReorder}){
  const [open,setOpen]=React.useState(false);
  const [editing,setEditing]=React.useState(false);
  const [dragOver,setDragOver]=React.useState(false);
  const [dragging,setDragging]=React.useState(false);
  const [code,setCode]=React.useState(node.code);
  const [name,setName]=React.useState(node.name);
  const [unitList,setUnitList]=React.useState(node.unit?node.unit.split(',').map(s=>s.trim()).filter(Boolean):[]);
  const [status,setStatus]=React.useState(node.status);
  const unitOptions=React.useMemo(()=>Array.from(new Set(collectByLevel(ORG_TREE,'กอง/ร.ร.ช่าง กฟภ./สนง.',[]).map(n=>n.name))),[]);
  React.useEffect(()=>{setCode(node.code);setName(node.name);setUnitList(node.unit?node.unit.split(',').map(s=>s.trim()).filter(Boolean):[]);setStatus(node.status);},[node]);
  function toggleUnit(name){setUnitList(o=>o.includes(name)?o.filter(x=>x!==name):[...o,name]);}
  function startEdit(e){e.stopPropagation();setEditing(true);setOpen(true);}
  function cancelEdit(){setEditing(false);setCode(node.code);setName(node.name);setUnitList(node.unit?node.unit.split(',').map(s=>s.trim()).filter(Boolean):[]);setStatus(node.status);}
  function save(){onEdit({...node,code,name,unit:unitList.join(', '),status});setEditing(false);}
  return React.createElement('div',{className:'arch-l2-item'+(dragOver?' is-drag-over':'')+(dragging?' is-dragging':''),
    onDragOver:e=>{e.preventDefault();e.stopPropagation();e.dataTransfer.dropEffect='move';},
    onDragEnter:e=>{e.preventDefault();e.stopPropagation();if(!dragging)setDragOver(true);},
    onDragLeave:e=>{e.stopPropagation();setDragOver(false);},
    onDrop:e=>{
      e.preventDefault();e.stopPropagation();setDragOver(false);
      const from=Number(e.dataTransfer.getData('text/plain'));
      if(!Number.isNaN(from)&&from!==index)onReorder(from,index);
    }
  },
    React.createElement('div',{className:'arch-l2-row',onClick:()=>!editing&&setOpen(v=>!v)},
      React.createElement('span',{className:'arch-drag-handle',draggable:true,onClick:e=>e.stopPropagation(),
        onDragStart:e=>{e.dataTransfer.effectAllowed='move';e.dataTransfer.setData('text/plain',String(index));setDragging(true);},
        onDragEnd:()=>setDragging(false)
      },React.createElement(Icon,{name:'switch-vertical-01',size:14})),
      React.createElement(Icon,{name:open?'chevron-down':'chevron-right',size:14,className:'arch-l2-caret'}),
      React.createElement(Badge,{label:'LEVEL 2',type:'pill-color',color:ARCH_LEVEL_COLOR[2],size:'sm'}),
      React.createElement('span',{className:'arch-code'},node.code),
      React.createElement('span',{className:'arch-name'},node.name),
      node.unit&&React.createElement('span',{className:'arch-unit-tag'},node.unit.split(',').length+' กอง'),
      React.createElement('div',{className:'arch-row-actions',onClick:e=>e.stopPropagation()},
        !editing&&React.createElement(Button,{variant:'tertiary',size:'sm',iconOnly:true,leadingIcon:React.createElement(Icon,{name:'edit',size:14}),onClick:startEdit,'aria-label':'แก้ไข'}),
        React.createElement(Button,{variant:'tertiary',size:'sm',iconOnly:true,className:'org-delete',leadingIcon:React.createElement(Icon,{name:'trash',size:14}),onClick:()=>onDelete(node),'aria-label':'ลบ'})
      )
    ),
    open&&React.createElement('div',{className:'arch-l2-detail'},
      editing?React.createElement(React.Fragment,null,
        React.createElement(InputField,{fieldType:'default',label:'รหัส',size:'sm',value:code,onChange:setCode}),
        React.createElement(InputField,{fieldType:'default',label:'ชื่องาน',size:'sm',value:name,onChange:setName}),
        React.createElement('div',{className:'modal-field'},
          React.createElement('label',{className:'modal-label'},'กองที่รับผิดชอบทั้งหมด (เลือกได้หลายกอง)'),
          unitList.length>0&&React.createElement('div',{className:'modal-selected-chips'},
            unitList.map(o=>React.createElement('span',{key:o,className:'modal-selected-chip'},o,React.createElement('button',{onClick:()=>toggleUnit(o)},React.createElement(Icon,{name:'x',size:12}))))
          ),
          React.createElement('div',{className:'modal-owner-list'},
            unitOptions.map(o=>React.createElement('label',{key:o,className:'modal-owner-row'},
              React.createElement('input',{type:'checkbox',checked:unitList.includes(o),onChange:()=>toggleUnit(o)}),o
            ))
          )
        ),
        React.createElement('div',{className:'modal-field'},React.createElement(Toggle,{size:'sm',label:'สถานะใช้งาน',isChecked:status==='active',onChange:checked=>setStatus(checked?'active':'inactive')})),
        React.createElement('div',{className:'arch-l2-detail-actions'},
          React.createElement(Button,{variant:'secondary',size:'sm',onClick:cancelEdit},'ยกเลิก'),
          React.createElement(Button,{variant:'primary',size:'sm',onClick:save},'บันทึก')
        )
      ):React.createElement(React.Fragment,null,
        React.createElement('div',{className:'arch-l2-detail-grid'},
          React.createElement('div',{className:'arch-l2-detail-field'},React.createElement('span',{className:'report-field-label'},'Layer'),React.createElement('div',null,group.shortLabel)),
          React.createElement('div',{className:'arch-l2-detail-field'},React.createElement('span',{className:'report-field-label'},'Building Block'),React.createElement('div',null,l0.code+' '+l0.name)),
          React.createElement('div',{className:'arch-l2-detail-field'},React.createElement('span',{className:'report-field-label'},'Key Work Process'),React.createElement('div',null,l1.code+' '+l1.name)),
          React.createElement('div',{className:'arch-l2-detail-field'},React.createElement('span',{className:'report-field-label'},'กองที่รับผิดชอบทั้งหมด'),React.createElement('div',null,node.unit||'—')),
          React.createElement('div',{className:'arch-l2-detail-field'},React.createElement('span',{className:'report-field-label'},'ปี'),React.createElement('div',null,'2569')),
          React.createElement('div',{className:'arch-l2-detail-field'},React.createElement('span',{className:'report-field-label'},'สถานะ'),React.createElement(Badge,{label:node.status==='active'?'เปิดใช้งาน':'ปิดใช้งาน',type:'pill-color',color:node.status==='active'?'success':'gray',size:'sm'}))
        )
      )
    )
  );
}

function ArchLevel1Row({node,group,l0,index,onEdit,onDelete,onAddL2,onEditL2,onDeleteL2,onReorder,onReorderL2}){
  const [open,setOpen]=React.useState(false);
  const [dragOver,setDragOver]=React.useState(false);
  const [dragging,setDragging]=React.useState(false);
  const hasChildren=node.children&&node.children.length>0;
  return React.createElement('div',{className:'arch-l1-card'+(dragOver?' is-drag-over':'')+(dragging?' is-dragging':''),
    onDragOver:e=>{e.preventDefault();e.dataTransfer.dropEffect='move';},
    onDragEnter:e=>{e.preventDefault();if(!dragging)setDragOver(true);},
    onDragLeave:()=>setDragOver(false),
    onDrop:e=>{
      e.preventDefault();setDragOver(false);
      const from=Number(e.dataTransfer.getData('text/plain'));
      if(!Number.isNaN(from)&&from!==index)onReorder(from,index);
    }
  },
    React.createElement('div',{className:'arch-l1-row'},
      React.createElement('span',{className:'arch-drag-handle',draggable:true,
        onDragStart:e=>{e.dataTransfer.effectAllowed='move';e.dataTransfer.setData('text/plain',String(index));setDragging(true);},
        onDragEnd:()=>setDragging(false)
      },React.createElement(Icon,{name:'switch-vertical-01',size:15})),
      React.createElement(Button,{variant:'tertiary',size:'sm',iconOnly:true,onClick:()=>setOpen(v=>!v),leadingIcon:React.createElement(Icon,{name:open?'chevron-down':'chevron-right',size:15})}),
      React.createElement(Badge,{label:'LEVEL 1',type:'pill-color',color:ARCH_LEVEL_COLOR[1],size:'sm'}),
      React.createElement('span',{className:'arch-code'},node.code),
      React.createElement('span',{className:'arch-name'},node.name),
      React.createElement('span',{className:'arch-meta'},countChildren(node)+' งาน'+(ownUnitCount(node)?' - '+ownUnitCount(node)+' ฝ่าย':'')),
      React.createElement(Badge,{label:node.status==='active'?'เปิดใช้งาน':'ปิดใช้งาน',type:'pill-color',color:node.status==='active'?'success':'gray',size:'sm'}),
      React.createElement('div',{className:'arch-row-actions'},
        React.createElement(Button,{variant:'tertiary',size:'sm',iconOnly:true,leadingIcon:React.createElement(Icon,{name:'edit',size:14}),onClick:()=>onEdit(node),'aria-label':'แก้ไข'}),
        React.createElement(Button,{variant:'tertiary',size:'sm',iconOnly:true,className:'org-delete',leadingIcon:React.createElement(Icon,{name:'trash',size:14}),onClick:()=>onDelete(node),'aria-label':'ลบ'})
      )
    ),
    open&&React.createElement('div',{className:'arch-l2-list'},
      React.createElement('div',{className:'arch-l2-list-hint'},'LEVEL 2 งาน (Jobs) ระดับกองเป็นผู้รับผิดชอบ'+(unitCount(node)?' ( '+unitCount(node)+' กอง )':'')),
      (node.children||[]).map((c,i)=>React.createElement(ArchLevel2Row,{key:c.id,node:c,l0,l1:node,group,index:i,onEdit:onEditL2,onDelete:onDeleteL2,onReorder:onReorderL2})),
      React.createElement(Button,{variant:'primary',size:'sm',className:'arch-add-job-btn',leadingIcon:React.createElement(Icon,{name:'plus',size:14}),onClick:()=>onAddL2(node,l0)},'เพิ่ม Job')
    )
  );
}

function ArchDetail({group,selected,onAdd,onEdit,onDelete,onEditL2,onReorderL1,onReorderL2}){
  return React.createElement('div',{className:'arch-detail'},
    React.createElement('div',{className:'arch-breadcrumb'},group.shortLabel,React.createElement(Icon,{name:'chevron-right',size:13}),selected.code),
    React.createElement('div',{className:'arch-level0-card'},
      React.createElement('div',{className:'arch-level0-top'},
        React.createElement(Badge,{label:'LEVEL 0',type:'pill-color',color:ARCH_LEVEL_COLOR[0],size:'md'}),
        React.createElement('span',{className:'arch-level0-hint'},ARCH_LEVEL_HINT[0]+(selected.owners&&selected.owners.length?' · รับผิดชอบ '+selected.owners.length+' หน่วยงาน':'')),
        React.createElement('div',{className:'arch-row-actions'},
          React.createElement(Button,{variant:'secondary',size:'sm',leadingIcon:React.createElement(Icon,{name:'edit',size:14}),onClick:()=>onEdit(0,selected,null)},'แก้ไข'),
          React.createElement(Button,{variant:'secondary',size:'sm',className:'btn-danger-outline',leadingIcon:React.createElement(Icon,{name:'trash',size:14}),onClick:()=>onDelete(0,selected)},'ลบ')
        )
      ),
      React.createElement('h3',null,selected.code+' '+selected.name),
      React.createElement('div',{className:'arch-level0-meta'},
        React.createElement('span',null,selected.code),React.createElement('span',null,'·'),
        React.createElement('span',null,countChildren(selected)+' กระบวนการทำงาน (L1)'),
        React.createElement(Badge,{label:selected.status==='active'?'เปิดใช้งาน':'inactive',type:'pill-color',color:selected.status==='active'?'success':'gray',size:'sm'}),
        selected.owners&&selected.owners.length>0&&React.createElement('span',{className:'arch-level0-owners'},'สายงานที่รับผิดชอบ: '+selected.owners.join(', '))
      )
    ),
    React.createElement('div',{className:'arch-level1-head'},
      React.createElement(Badge,{label:'LEVEL 1',type:'pill-color',color:ARCH_LEVEL_COLOR[1],size:'md'}),
      React.createElement('span',{className:'arch-level0-hint'},ARCH_LEVEL_HINT[1]+(unitCount(selected)?' ( '+unitCount(selected)+' ฝ่าย )':'')),
      React.createElement(Button,{variant:'primary',size:'sm',className:'arch-add-l1-btn',leadingIcon:React.createElement(Icon,{name:'plus',size:14}),onClick:()=>onAdd(1,selected,null)},'เพิ่ม Work Process')
    ),
    React.createElement('div',{className:'arch-l1-list'},
      (selected.children||[]).map((c,i)=>React.createElement(ArchLevel1Row,{key:c.id,node:c,group,l0:selected,index:i,
        onEdit:n=>onEdit(1,n,selected),onDelete:n=>onDelete(1,n),
        onAddL2:(n,l0n)=>onAdd(2,n,l0n),onEditL2,onDeleteL2:n=>onDelete(2,n),
        onReorder:(from,to)=>onReorderL1(selected.id,from,to),
        onReorderL2:(from,to)=>onReorderL2(c.id,from,to)
      }))
    )
  );
}

function ArchPanel(){
  const [archYear,setArchYear]=React.useState('2569');
  const [groups,setGroups]=React.useState(()=>cloneTree(window.BA_GROUPS));
  const [activeGroup,setActiveGroup]=React.useState(groups[0].key);
  const [search,setSearch]=React.useState('');
  const group=groups.find(g=>g.key===activeGroup);
  const [selectedId,setSelectedId]=React.useState(group.children[0]&&group.children[0].id);
  const selected=group.children.find(n=>n.id===selectedId)||group.children[0];
  const [addCtx,setAddCtx]=React.useState(null);
  const [editCtx,setEditCtx]=React.useState(null);
  const [deleteCtx,setDeleteCtx]=React.useState(null);
  const [toast,setToast]=React.useState(null);

  function switchGroup(key){
    setActiveGroup(key);
    const g=groups.find(x=>x.key===key);
    setSelectedId(g.children[0]&&g.children[0].id);
  }
  function updateGroupChildren(fn){
    setGroups(gs=>gs.map(g=>g.key===activeGroup?{...g,children:fn(g.children)}:g));
  }
  function handleAddSubmit(values){
    const {level,parentNode}=addCtx;
    const child={id:'n'+Date.now(),code:values.code,name:values.name,status:values.status,unit:values.unit,children:level<2?[]:undefined};
    if(level===0){
      updateGroupChildren(children=>[...children,child]);
    }else{
      updateGroupChildren(children=>treeInsert(children,parentNode.id,child));
    }
    setAddCtx(null);setToast('เพิ่มเรียบร้อยแล้ว');
  }
  function handleEditSubmit(values){
    const {node}=editCtx;
    updateGroupChildren(children=>treeUpdate(children,node.id,n=>({...n,...values})));
    setEditCtx(null);setToast('บันทึกเรียบร้อยแล้ว');
  }
  function handleDirectEditL2(updatedNode){
    updateGroupChildren(children=>treeUpdate(children,updatedNode.id,()=>updatedNode));
    setToast('บันทึกเรียบร้อยแล้ว');
  }
  // Drag-reorder within one parent's own children only — the moved sibling list is
  // renumbered against the parent's own code so <parentCode>.1, .2, .3 always matches
  // the new on-screen order.
  function handleReorderL1(l0Id,from,to){
    updateGroupChildren(children=>treeUpdate(children,l0Id,l0=>{
      const reordered=renumberSiblings(arrayMove(l0.children||[],from,to),l0.code);
      // An L1's own code can change position (and so code) here — keep its L2
      // children's codes (which embed the parent's code as a prefix) in sync too.
      const withL2Synced=reordered.map(l1=>l1.children?{...l1,children:renumberSiblings(l1.children,l1.code)}:l1);
      return {...l0,children:withL2Synced};
    }));
  }
  function handleReorderL2(l1Id,from,to){
    updateGroupChildren(children=>treeUpdate(children,l1Id,l1=>({...l1,children:renumberSiblings(arrayMove(l1.children||[],from,to),l1.code)})));
  }
  function handleDeleteConfirm(){
    const {node}=deleteCtx;
    updateGroupChildren(children=>treeDelete(children,node.id));
    if(node.id===selectedId)setSelectedId(group.children.find(n=>n.id!==node.id)?.id);
    setDeleteCtx(null);setToast('ลบเรียบร้อยแล้ว');
  }
  const levelLabelOf=l=>l===0?'LEVEL 0':l===1?'LEVEL 1 (Work Process)':'L2 (Job)';
  function buildAncestors(ctx){
    if(!ctx)return [];
    const {level,parentNode,ancestorL0}=ctx;
    if(level===1)return [{code:parentNode.code,name:parentNode.name}];
    if(level===2)return [{code:ancestorL0.code,name:ancestorL0.name},{code:parentNode.code,name:parentNode.name}];
    return [];
  }
  function buildAncestorsForEdit(ctx){
    if(!ctx)return [];
    const {level,ancestorL0}=ctx;
    if(level===1&&ancestorL0)return [{code:ancestorL0.code,name:ancestorL0.name}];
    return [];
  }
  function codeExampleFor(level,parentNode){
    const map={governance:'เช่น S1, S2',core:'เช่น C1, C2',enable:'เช่น E1, E2'};
    if(level===0)return map[activeGroup]||'เช่น S1, S2';
    if(level===1)return parentNode?'เช่น '+parentNode.code+'.1, '+parentNode.code+'.2':'เช่น C1.1, C1.2';
    return parentNode?'เช่น '+parentNode.code+'.1, '+parentNode.code+'.2':'เช่น C1.1.1, C1.1.2';
  }
  const searchResults=React.useMemo(()=>archSearch(group.children,search),[group,search]);
  function jumpToResult(r){setSelectedId(r.l0.id);setSearch('');}

  return React.createElement('div',{className:'card panel'},
    React.createElement('div',{className:'panel-head'},
      React.createElement('div',null,React.createElement('h2',null,'PEA สถาปัตกรรมธุรกิจ (PEA Business Architecture) ปี '+archYear),React.createElement('p',null,'โครงสร้าง 3 ระดับ : LEVEL 0 กระบวนการสำคัญ (Key Work Process) ▸ LEVEL 1 กระบวนการทำงาน (Work Process) ▸ LEVEL 2 งาน (Job)')),
      React.createElement('div',{className:'panel-head-actions'},
        React.createElement(window.SelectMenu,{style:{width:'120px'},value:archYear,onChange:setArchYear,options:['2569','2568','2567'].map(y=>({value:y,label:'ปี '+y}))}),
        React.createElement(Button,{variant:'secondary',size:'md',leadingIcon:React.createElement(Icon,{name:'upload-cloud-01',size:16})},'Import Excel'),
        React.createElement(Button,{variant:'secondary',size:'md',leadingIcon:React.createElement(Icon,{name:'download',size:16})},'Export โครงสร้าง')
      )
    ),
    // รอบจัดทำโครงสร้างเป็นรายปี และเปิดให้เริ่มทำของปีถัดไปได้ตั้งแต่ ก.ย. ของทุกปี
    // บอกไว้ตรงนี้เพราะคนมักเข้ามาหาว่าจะสร้างปีใหม่ได้เมื่อไหร่ ไม่ใช่ตอนกดปุ่มเพิ่มแล้วค่อยรู้
    React.createElement('div',{className:'arch-year-alert'},
      React.createElement(Icon,{name:'alert-circle',size:18}),
      React.createElement('div',null,
        React.createElement('div',{className:'arch-year-alert-title'},'เปิดให้จัดทำโครงสร้างของปีใหม่ตั้งแต่เดือนกันยายนของทุกปี'),
        React.createElement('div',{className:'arch-year-alert-desc'},'เมื่อถึงรอบ ให้เลือกปีใหม่ที่ช่องเลือกปีด้านบน แล้วเพิ่ม Building Block หรือ Import Excel โครงสร้างของปีนั้น · ระหว่างนี้ยังดูและแก้ไขโครงสร้างของปีที่เลือกอยู่ได้ตามปกติ')
      )
    ),
    React.createElement('div',{className:'arch-search-bar'},
      React.createElement(InputField,{fieldType:'default',placeholder:'กระบวนการสำคัญ, กระบวนการทำงาน, งาน...',size:'md',value:search,onChange:setSearch,leadingIcon:React.createElement(Icon,{name:'search',size:17}),style:{width:'326px',height:'40px'}})
    ),
    React.createElement('div',{className:'arch-tabs'},
      groups.map(g=>React.createElement('button',{key:g.key,className:'arch-tab'+(activeGroup===g.key?' is-active':''),onClick:()=>switchGroup(g.key)},g.shortLabel))
    ),
    React.createElement('div',{className:'arch-tab-banner'},
      React.createElement(FeaturedIcon,{icon:'building-07',size:'md',color:'gray',variant:'light'}),
      React.createElement('div',null,
        React.createElement('div',{className:'arch-tab-banner-title'},group.shortLabel),
        React.createElement('div',{className:'arch-tab-banner-desc'},group.hint)
      )
    ),
    search.trim()?React.createElement(ArchSearchResults,{results:searchResults,onJump:jumpToResult}):React.createElement('div',{className:'arch-body'},
      React.createElement('div',{className:'arch-sidebar'},
        React.createElement(Button,{variant:'primary',size:'md',className:'arch-add-bb-btn',leadingIcon:React.createElement(Icon,{name:'plus',size:14}),onClick:()=>setAddCtx({level:0,parentNode:null})},'เพิ่ม Building Block'),
        React.createElement('div',{className:'arch-block-list'},
          group.children.map(n=>React.createElement('button',{key:n.id,className:'arch-block-item'+(selected&&selected.id===n.id?' is-active':''),onClick:()=>setSelectedId(n.id)},
            React.createElement('span',{className:'arch-block-code'},n.code),
            React.createElement('span',{className:'arch-block-name'},n.name)
          ))
        )
      ),
      selected?React.createElement(ArchDetail,{group,selected,
        onAdd:(level,parentNode,ancestorL0)=>setAddCtx({level,parentNode,ancestorL0}),
        onEdit:(level,node,ancestorL0)=>setEditCtx({level,node,ancestorL0}),
        onDelete:(level,node)=>setDeleteCtx({level,node}),
        onEditL2:handleDirectEditL2,
        onReorderL1:handleReorderL1,
        onReorderL2:handleReorderL2
      }):React.createElement('div',{className:'arch-empty'},'ยังไม่มี Building Block ในกลุ่มนี้')
    ),
    addCtx&&React.createElement(ArchNodeModal,{title:'เพิ่ม'+(addCtx.level===0?' Building Block':addCtx.level===1?' Work Process':' Job'),groupLabel:group.label,levelLabel:levelLabelOf(addCtx.level),codeExample:codeExampleFor(addCtx.level,addCtx.parentNode),year:archYear,ancestors:buildAncestors(addCtx),onClose:()=>setAddCtx(null),onSubmit:handleAddSubmit}),
    editCtx&&React.createElement(ArchNodeModal,{title:'แก้ไข '+editCtx.node.code,groupLabel:group.label,levelLabel:levelLabelOf(editCtx.level),initial:editCtx.node,codeExample:codeExampleFor(editCtx.level,null),year:archYear,ancestors:buildAncestorsForEdit(editCtx),onClose:()=>setEditCtx(null),onSubmit:handleEditSubmit}),
    deleteCtx&&React.createElement(ArchDeleteModal,{node:deleteCtx.node,onClose:()=>setDeleteCtx(null),onConfirm:handleDeleteConfirm}),
    toast&&React.createElement(Toast,{message:toast,onDone:()=>setToast(null)})
  );
}

function KpiPanel(){
  const maxV=Math.max(...window.KPI_TREND);
  return React.createElement('div',{className:'panel-stack'},
    React.createElement('div',{className:'card panel'},
      React.createElement('div',{className:'panel-head'},
        React.createElement('div',null,React.createElement('h2',null,'แนวโน้มผลการดำเนินงาน KPI องค์กร'),React.createElement('p',null,'ร้อยละความสำเร็จ SLA รายเดือน (12 เดือนล่าสุด)'))
      ),
      React.createElement('div',{className:'trend-chart'},
        window.KPI_TREND.map((v,i)=>React.createElement('div',{key:i,className:'trend-bar-wrap'},
          React.createElement('div',{className:'trend-bar',style:{height:(v/maxV*100)+'%'}}),
          React.createElement('span',{className:'trend-value'},v)
        ))
      )
    ),
    React.createElement('div',{className:'card panel'},
      React.createElement('div',{className:'panel-head'},
        React.createElement('div',null,React.createElement('h2',null,'ภาระงานและอัตราผ่าน SLA รายหน่วยงาน'))
      ),
      React.createElement('div',{className:'table-scroll'},
        React.createElement('table',{className:'data-table'},
          React.createElement('thead',null,React.createElement('tr',null,['หน่วยงาน','รายงานทั้งหมด','ตรงเวลา','ล่าช้า','อัตราผ่าน SLA'].map(c=>React.createElement('th',{key:c},c)))),
          React.createElement('tbody',null,window.WORKLOAD_KPI.map((w,i)=>React.createElement('tr',{key:i},
            React.createElement('td',null,w.unit),
            React.createElement('td',null,w.reports),
            React.createElement('td',null,w.onTime),
            React.createElement('td',null,w.late),
            React.createElement('td',null,React.createElement('span',{className:'rate-pill',style:{background:w.passRate>=90?'var(--pea-bg-success-secondary)':'var(--pea-bg-warning-secondary)',color:w.passRate>=90?'var(--pea-fg-success-secondary)':'var(--pea-fg-warning-secondary)'}},w.passRate+'%'))
          )))
        )
      )
    )
  );
}

function App(){
  const [tab,setTab]=React.useState('org');
  const panels={org:OrgPanel,sla:window.SlaPanel,arch:ArchPanel,kpi:KpiPanel,users:window.UserManagementPanel};
  const Panel=panels[tab];
  return React.createElement(React.Fragment,null,
    React.createElement(window.PageHeader,{
      backHref:'/',
      avatarText:'สด',
      breadcrumb:[{label:'หน้าหลัก',href:'/'},{label:'ตั้งค่า BA & SLA Master'}],
      title:'ตั้งค่า BA & SLA Master',
      tabs:React.createElement(TopTabs,{active:tab,setActive:setTab})
    }),
    React.createElement('main',{className:'page'},
      React.createElement('div',{className:'settings-content'},React.createElement(Panel,null))
    )
  );
}

export default App;
