const db=DB.load();
const id=Number(new URLSearchParams(location.search).get('id'));
const find=i=>db.products.find(p=>p.id===i);
const supplier=i=>esc((db.suppliers.find(s=>s.id===i)||{name:'None'}).name);
const link=p=>`<a href="product-details.html?id=${p.id}">${esc(p.name)}</a>`;
const move=(p,change,reason)=>db.log.unshift({time:new Date().toLocaleString(),name:p.name,change,left:p.qty,reason});
const options=(list,all)=>(all?`<option value="">${all}</option>`:'')+list.map(([v,t])=>`<option value="${esc(v)}">${esc(t)}</option>`).join('');
const cats=()=>[...new Set(db.products.map(p=>p.category))].map(c=>[c,c]);
const productTable=list=>table(['Product','Category','Price','Qty','Status','Actions'],list.map(p=>[link(p),esc(p.category),money(p.price),p.qty,tag(p),`<a href="add-product.html?id=${p.id}">Edit</a> <button class="danger" data-del="${p.id}">Delete</button>`]),'No products match. Change the filters or add a product.');
function onDelete(redraw){
  $('main').addEventListener('click',e=>{
    const p=find(Number(e.target.dataset.del));
    if(!p||!confirm(`Delete ${p.name}?`))return;
    move(p,-p.qty,'Product deleted');db.log[0].left=0;
    db.products=db.products.filter(x=>x!==p);DB.save(db);redraw();
  });
}
const pages={
login(){
  $('form').addEventListener('submit',e=>{e.preventDefault();localStorage.setItem('stockwise-user',$('#user').value);location.href='dashboard.html';});
},
dashboard(){
  const low=db.products.filter(p=>p.qty<=p.reorder);
  const stats=[['Products',db.products.length],['Stock value',money(db.products.reduce((s,p)=>s+p.price*p.qty,0))],['Need restocking',low.length],['Sales today',money(db.sales.filter(s=>s.day===new Date().toDateString()).reduce((t,s)=>t+s.total,0))]];
  $('#stats').innerHTML=stats.map(([t,v])=>`<div class="card">${t}<span class="big">${v}</span></div>`).join('');
  $('#out').innerHTML=table(['Product','Qty','Reorder at','Status'],low.map(p=>[link(p),p.qty,p.reorder,tag(p)]),'Everything is well stocked.');
},
inventory(){
  $('#cat').innerHTML=options(cats(),'All categories');
  const draw=()=>$('#out').innerHTML=productTable(db.products.filter(p=>!$('#cat').value||p.category===$('#cat').value));
  $('#cat').addEventListener('change',draw);onDelete(draw);draw();
},
search(){
  $('#cat').innerHTML=options(cats(),'All categories');
  const draw=()=>{const q=$('#q').value.trim().toLowerCase();
    $('#out').innerHTML=productTable(db.products.filter(p=>p.name.toLowerCase().includes(q)&&(!$('#cat').value||p.category===$('#cat').value)&&(!$('#stat').value||status(p)[0]===$('#stat').value)));};
  $('main').addEventListener('input',draw);onDelete(draw);draw();
},
'add-product'(){
  const f=$('form'),old=find(id);
  f.supplier.innerHTML=options(db.suppliers.map(s=>[s.id,s.name]));
  if(old){$('h1').textContent='Edit product';for(const k of ['name','category','price','qty','reorder','supplier'])f.elements[k].value=old[k];}
  f.addEventListener('submit',e=>{e.preventDefault();
    const d=Object.fromEntries(new FormData(f));
    for(const k of ['price','qty','reorder','supplier'])d[k]=Number(d[k]);
    d.name=d.name.trim();d.category=d.category.trim();
    d.category=(cats().find(([c])=>c.toLowerCase()===d.category.toLowerCase())||[d.category])[0];
    if(!d.name||!d.category){$('.msg').textContent='Enter a name and category.';return;}
    const p=old||{id:Date.now()},before=old?old.qty:0;
    Object.assign(p,d);if(!old)db.products.push(p);
    if(p.qty!==before)move(p,p.qty-before,old?'Edited':'New product');
    DB.save(db);location.href=`product-details.html?id=${p.id}`;
  });
},
'product-details'(){
  const p=find(id);
  if(!p){$('main').innerHTML='<h1>Product not found</h1><a href="inventory.html">Back to inventory</a>';return;}
  const draw=()=>{$('h1').textContent=p.name;
    $('#out').innerHTML=`<p>${tag(p)}</p><p>Category: ${esc(p.category)}<br>Price: ${money(p.price)}<br>In stock: <b>${p.qty}</b><br>Reorder at: ${p.reorder}<br>Supplier: ${supplier(p.supplier)}</p><a class="btn alt" href="add-product.html?id=${p.id}">Edit product</a>`;};
  $('form').addEventListener('submit',e=>{e.preventDefault();const n=Number($('#change').value);
    if(!n||p.qty+n<0){$('.msg').textContent='Enter a change that keeps stock at zero or more.';return;}
    p.qty+=n;move(p,n,$('#reason').value);DB.save(db);e.target.reset();$('.msg').textContent='Stock updated.';draw();});
  draw();
},
'stock-log'(){
  $('#out').innerHTML=table(['Time','Product','Change','Left','Reason'],db.log.map(l=>[l.time,esc(l.name),(l.change>0?'+':'')+l.change,l.left,esc(l.reason)]),'No stock movements yet. Adjust stock or make a sale.');
},
suppliers(){
  const draw=()=>$('#out').innerHTML=table(['Supplier','Contact','Email','Products'],db.suppliers.map(s=>[esc(s.name),esc(s.contact),`<a href="mailto:${esc(s.email)}">${esc(s.email)}</a>`,db.products.filter(p=>p.supplier===s.id).length]),'No suppliers yet.');
  $('form').addEventListener('submit',e=>{e.preventDefault();const s=Object.fromEntries([...new FormData(e.target)].map(([k,v])=>[k,v.trim()]));
    if(!s.name||!s.contact){alert('Enter a company and contact person.');return;}
    db.suppliers.push({id:Date.now(),...s});DB.save(db);e.target.reset();draw();});
  draw();
},
checkout(){
  const cart=new Map();
  const fill=()=>$('#item').innerHTML=options(db.products.filter(p=>p.qty>0).map(p=>[p.id,`${p.name} (${p.qty} left) - ${money(p.price)}`]));
  const total=()=>[...cart].reduce((s,[i,n])=>s+find(i).price*n,0);
  const draw=()=>{$('#out').innerHTML=table(['Product','Qty','Amount',''],[...cart].map(([i,n])=>[esc(find(i).name),n,money(find(i).price*n),`<button class="alt" data-rm="${i}">Remove</button>`]),'The cart is empty.')+`<p class="big">Total: ${money(total())}</p>`;$('#pay').disabled=!cart.size;};
  $('form').addEventListener('submit',e=>{e.preventDefault();const p=find(Number($('#item').value)),n=Number($('#n').value);
    if(!p)return;const next=(cart.get(p.id)||0)+n;
    if(next>p.qty){$('.msg').textContent=`Only ${p.qty} of ${p.name} available.`;return;}
    cart.set(p.id,next);$('.msg').textContent=`Added ${p.name}.`;draw();});
  $('#out').addEventListener('click',e=>{if(e.target.dataset.rm){cart.delete(Number(e.target.dataset.rm));draw();}});
  $('#pay').addEventListener('click',()=>{const t=total();
    for(const [i,n] of cart){const p=find(i);p.qty-=n;move(p,-n,'Sale');}
    db.sales.push({day:new Date().toDateString(),time:new Date().toLocaleString(),items:[...cart.values()].reduce((a,b)=>a+b,0),total:t});
    DB.save(db);cart.clear();fill();draw();$('.msg').textContent=`Sale completed: ${money(t)}`;});
  fill();draw();
},
reports(){
  const vals=cats().map(([c])=>[c,db.products.filter(p=>p.category===c).reduce((s,p)=>s+p.price*p.qty,0)]);
  const max=Math.max(1,...vals.map(v=>v[1]));
  $('#chart').innerHTML=vals.map(([c,v])=>`<p>${esc(c)}: <b>${money(v)}</b></p><div class="bar" style="width:${v/max*100}%"></div>`).join('');
  $('#out').innerHTML=table(['Time','Items','Total'],db.sales.slice().reverse().map(s=>[s.time,s.items,money(s.total)]),'No sales yet. Complete one at checkout.');
}
};
pages[page]();
