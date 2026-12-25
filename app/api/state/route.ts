import { env } from "cloudflare:workers";
import { catalog,replay,validate,type Product,type Event,type Action } from "@/lib/shelf";
export const dynamic="force-dynamic";
const json=(data:unknown,status=200)=>Response.json(data,{status,headers:{"Cache-Control":"no-store"}});
async function load(session:string){
 const db=env.DB!;
 await db.batch(catalog.map(p=>db.prepare("INSERT OR IGNORE INTO products (id,name,category,barcode,price,grams,initial_quantity,capacity,shelf) VALUES (?,?,?,?,?,?,?,?,?)").bind(p.id,p.name,p.category,p.barcode,p.price,p.grams,p.initialQuantity,p.capacity,p.shelf)));
 const [p,e]=await db.batch([db.prepare("SELECT id,name,category,barcode,price,grams,initial_quantity AS initialQuantity,capacity,shelf FROM products ORDER BY shelf"),db.prepare("SELECT seq,action,product_id AS productId,timestamp FROM events WHERE session=? ORDER BY seq").bind(session)]);
 const products=p.results as Product[]; const events=e.results as Event[];
 return {products,state:replay(products,events)};
}
// This standalone demo uses one local session. Add authentication before multi-user deployment.
const DEMO_SESSION = "local-demo";
export async function GET(){try{return json(await load(DEMO_SESSION))}catch(e){console.error(e);return json({error:"Database unavailable. Please retry."},503)}}
export async function POST(req:Request){
 try{
 const body=await req.json() as {action:Action,productId?:string,barcode?:string,version:number};
 const sid=DEMO_SESSION, {products,state}=await load(sid);
 if(body.version!==state.version)return json({error:"Another update was saved. Please try again.",products,state},409);
 const p=products.find(p=>body.barcode?p.barcode===body.barcode:p.id===body.productId);
 const error=validate(body.action,p,state); if(error)return json({error,products,state},400);
 try{await env.DB!.prepare("INSERT INTO events(session,seq,action,product_id,timestamp) VALUES (?,?,?,?,?)").bind(sid,state.version+1,body.action,p?.id||null,Date.now()).run();}
 catch(e){console.error(e);return json({error:"Unable to save event. Refresh and retry."},409)}
 return json(await load(sid));
 }catch(e){console.error(e);return json({error:"Unable to process request."},500)}
}
