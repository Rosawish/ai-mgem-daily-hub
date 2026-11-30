'use strict';
const byId=id=>document.getElementById(id);
const textElement=(name,value,cls)=>{const el=document.createElement(name);if(cls)el.className=cls;el.textContent=value;return el;};
const canonicalURL=value=>{try{const url=new URL(value);return url.protocol==='https:'?url.href:null;}catch{return null;}};
let papers=[];
function paperCard(p){
  const card=textElement('article','','card paper-card');
  card.id=p.id;
  card.append(textElement('div',p.date+'　／　重點段落核讀','eyebrow'),textElement('h2',p.title),textElement('p',p.summary));
  const detail=document.createElement('details');
  detail.append(textElement('summary','研究架構與論述寫法'));
  const pairs=[['研究架構',p.researchStructure],['論述拆解',p.argumentNotes]].filter(([,v])=>v);
  for(const [label,description] of pairs)detail.append(textElement('h3',label),textElement('p',description));
  if(pairs.length)card.append(detail);
  const url=canonicalURL(p.url);
  if(url){
    const a=textElement('a','查閱原始研究 ↗','read-link');a.href=url;a.target='_blank';a.rel='noopener noreferrer';card.append(a);
  }
  return card;
}
function renderPapers(){
  const q=byId('paperSearch').value.trim().toLocaleLowerCase('zh-TW'),date=byId('paperDate').value;
  const matches=papers.filter(p=>(!date||p.date===date)&&(!q||[p.title,p.summary,p.researchStructure,p.argumentNotes,p.url].join(' ').toLocaleLowerCase('zh-TW').includes(q)));
  byId('paperCount').textContent='找到 '+matches.length+' 篇文獻';
  byId('paperList').replaceChildren(...(matches.length?matches.map(paperCard):[textElement('p','沒有符合條件的文獻，請調整關鍵字或日期。','empty card')]));
}
async function start(){
  try{
    const res=await fetch('./data/research.json',{cache:'no-store'});
    if(!res.ok)throw Error(res.status);
    const data=await res.json();papers=data.papers;
    const dates=[...new Set(papers.map(x=>x.date))].sort().reverse();
    byId('research-total').textContent=papers.length+' 篇已整理文獻';
    byId('research-dates').textContent=dates.length?dates.at(-1)+' 至 '+dates[0]:'';
    for(const d of dates){const o=textElement('option',d);o.value=d;byId('paperDate').append(o);}
    byId('paperSearch').addEventListener('input',renderPapers);
    byId('paperDate').addEventListener('change',renderPapers);
    byId('paperReset').addEventListener('click',()=>{byId('paperSearch').value='';byId('paperDate').value='';renderPapers();byId('paperSearch').focus();});
    renderPapers();
  }catch(e){byId('research-total').textContent='尚無法載入';byId('paperCount').textContent='文獻資料暫時無法讀取，請重新整理。';}
}
start();
