const news=!location.pathname.endsWith('search.html');
const input=document.querySelector('input'),statusBox=document.querySelector('output');
const list=document.querySelector('#results'),pages=document.querySelector('#pages'),modal=document.querySelector('dialog');
let version=0,detail=0;
async function request(data){
 const r=await fetch('ajax.php',{method:'POST',body:new URLSearchParams(data)});
 if(!r.ok)throw Error('Ошибка сервера');
 return r.json()
}
function add(parent,tag,text,click){
 const node=document.createElement(tag);node.textContent=text;
 if(click)node.onclick=click;parent.append(node);return node
}
async function openNews(id){
 const v=++detail;
 modal.querySelector('h2').textContent='Загрузка…';modal.querySelector('p').textContent='';modal.showModal();
 try{
  const n=await request({type:'news',id});
  if(v!==detail)return;
  modal.querySelector('h2').textContent=n.title;modal.querySelector('p').textContent=n.summary+' '+n.text;
 }catch{modal.querySelector('h2').textContent='Не удалось загрузить новость'}
}
async function load(page=1,offset=0){
 const v=++version;
 statusBox.textContent='Загрузка…';
 try{
  const data=await request({type:news?'news':'nickname',q:input.value,page,offset});
  if(v!==version)return;
  if(!offset)list.replaceChildren();
  pages.replaceChildren();statusBox.textContent='Найдено: '+data.total;
  if(news){
   for(const n of data.items){
    const card=add(list,'article','');add(card,'h2',n.title);add(card,'p',n.summary);
    add(card,'button','Прочитать больше',()=>openNews(n.id))
   }
   for(let i=1;i<=Math.ceil(data.total/5);i++)add(pages,'button',i,()=>load(i)).disabled=i===page;
  }else{
   if(!offset)add(list,'ol','');
   for(const name of data.items)add(list.firstChild,'li',name);
   const next=offset+data.items.length;
   if(next<data.total)add(pages,'button','Загрузить ещё',()=>load(1,next))
  }
 }catch{if(v===version)statusBox.textContent='Нет связи с сервером. Повторите поиск.'}
}
input.form.onsubmit=e=>{e.preventDefault();load()};
input.oninput=()=>load();load();
