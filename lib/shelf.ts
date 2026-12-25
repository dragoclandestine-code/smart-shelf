export const catalog = [
 {id:"water",name:"Spring Water",category:"Beverages",shelf:"A1",barcode:"100001",price:175,grams:520,initialQuantity:12,capacity:16},
 {id:"chips",name:"Sea Salt Chips",category:"Snacks",shelf:"A2",barcode:"100002",price:225,grams:60,initialQuantity:8,capacity:12},
 {id:"bar",name:"Protein Bar",category:"Snacks",shelf:"A3",barcode:"100003",price:325,grams:65,initialQuantity:3,capacity:12},
 {id:"coffee",name:"Cold Brew",category:"Beverages",shelf:"B1",barcode:"100004",price:425,grams:330,initialQuantity:6,capacity:10},
 {id:"sandwich",name:"Turkey Sandwich",category:"Fresh food",shelf:"B2",barcode:"100005",price:595,grams:190,initialQuantity:4,capacity:8},
 {id:"nuts",name:"Trail Mix",category:"Snacks",shelf:"B3",barcode:"100006",price:275,grams:80,initialQuantity:0,capacity:10},
];
export type Product = typeof catalog[number];
export type Action = "scan"|"remove"|"unscanned"|"return"|"restock"|"checkout"|"cancel"|"acknowledge"|"reset";
export type Event = {seq:number,action:Action,productId:string|null,timestamp:number};
export type Log = Event & {title:string,detail:string,level:"ok"|"warn"|"error"|"info",delta:number,stock:number|null};
export function replay(products:Product[],events:Event[]) {
 const inventory=Object.fromEntries(products.map(p=>[p.id,p.initialQuantity]));
 let cart:Record<string,number>={}, missing:Record<string,number>={}, pending:string|null=null, revenue=0, checkouts=0;
 let logs:Log[]=[];
 for(const e of events){
  const p=products.find(p=>p.id===e.productId);
  let title="",detail="",level:Log["level"]="info",delta=0;
  if(e.action==="reset"){for(const p of products)inventory[p.id]=p.initialQuantity;cart={};missing={};pending=null;revenue=0;checkouts=0;logs=[];continue}
  if(e.action==="scan"&&p){pending=p.id;title="Barcode verified";detail=p.name+" • awaiting removal";level="warn";}
  else if((e.action==="remove"||e.action==="unscanned")&&p){
   inventory[p.id]--;delta=-p.grams;
   if(e.action==="remove"&&pending===p.id){cart[p.id]=(cart[p.id]||0)+1;pending=null;title="Item added to cart";detail=p.name+" • scan matched";level="ok";}
   else{missing[p.id]=(missing[p.id]||0)+1;title="Unmatched removal";detail=p.name+" • no matching barcode; review required";level="error";if(pending===p.id)pending=null;}
  }else if(e.action==="return"&&p){
   inventory[p.id]++;delta=p.grams;
   if(missing[p.id]>0){missing[p.id]--;title="Discrepancy resolved";detail=p.name+" • unmatched item returned";}
   else{cart[p.id]--;title="Item returned";detail=p.name+" • removed from cart";}level="ok";
  }else if(e.action==="restock"&&p){inventory[p.id]++;delta=p.grams;title="Inventory restocked";detail=p.name+" • one unit added";level="ok";}
  else if(e.action==="checkout"){const total=products.reduce((s,p)=>s+(cart[p.id]||0)*p.price,0);revenue+=total;checkouts++;cart={};pending=null;title="Demo checkout completed";detail="$"+(total/100).toFixed(2)+" • no payment collected";level="ok";}
  else if(e.action==="cancel"){pending=null;title="Pending scan canceled";detail="No inventory change";}
  else if(e.action==="acknowledge"&&p){missing[p.id]=0;title="Discrepancy reviewed";detail=p.name+" • stock remains adjusted, not billed";level="info";}
  else continue;
  logs.push({...e,title,detail,level,delta,stock:p?inventory[p.id]:null});
 }
 return {inventory,cart,missing,pending,revenue,checkouts,logs,version:events.at(-1)?.seq||0};
}
export type State=ReturnType<typeof replay>;
export function validate(action:Action,p:Product|undefined,s:State){
 const id=p?.id||""; const qty=s.inventory[id]||0;
 if(!["scan","remove","unscanned","return","restock","checkout","cancel","acknowledge","reset"].includes(action))return "Unknown action.";
 if(!["checkout","cancel","reset"].includes(action)&&!p)return "Select a valid product or barcode.";
 if(action==="scan"&&qty<=0)return "This shelf is empty.";
 if((action==="remove"||action==="unscanned")&&qty<=0)return "This shelf is empty.";
 if((action==="return"||action==="restock")&&qty>=p!.capacity)return "Shelf is at capacity.";
 if(action==="return"&&!((s.cart[id]||0)+(s.missing[id]||0)))return "No matching cart item or unreviewed removal to return.";
 if(action==="acknowledge"&&!s.missing[id])return "No unresolved discrepancy for this product.";
 if(action==="checkout"&&!Object.values(s.cart).some(n=>n>0))return "The cart is empty.";
 if(action==="checkout"&&Object.values(s.missing).some(n=>n>0))return "Review unmatched removals before checkout.";
 if(action==="checkout"&&s.pending)return "Complete or cancel the pending scan first.";
 if(action==="cancel"&&!s.pending)return "No pending scan.";
 return null;
}
