const KEY='stockwise';
function seed(){
  const p=(id,name,category,price,qty,reorder,supplier)=>({id,name,category,price,qty,reorder,supplier});
  return{
    products:[
      p(1,'Basmati Rice 5 kg','Grocery',2100,24,8,1),p(2,'Cooking Oil 1 L','Grocery',560,6,10,1),
      p(3,'Sugar 1 kg','Grocery',180,45,15,1),p(4,'Black Tea 475 g','Grocery',950,18,6,1),
      p(5,'A4 Paper Ream','Stationery',1450,12,5,2),p(6,'Ballpoint Pens (10)','Stationery',250,60,20,2),
      p(7,'Notebook 200 pages','Stationery',320,4,12,2),p(8,'Glue Stick','Stationery',90,0,10,2),
      p(9,'USB-C Cable','Electronics',450,22,8,3),p(10,'LED Bulb 12 W','Electronics',380,35,10,3),
      p(11,'AA Batteries (4)','Electronics',420,7,10,3),p(12,'Power Bank 10000 mAh','Electronics',3800,9,4,3)],
    suppliers:[
      {id:1,name:'City Wholesale Foods',contact:'Ahmed Raza',email:'orders@citywholesale.example'},
      {id:2,name:'PaperLine Traders',contact:'Sana Malik',email:'sales@paperline.example'},
      {id:3,name:'Volt Distributors',contact:'Bilal Khan',email:'supply@volt.example'}],
    log:[],sales:[]};
}
const DB={
  load(){try{const d=JSON.parse(localStorage.getItem(KEY));if(d)return d;}catch(e){}const d=seed();this.save(d);return d;},
  save(d){localStorage.setItem(KEY,JSON.stringify(d));}
};
