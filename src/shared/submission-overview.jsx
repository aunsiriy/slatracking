import './submission-overview.css';

// Org-wide "who has sent it in, who hasn't" panel: a gauge over every unit in scope, plus
// one expandable row per group whose units read as ส่งแล้ว / ยังไม่ส่ง chips. Submission is
// binary here on purpose — half-finished drafts are the owning unit's business, not
// something an org-wide view can act on.
//
// Each page supplies its own data through `buildGroups(scopeKey, year)`, which returns
// [{key, name, children:[{name, sent}]}]; `scopes` drives the pill toggle above the list
// (e.g. สายงาน vs การไฟฟ้าเขต) and carries the word each scope counts its units in.
// `headExtra` is an optional node pinned to the right end of the head row, for a page
// that needs its own switch to live in this panel's header (see /qir-line-overview).
function SubmissionOverview({title,subtitle,years,scopes,buildGroups,headExtra}){
  const [year,setYear]=React.useState(years[0]);
  const [scopeKey,setScopeKey]=React.useState(scopes[0].key);
  const [expanded,setExpanded]=React.useState({});
  function toggle(key){setExpanded(e=>({...e,[key]:!e[key]}));}

  const scope=scopes.find(s=>s.key===scopeKey)||scopes[0];
  const unitWord=scope.unitWord;
  const groups=buildGroups(scope.key,year);
  const allUnits=groups.reduce((a,g)=>a.concat(g.children),[]);
  const overallDone=allUnits.filter(u=>u.sent).length;
  const overallPct=allUnits.length?Math.round(overallDone/allUnits.length*100):0;
  const phi=Math.PI*(1-overallPct/100);
  const ex=(100+90*Math.cos(phi)).toFixed(2);
  const ey=(100-90*Math.sin(phi)).toFixed(2);

  return React.createElement('div',{className:'card subov'},
    React.createElement('div',{className:'subov-head-row'},
      React.createElement('div',{className:'subov-head'},
        React.createElement('h3',null,title),
        subtitle&&React.createElement('p',{className:'subov-sub'},typeof subtitle==='function'?subtitle(scope):subtitle)
      ),
      React.createElement('div',{className:'subov-filters'},
        scopes.length>1&&React.createElement('div',{className:'subov-scope'},
          scopes.map(s=>React.createElement('button',{key:s.key,type:'button',className:'subov-scope-opt'+(s.key===scope.key?' is-active':''),onClick:()=>setScopeKey(s.key)},s.label))
        ),
        React.createElement(window.SelectMenu,{style:{width:'150px'},value:year,onChange:setYear,options:years.map(y=>({value:y,label:'ประจำปี '+y}))}),
        headExtra
      )
    ),
    React.createElement('div',{className:'subov-body'},
      React.createElement('div',{className:'subov-side'},
        React.createElement('div',{className:'subov-gauge'},
          React.createElement('svg',{viewBox:'0 0 200 116',className:'subov-gauge-svg'},
            React.createElement('path',{d:'M 10 100 A 90 90 0 0 1 190 100',fill:'none',stroke:'var(--pea-bg-tertiary)',strokeWidth:16,strokeLinecap:'round'}),
            overallPct>0&&React.createElement('path',{d:'M 10 100 A 90 90 0 0 1 '+ex+' '+ey,fill:'none',stroke:overallPct>=100?'var(--pea-fg-success-primary)':'var(--pea-bg-brand-solid)',strokeWidth:16,strokeLinecap:'round'})
          ),
          React.createElement('div',{className:'subov-gauge-center'},
            React.createElement('span',{className:'subov-gauge-label'},'ความคืบหน้าโดยรวม'),
            React.createElement('span',{className:'subov-gauge-value'},overallPct+'%'),
            React.createElement('span',{className:'subov-gauge-sub'},overallDone+' / '+allUnits.length+' '+unitWord+'ส่งแล้ว')
          )
        ),
        React.createElement('div',{className:'subov-legend'},
          React.createElement('span',{className:'subov-chip is-sent'},React.createElement(Icon,{name:'check-circle',size:14}),'ส่งแล้ว'),
          React.createElement('span',{className:'subov-chip'},React.createElement(Icon,{name:'clock',size:14}),'ยังไม่ส่ง')
        )
      ),
      React.createElement('div',{className:'subov-list'},
        groups.map(g=>{
          const done=g.children.filter(c=>c.sent).length;
          return React.createElement('div',{key:g.key,className:'subov-group'},
            React.createElement('button',{type:'button',className:'subov-group-head',onClick:()=>toggle(g.key)},
              React.createElement(Icon,{name:expanded[g.key]?'chevron-down':'chevron-right',size:16}),
              React.createElement('span',{className:'subov-group-name'},g.name),
              React.createElement('span',{className:'subov-group-count'+(done===g.children.length?' is-complete':'')},'ส่งแล้ว '+done+'/'+g.children.length+' '+unitWord)
            ),
            expanded[g.key]&&React.createElement('div',{className:'subov-chips'},
              // หน่วยงานที่ผูก href มาด้วย (เช่น ฝ่ายที่ส่งแบบฟอร์มแล้ว) กดเข้าไปดูรายละเอียดได้
              g.children.map((c,ci)=>React.createElement(c.href?'a':'span',{
                key:ci,
                href:c.href||undefined,
                title:c.href?('ดูรายละเอียดของ'+c.name):undefined,
                className:'subov-chip'+(c.sent?' is-sent':'')+(c.href?' is-link':'')
              },
                React.createElement(Icon,{name:c.sent?'check-circle':'clock',size:14}),
                c.name,
                c.href&&React.createElement(Icon,{name:'arrow-right',size:13,className:'subov-chip-go'})
              ))
            )
          );
        })
      )
    )
  );
}
Object.assign(window,{SubmissionOverview});
