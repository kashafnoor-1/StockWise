const page=document.body.dataset.page;
const $=s=>document.querySelector(s);
const esc=v=>String(v).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const money=n=>'Rs '+Number(n).toLocaleString('en-PK');
const status=p=>p.qty<=0?['bad','Out of stock']:p.qty<=p.reorder?['warn','Low stock']:['ok','In stock'];
const tag=p=>`<span class="tag ${status(p)[0]}">${status(p)[1]}</span>`;
const table=(heads,rows,empty)=>rows.length?`<div class="scroll"><table><tr>${heads.map(h=>`<th>${h}</th>`).join('')}</tr>${rows.map(r=>`<tr>${r.map(c=>`<td>${c}</td>`).join('')}</tr>`).join('')}</table></div>`:`<p>${empty}</p>`;
if(page!=='login'){
  if(!localStorage.getItem('stockwise-user'))location.replace('login.html');
  const links=[['dashboard','Overview'],['inventory','Inventory'],['add-product','Add product'],['search','Search'],['checkout','Checkout'],['stock-log','Stock log'],['suppliers','Suppliers'],['reports','Reports']];
  document.body.insertAdjacentHTML('afterbegin',`<nav aria-label="Main"><div class="brand"><img src="logo.svg" alt="">StockWise</div>${links.map(([f,t])=>`<a href="${f}.html" ${f===page?'aria-current="page"':''}>${t}</a>`).join('')}<button id="logout">Log out</button></nav>`);
  $('#logout').addEventListener('click',()=>{localStorage.removeItem('stockwise-user');location.href='login.html';});
}
