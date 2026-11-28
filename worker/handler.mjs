const json = (data, status = 200) => new Response(JSON.stringify(data), {
  status,
  headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-store" },
});
const now = () => new Date().toISOString();
const uid = (prefix = "op") => `${prefix}_${crypto.randomUUID().replaceAll("-", "").slice(0, 16)}`;
const money = (value) => Math.round((Number(value) + Number.EPSILON) * 100) / 100;
const methodSet = new Set(["cash", "pix", "card"]);
const roleRank = { operator: 0, manager: 1, admin: 2 };

const productsSeed = [
  ["p-pastilha", "FRE-1042", "7898302241042", "Pastilha de freio cerâmica", "Freios", "Dianteira · cerâmica", "Onix 2013–2019 · Prisma 2013–2019", 189.9, 112, 14, 5, "https://images.unsplash.com/photo-1486262715619-67b85e0b08d3?auto=format&fit=crop&w=900&q=82"],
  ["p-disco", "FRE-2091", "7898302242091", "Disco de freio ventilado", "Freios", "Par · ventilado", "HB20 2012–2019 · i30 2009–2012", 328, 214, 7, 3, "https://images.unsplash.com/photo-1619642751034-765dfdf7c58e?auto=format&fit=crop&w=900&q=82"],
  ["p-fluido", "FRE-3301", "7898302243301", "Fluido de freio DOT 4", "Freios", "500 ml · DOT 4", "Universal · linha leve", 32.5, 16.8, 22, 6, "https://images.unsplash.com/photo-1600661653561-629509216228?auto=format&fit=crop&w=900&q=82"],
  ["p-oleo", "LUB-0510", "7898302250510", "Óleo sintético 5W-30", "Lubrificantes", "1 L · API SP", "Onix · Tracker · Cruze", 49.9, 31.5, 28, 10, "https://images.unsplash.com/photo-1635784063387-7e5a4a3a2a29?auto=format&fit=crop&w=900&q=82"],
  ["p-filtro-oleo", "FLT-1120", "7898302261120", "Filtro de óleo premium", "Filtros", "Rosca M18 · elemento", "Etios 1.3/1.5 · Yaris 1.3/1.5", 38.9, 21, 18, 5, "https://images.unsplash.com/photo-1635784063393-92dd4075d7f3?auto=format&fit=crop&w=900&q=82"],
  ["p-filtro-ar", "FLT-2215", "7898302262215", "Filtro de ar do motor", "Filtros", "Painel · alta eficiência", "Argo 1.0/1.3 · Cronos 1.3", 54.9, 29.4, 9, 4, "https://images.unsplash.com/photo-1581092160562-40aa08e78837?auto=format&fit=crop&w=900&q=82"],
  ["p-filtro-cabine", "FLT-3370", "7898302263370", "Filtro de cabine com carvão", "Filtros", "Carvão ativado · cabine", "Kicks 2017–2024 · Versa 2020+", 72, 39, 3, 4, "https://images.unsplash.com/photo-1581091226825-a6a2a5ee?auto=format&fit=crop&w=900&q=82"],
  ["p-amortecedor", "SUS-4402", "7898302274402", "Amortecedor dianteiro", "Suspensão", "Unidade · gás", "Corolla 2009–2014 · Fielder", 469.9, 319, 4, 2, "https://images.unsplash.com/photo-1487754180451-c456f719a1fc?auto=format&fit=crop&w=900&q=82"],
  ["p-bieleta", "SUS-5518", "7898302275518", "Bieleta estabilizadora", "Suspensão", "Unidade · aço", "Civic 2012–2016 · Fit 2015–2020", 83.5, 47, 12, 4, "https://images.unsplash.com/photo-1599256621730-535171e28e50?auto=format&fit=crop&w=900&q=82"],
  ["p-rolamento", "SUS-6633", "7898302276633", "Rolamento de roda dianteiro", "Suspensão", "Unidade · dupla carreira", "Palio 2008–2017 · Siena 2008–2016", 149, 91, 2, 3, "https://images.unsplash.com/photo-1581092334651-ddf26d9a09d0?auto=format&fit=crop&w=900&q=82"],
  ["p-bateria", "ELE-7701", "7898302287701", "Bateria automotiva 60 Ah", "Elétrica", "60 Ah · polo direito", "Hatch e sedã · conferir CCA", 589, 420, 8, 3, "https://images.unsplash.com/photo-1621905252507-b35492cc74b4?auto=format&fit=crop&w=900&q=82"],
  ["p-lampada", "ELE-8804", "7898302288804", "Lâmpada H7 super branca", "Elétrica", "H7 · 12 V · par", "Farol baixo · linha leve", 89.9, 53.5, 17, 6, "https://images.unsplash.com/photo-1504222490345-c075b6008014?auto=format&fit=crop&w=900&q=82"],
  ["p-vela", "ELE-9916", "7898302289916", "Jogo de velas iridium", "Elétrica", "4 unidades · iridium", "Fit 1.5 · City 1.5 · HR-V 1.8", 239, 152, 6, 2, "https://images.unsplash.com/photo-1558618666-fcd25c85cd64?auto=format&fit=crop&w=900&q=82"],
  ["p-aditivo", "ARR-1048", "7898302291048", "Aditivo para radiador orgânico", "Arrefecimento", "1 L · concentrado", "Universal · base orgânica", 41.9, 22.7, 13, 4, "https://images.unsplash.com/photo-1580901368919-7738efb0f87e?auto=format&fit=crop&w=900&q=82"],
  ["p-termostato", "ARR-2152", "7898302292152", "Válvula termostática", "Arrefecimento", "92 °C · com vedação", "Gol 1.0/1.6 · Fox · Voyage", 118, 69.5, 5, 2, "https://images.unsplash.com/photo-1581092795360-fd1ca04f0952?auto=format&fit=crop&w=900&q=82"],
  ["p-chave", "FER-3265", "7898302303265", "Jogo de soquetes estriados", "Ferramentas", "12 peças · encaixe 1/2″", "Uso profissional · aço cromo", 219.9, 136, 10, 3, "https://images.unsplash.com/photo-1530124566582-a618bc2615dc?auto=format&fit=crop&w=900&q=82"],
  ["p-multimetro", "FER-4377", "7898302304377", "Multímetro automotivo digital", "Ferramentas", "Tensão · continuidade · diodo", "Oficina elétrica · 12 V", 179, 105, 1, 2, "https://images.unsplash.com/photo-1581092160607-ee22621dd758?auto=format&fit=crop&w=900&q=82"],
  ["p-palheta", "ACE-5488", "7898302305488", "Par de palhetas flat blade", "Acessórios", "22″ + 16″ · encaixe universal", "Onix · HB20 · Argo", 74.9, 38, 16, 5, "https://images.unsplash.com/photo-1492144534655-ae79c964c9d7?auto=format&fit=crop&w=900&q=82"],
];

async function seed(db) {
  const marker = await db.prepare("SELECT value FROM app_meta WHERE key='seed_v1'").first();
  if (marker) return;
  const stamp = now();
  const statements = [
    db.prepare("INSERT OR IGNORE INTO users(id,name,email,role,created_at) VALUES(?,?,?,?,?)").bind("u-admin", "Camila Nunes", "camila@coxia.demo", "admin", stamp),
    db.prepare("INSERT OR IGNORE INTO users(id,name,email,role,created_at) VALUES(?,?,?,?,?)").bind("u-manager", "Rafael Costa", "rafael@coxia.demo", "manager", stamp),
    db.prepare("INSERT OR IGNORE INTO users(id,name,email,role,created_at) VALUES(?,?,?,?,?)").bind("u-operator", "Joana Lima", "joana@coxia.demo", "operator", stamp),
    ...[["discount_operator", "5"], ["discount_manager", "15"], ["discount_admin", "30"]].map(([k,v])=>db.prepare("INSERT OR IGNORE INTO settings(key,value,updated_at) VALUES(?,?,?)").bind(k,v,stamp)),
    ...productsSeed.map(p=>db.prepare("INSERT OR IGNORE INTO products(id,sku,barcode,name,category,variant,compatibility,price,cost,stock,min_stock,image,active,created_at) VALUES(?,?,?,?,?,?,?,?,?,?,?,?,1,?)").bind(...p,stamp)),
  ];
  const days = [1, 2, 3, 5];
  for (const day of days) {
    const open = new Date(Date.now() - day * 86400000); open.setHours(9, 0, 0, 0);
    const close = new Date(open.getTime() + 8 * 3600000);
    const id = `seed-cash-${day}`;
    statements.push(db.prepare("INSERT OR IGNORE INTO cash_sessions(id,operator_id,status,opening_amount,opened_at,closed_at,counted_json,expected_json,expected_amount,counted_amount,difference,note) VALUES(?,?,'closed',?,?,?,?,?,?,?,?,?)").bind(id,"u-manager",150,open.toISOString(),close.toISOString(),JSON.stringify({cash:214.5,pix:430,card:298}),JSON.stringify({cash:214.5,pix:430,card:298}),942.5,942.5,0,"Conferência demonstrativa sem divergência."));
  }
  const openNow = new Date(Date.now() - 5 * 3600000).toISOString();
  statements.push(db.prepare("INSERT OR IGNORE INTO cash_sessions(id,operator_id,status,opening_amount,opened_at) VALUES(?,?,'open',?,?)").bind("seed-cash-open","u-admin",220,openNow));
  const saleSeed = [
    {day:0, offset:40, id:"seed-sale-a", code:"CX-003184", user:"u-admin", cash:"seed-cash-open", items:[["p-oleo",2],["p-filtro-oleo",1]], methods:[["pix",139.7],["cash",0]]},
    {day:0, offset:105, id:"seed-sale-b", code:"CX-003172", user:"u-admin", cash:"seed-cash-open", items:[["p-pastilha",1],["p-fluido",1]], methods:[["card",222.4]]},
    {day:0, offset:225, id:"seed-sale-c", code:"CX-003141", user:"u-admin", cash:"seed-cash-open", items:[["p-lampada",1],["p-palheta",1]], methods:[["pix",89.9],["cash",74.9]]},
    {day:1, offset:180, id:"seed-sale-d", code:"CX-003023", user:"u-manager", cash:"seed-cash-1", items:[["p-bateria",1],["p-oleo",1]], methods:[["card",638.9]]},
    {day:2, offset:120, id:"seed-sale-e", code:"CX-002887", user:"u-manager", cash:"seed-cash-2", items:[["p-disco",1],["p-bieleta",2]], methods:[["pix",328],["cash",167]]},
    {day:3, offset:240, id:"seed-sale-f", code:"CX-002714", user:"u-manager", cash:"seed-cash-3", items:[["p-vela",1],["p-filtro-ar",1]], methods:[["cash",293.9]]},
    {day:5, offset:60, id:"seed-sale-g", code:"CX-002408", user:"u-manager", cash:"seed-cash-5", items:[["p-amortecedor",1],["p-aditivo",1]], methods:[["pix",511.8]]},
  ];
  for (const [idx,s] of saleSeed.entries()) {
    const date = new Date(Date.now() - s.day * 86400000 - s.offset * 60000).toISOString();
    let subtotal = 0;
    const itemRows=[];
    for (const [j,[productId,qty]] of s.items.entries()) {
      const p=productsSeed.find(x=>x[0]===productId); const line=money(p[7]*qty); subtotal+=line;
      itemRows.push({productId,qty,p,line,j});
    }
    subtotal=money(subtotal); const total=money(s.methods.reduce((a,x)=>a+x[1],0));
    statements.push(db.prepare("INSERT OR IGNORE INTO sales(id,code,operator_id,cash_session_id,subtotal,discount,total,status,created_at) VALUES(?,?,?,?,?,?,?,'completed',?)").bind(s.id,s.code,s.user,s.cash,subtotal,money(subtotal-total),total,date));
    for(const x of itemRows){
      statements.push(db.prepare("INSERT OR IGNORE INTO sale_items(id,sale_id,product_id,name,sku,quantity,unit_price,unit_cost,discount,returned_quantity,line_total) VALUES(?,?,?,?,?,?,?,?,?,0,?)").bind(`${s.id}-i${x.j}`,s.id,x.productId,x.p[3],x.p[1],x.qty,x.p[7],x.p[8],0,x.line));
      statements.push(db.prepare("INSERT OR IGNORE INTO stock_movements(id,product_id,actor_id,type,quantity,reason,reference_id,created_at) VALUES(?,?,?,'sale',?,?,?,?)").bind(`${s.id}-m${x.j}`,x.productId,s.user,-x.qty,"Venda demonstrativa "+s.code,s.id,date));
    }
    for(const [j,[method,amount]] of s.methods.entries()) if(amount>0) statements.push(db.prepare("INSERT OR IGNORE INTO payments(id,sale_id,method,amount) VALUES(?,?,?,?)").bind(`${s.id}-pay${j}`,s.id,method,amount));
  }
  statements.push(db.prepare("INSERT OR IGNORE INTO cash_movements(id,cash_session_id,actor_id,type,amount,reason,created_at) VALUES(?,?,'u-admin','in',?,'Suprimento de troco para o turno',?)").bind("seed-move-in","seed-cash-open",80,new Date(Date.now()-4*3600000).toISOString()));
  statements.push(db.prepare("INSERT OR IGNORE INTO cash_movements(id,cash_session_id,actor_id,type,amount,reason,created_at) VALUES(?,?,'u-admin','out',?,'Compra emergencial de material de embalagem',?)").bind("seed-move-out","seed-cash-open",25,new Date(Date.now()-2*3600000).toISOString()));
  statements.push(db.prepare("INSERT OR IGNORE INTO returns(id,sale_id,actor_id,type,amount,method,items_json,reason,created_at) VALUES(?,?,'u-manager','return',?,'pix',?,?,?)").bind("seed-return-1","seed-sale-e",83.5,JSON.stringify([{product_id:"p-bieleta",quantity:1}]),"Peça incompatível com a versão do veículo",new Date(Date.now()-1*86400000).toISOString()));
  statements.push(db.prepare("UPDATE sale_items SET returned_quantity=1 WHERE id='seed-sale-e-i1'"));
  statements.push(db.prepare("UPDATE sales SET status='partial' WHERE id='seed-sale-e'"));
  statements.push(db.prepare("INSERT OR IGNORE INTO stock_movements(id,product_id,actor_id,type,quantity,reason,reference_id,created_at) VALUES(?,?,'u-manager','return',1,?,?,?)").bind("seed-return-move","p-bieleta","Devolução parcial · CX-002887","seed-return-1",new Date(Date.now()-1*86400000).toISOString()));
  statements.push(db.prepare("UPDATE products SET stock=stock+1 WHERE id='p-bieleta'"));
  statements.push(db.prepare("INSERT OR IGNORE INTO app_meta(key,value) VALUES('seed_v1','done')"));
  await db.batch(statements);
}

async function userFor(db, id) {
  return await db.prepare("SELECT id,name,email,role FROM users WHERE id=?").bind(id || "u-admin").first();
}
async function requireUser(db, id, minRole = "operator") {
  const user = await userFor(db,id);
  if(!user) throw new Error("Perfil de demonstração inválido.");
  if(roleRank[user.role] < roleRank[minRole]) throw new Error("Esta ação exige perfil de gerente ou administrador.");
  return user;
}
async function bodyJson(request) {
  try { return await request.json(); } catch { throw new Error("Dados da operação inválidos."); }
}
async function openSession(db, user) {
  if(user.role!=="admin" && user.role!=="manager") return await db.prepare("SELECT * FROM cash_sessions WHERE operator_id=? AND status='open'").bind(user.id).first();
  return await db.prepare("SELECT * FROM cash_sessions WHERE operator_id=? AND status='open'").bind(user.id).first();
}
async function settingsMap(db) {
  const {results=[]}=await db.prepare("SELECT key,value FROM settings").all();
  return Object.fromEntries(results.map(x=>[x.key,Number(x.value)]));
}
async function receipt(db,id) {
  const sale=await db.prepare("SELECT s.*,u.name AS operator_name FROM sales s JOIN users u ON u.id=s.operator_id WHERE s.id=?").bind(id).first();
  if(!sale) return null;
  const [{results:items=[]},{results:payments=[]}]=await Promise.all([
    db.prepare("SELECT si.*, p.image, (si.quantity-si.returned_quantity) AS returnable FROM sale_items si LEFT JOIN products p ON p.id=si.product_id WHERE si.sale_id=?").bind(id).all(),
    db.prepare("SELECT method,amount FROM payments WHERE sale_id=?").bind(id).all(),
  ]);
  return {...sale,items,payments};
}
async function cashSummary(db, session) {
  if(!session) return {cash:0,pix:0,card:0};
  const [{results:paid=[]},{results:refunds=[]},{results:moves=[]}]=await Promise.all([
    db.prepare("SELECT p.method,SUM(p.amount) AS amount FROM payments p JOIN sales s ON s.id=p.sale_id WHERE s.cash_session_id=? AND s.status IN ('completed','partial','returned') GROUP BY p.method").bind(session.id).all(),
    db.prepare("SELECT r.method,SUM(r.amount) AS amount FROM returns r JOIN sales s ON s.id=r.sale_id WHERE s.cash_session_id=? GROUP BY r.method").bind(session.id).all(),
    db.prepare("SELECT type,SUM(amount) AS amount FROM cash_movements WHERE cash_session_id=? GROUP BY type").bind(session.id).all(),
  ]);
  const result={cash:Number(session.opening_amount||0),pix:0,card:0};
  for(const x of paid) result[x.method]=(result[x.method]||0)+Number(x.amount||0);
  for(const x of refunds) result[x.method]=(result[x.method]||0)-Number(x.amount||0);
  for(const x of moves){const amount=Number(x.amount||0)*(x.type==='out'?-1:1);result.cash+=amount;}
  return Object.fromEntries(Object.entries(result).map(([k,v])=>[k,money(v)]));
}
function dateKey(d){return new Date(d).toISOString().slice(0,10)}
function dateLabel(d){return new Intl.DateTimeFormat("pt-BR",{weekday:"short"}).format(d).replace(".","")}
async function bootstrap(db, request) {
  const url=new URL(request.url); const user=await userFor(db,url.searchParams.get("user_id"));
  const [{results:products=[]},{results:sales=[]},{results:users=[]},{results:movements=[]},{results:openRows=[]},{results:closed=[]},{results:allItems=[]},{results:payments=[]},{results:returns=[]}]=await Promise.all([
    db.prepare("SELECT * FROM products WHERE active=1 ORDER BY category,name").all(),
    db.prepare("SELECT s.*,u.name AS operator_name,(SELECT COUNT(*) FROM sale_items si WHERE si.sale_id=s.id) AS item_count FROM sales s JOIN users u ON u.id=s.operator_id ORDER BY s.created_at DESC LIMIT 50").all(),
    db.prepare("SELECT id,name,email,role FROM users ORDER BY CASE role WHEN 'admin' THEN 0 WHEN 'manager' THEN 1 ELSE 2 END,name").all(),
    db.prepare("SELECT sm.*,p.name AS product_name,p.image,u.name AS actor_name FROM stock_movements sm JOIN products p ON p.id=sm.product_id JOIN users u ON u.id=sm.actor_id ORDER BY sm.created_at DESC LIMIT 60").all(),
    db.prepare("SELECT cs.*,u.name AS operator_name FROM cash_sessions cs JOIN users u ON u.id=cs.operator_id WHERE cs.status='open' ORDER BY cs.opened_at DESC").all(),
    db.prepare("SELECT cs.*,u.name AS operator_name FROM cash_sessions cs JOIN users u ON u.id=cs.operator_id WHERE cs.status='closed' ORDER BY cs.closed_at DESC LIMIT 8").all(),
    db.prepare("SELECT si.product_id,si.name,si.quantity,si.unit_cost,si.line_total,si.sale_id,s.created_at,s.status FROM sale_items si JOIN sales s ON s.id=si.sale_id WHERE s.status!='cancelled'").all(),
    db.prepare("SELECT p.sale_id,p.method,p.amount,s.created_at,s.status FROM payments p JOIN sales s ON s.id=p.sale_id WHERE s.status!='cancelled'").all(),
    db.prepare("SELECT r.id,r.sale_id,r.type,r.amount,r.method,r.items_json,r.reason,r.created_at,s.code AS sale_code,s.total AS sale_total,u.name AS actor_name FROM returns r JOIN sales s ON s.id=r.sale_id JOIN users u ON u.id=r.actor_id ORDER BY r.created_at DESC").all(),
  ]);
  const open=openRows.find(x=>x.operator_id===user?.id)||openRows[0]||null;
  const rules=await settingsMap(db);
  const activeSales=sales.filter(s=>s.status==='completed'||s.status==='partial');
  const today=dateKey(new Date());
  const salesByDay=new Map();
  for(let i=6;i>=0;i--){const d=new Date();d.setDate(d.getDate()-i);salesByDay.set(dateKey(d),{date:d,total:0,label:i===0?'Hoje':dateLabel(d).replace(/^./,c=>c.toUpperCase())});}
  const returnBySale={}; for(const r of returns)returnBySale[r.sale_id]=(returnBySale[r.sale_id]||0)+Number(r.amount||0);
  for(const s of sales){if(s.status==='cancelled')continue;const key=dateKey(s.created_at),row=salesByDay.get(key);if(row)row.total+=Math.max(0,Number(s.total)-Number(returnBySale[s.id]||0));}
  const series=[...salesByDay.values()].map(x=>({...x,total:money(x.total)}));
  const todayRows=activeSales.filter(s=>dateKey(s.created_at)===today);
  const weekRows=activeSales.filter(s=>Date.now()-new Date(s.created_at).getTime()<=7*86400000);
  const weekRevenue=money(weekRows.reduce((a,s)=>a+Math.max(0,Number(s.total)-Number(returnBySale[s.id]||0)),0));
  const selectedRange=url.searchParams.get("range")||"7 dias";const days=selectedRange==="90 dias"?90:selectedRange==="30 dias"?30:7;const rangeRows=activeSales.filter(s=>Date.now()-new Date(s.created_at).getTime()<=days*86400000);
  const rangeRevenue=money(rangeRows.reduce((a,s)=>a+Math.max(0,Number(s.total)-Number(returnBySale[s.id]||0)),0));
  const productAgg=new Map();
  for(const item of allItems){if(Date.now()-new Date(item.created_at).getTime()>days*86400000)continue;const key=item.product_id;const entry=productAgg.get(key)||{name:item.name,units:0,revenue:0};entry.units+=Number(item.quantity);entry.revenue+=Number(item.line_total);productAgg.set(key,entry)}
  const top_products=[...productAgg.entries()].map(([id,x])=>({...x,id,image:products.find(p=>p.id===id)?.image||""})).sort((a,b)=>b.units-a.units).slice(0,5).map(x=>({...x,revenue:money(x.revenue)}));
  const paymentTotals={cash:0,pix:0,card:0};for(const p of payments){if(Date.now()-new Date(p.created_at).getTime()>days*86400000)continue;paymentTotals[p.method]=(paymentTotals[p.method]||0)+Number(p.amount)}
  const paymentTotal=Object.values(paymentTotals).reduce((a,x)=>a+x,0);
  const payment_mix=Object.entries(paymentTotals).filter(([,v])=>v>0).map(([method,total])=>({method,total:money(total),percent:paymentTotal?Math.round(total/paymentTotal*100):0}));
  const cash_differences=money(closed.reduce((a,x)=>a+Math.abs(Number(x.difference||0)),0));
  const todaySales=todayRows.length;
  const todayRevenue=money(todayRows.reduce((a,s)=>a+Math.max(0,Number(s.total)-Number(returnBySale[s.id]||0)),0));
  const todayMargin=money(allItems.filter(x=>dateKey(x.created_at)===today).reduce((a,x)=>a+Number(x.line_total)-Number(x.unit_cost)*Number(x.quantity),0));
  const openCash=open?await cashSummary(db,open):{cash:0,pix:0,card:0};
  const [{results:cashMovements=[]}]=open?await Promise.all([db.prepare("SELECT cm.*,u.name AS actor_name FROM cash_movements cm JOIN users u ON u.id=cm.actor_id WHERE cm.cash_session_id=? ORDER BY cm.created_at DESC").bind(open.id).all()]):[{results:[]}];
  const saleMethods=new Map();for(const p of payments){const list=saleMethods.get(p.sale_id)||[];if(!list.includes(p.method))list.push(p.method);saleMethods.set(p.sale_id,list)}
  const saleRows=sales.map(s=>({...s,methods:saleMethods.get(s.id)||[],return_total:money(returns.filter(r=>r.sale_id===s.id).reduce((n,r)=>n+Number(r.amount||0),0))}));
  return {user,users,products,sales:saleRows,return_events:returns,movements,open_cash:open,cash_summary:openCash,cash_movements:cashMovements,closed_cash:closed,rules:{operator:rules.discount_operator||5,manager:rules.discount_manager||15,admin:rules.discount_admin||30},low_stock_count:products.filter(p=>p.stock<=p.min_stock).length,metrics:{today_revenue:todayRevenue,today_sales:todaySales,today_margin:todayMargin,week_sales:weekRows.length,avg_ticket:weekRows.length?money(weekRevenue/weekRows.length):0,series,range_revenue:rangeRevenue,range_units:allItems.filter(x=>Date.now()-new Date(x.created_at).getTime()<=days*86400000).reduce((a,x)=>a+Number(x.quantity),0),range_ticket:rangeRows.length?money(rangeRevenue/rangeRows.length):0,cash_differences,payment_mix,top_products}};
}

async function handle(request, env) {
  const db=env.DB;
  if(!db) return json({error:"Banco de dados não está conectado. Confira a vinculação D1 do Site."},503);
  await seed(db);
  const url=new URL(request.url);const path=url.pathname;
  try {
    if(request.method==="GET"&&path==="/api/bootstrap")return json(await bootstrap(db,request));
    if(request.method==="GET"&&path==="/api/receipt"){const data=await receipt(db,url.searchParams.get("id"));return data?json(data):json({error:"Comprovante não encontrado."},404)}
    if(request.method==="POST"&&path==="/api/cash/open"){
      const b=await bodyJson(request);const user=await requireUser(db,b.user_id);const amount=money(b.opening_amount);
      if(amount<0)throw new Error("O valor de abertura não pode ser negativo.");
      const active=await openSession(db,user);if(active)throw new Error("Este perfil já possui um caixa aberto.");
      const id=uid("cash");await db.prepare("INSERT INTO cash_sessions(id,operator_id,status,opening_amount,opened_at) VALUES(?,?,'open',?,?)").bind(id,user.id,amount,now()).run();return json({session_id:id});
    }
    if(request.method==="POST"&&path==="/api/cash/movement"){
      const b=await bodyJson(request);const user=await requireUser(db,b.user_id);const session=await openSession(db,user);if(!session)throw new Error("Abra um caixa antes de registrar movimentações.");
      const amount=money(b.amount),reason=String(b.reason||"").trim();if(!["in","out"].includes(b.type)||amount<=0||!reason)throw new Error("Informe tipo, valor válido e justificativa.");
      await db.prepare("INSERT INTO cash_movements(id,cash_session_id,actor_id,type,amount,reason,created_at) VALUES(?,?,?,?,?,?,?)").bind(uid("cm"),session.id,user.id,b.type,amount,reason,now()).run();return json({ok:true});
    }
    if(request.method==="POST"&&path==="/api/cash/close"){
      const b=await bodyJson(request);const user=await requireUser(db,b.user_id);const session=await openSession(db,user);if(!session)throw new Error("Não existe caixa aberto para este perfil.");
      const expected=await cashSummary(db,session),counted={};for(const method of methodSet){const v=money(b.counted?.[method]);if(!Number.isFinite(v)||v<0)throw new Error("Informe valores contados válidos.");counted[method]=v}
      const expectedAmount=money(expected.cash+expected.pix+expected.card),countedAmount=money(counted.cash+counted.pix+counted.card),difference=money(countedAmount-expectedAmount),note=String(b.note||"").trim();
      const breakdown=Object.fromEntries([...methodSet].map(k=>[k,money(counted[k]-expected[k])]));
      await db.prepare("UPDATE cash_sessions SET status='closed',closed_at=?,counted_json=?,expected_json=?,expected_amount=?,counted_amount=?,difference=?,note=? WHERE id=? AND status='open'").bind(now(),JSON.stringify({...counted,difference_by_method:breakdown}),JSON.stringify(expected),expectedAmount,countedAmount,difference,note,session.id).run();
      return json({expected,counted,difference,breakdown});
    }
    if(request.method==="POST"&&path==="/api/sales"){
      const b=await bodyJson(request);const user=await requireUser(db,b.user_id);const session=await openSession(db,user);if(!session)throw new Error("Abra seu caixa antes de concluir uma venda.");
      if(!Array.isArray(b.items)||!b.items.length)throw new Error("Adicione ao menos um item à venda.");
      const rules=await settingsMap(db),limit=Number(rules[`discount_${user.role}`]||0),discountPct=Number(b.discount_pct||0);if(!Number.isFinite(discountPct)||discountPct<0||discountPct>limit)throw new Error(`O limite de desconto para ${user.role==='operator'?'Operador':user.role==='manager'?'Gerente':'Administrador'} é ${limit}%.`);
      const items=[];let subtotal=0;
      for(const line of b.items){const qty=Number(line.qty),product=await db.prepare("SELECT * FROM products WHERE id=? AND active=1").bind(line.id).first();if(!product)throw new Error("Produto não encontrado no catálogo.");if(!Number.isInteger(qty)||qty<1)throw new Error("Quantidade de item inválida.");if(Number(product.stock)<qty)throw new Error(`Estoque insuficiente para ${product.name}. Saldo atual: ${product.stock}.`);subtotal+=Number(product.price)*qty;items.push({product,qty})}
      subtotal=money(subtotal);const discount=money(subtotal*discountPct/100),total=money(subtotal-discount);
      if(!Array.isArray(b.payments)||!b.payments.length)throw new Error("Selecione ao menos uma forma de pagamento.");
      const payments=b.payments.map(x=>({method:String(x.method),amount:money(x.amount)}));if(payments.some(x=>!methodSet.has(x.method)||x.amount<=0))throw new Error("Revise as formas e valores de pagamento.");
      if(Math.abs(money(payments.reduce((a,x)=>a+x.amount,0))-total)>.009)throw new Error("A soma dos pagamentos precisa ser igual ao total da venda.");
      const id=uid("sale"),code=`CX-${Date.now().toString().slice(-7)}`,created=now();const stmts=[db.prepare("INSERT INTO sales(id,code,operator_id,cash_session_id,subtotal,discount,total,status,created_at) VALUES(?,?,?,?,?,?,?,'completed',?)").bind(id,code,user.id,session.id,subtotal,discount,total,created)];
      for(const [index,x] of items.entries()){
        const lineDiscount=money(x.product.price*x.qty*discountPct/100),lineTotal=money(x.product.price*x.qty-lineDiscount);
        stmts.push(db.prepare("INSERT INTO sale_items(id,sale_id,product_id,name,sku,quantity,unit_price,unit_cost,discount,returned_quantity,line_total) VALUES(?,?,?,?,?,?,?,?,?,0,?)").bind(uid("item"),id,x.product.id,x.product.name,x.product.sku,x.qty,x.product.price,x.product.cost,lineDiscount,lineTotal));
        stmts.push(db.prepare("UPDATE products SET stock=stock-? WHERE id=? AND stock>=?").bind(x.qty,x.product.id,x.qty));
        stmts.push(db.prepare("INSERT INTO stock_movements(id,product_id,actor_id,type,quantity,reason,reference_id,created_at) VALUES(?,?,?,'sale',?,?,?,?)").bind(uid("sm"),x.product.id,user.id,-x.qty,`Venda ${code}`,id,created));
      }
      for(const p of payments)stmts.push(db.prepare("INSERT INTO payments(id,sale_id,method,amount) VALUES(?,?,?,?)").bind(uid("pay"),id,p.method,p.amount));
      await db.batch(stmts);return json({sale_id:id,code,total});
    }
    if(request.method==="POST"&&path==="/api/stock/movement"){
      const b=await bodyJson(request);const user=await requireUser(db,b.user_id,b.type==='adjust'?'manager':'operator');const product=await db.prepare("SELECT * FROM products WHERE id=? AND active=1").bind(b.product_id).first();if(!product)throw new Error("Produto não encontrado.");const reason=String(b.reason||"").trim();if(!reason)throw new Error("A justificativa é obrigatória.");
      let delta;if(b.type==='in'){delta=Number(b.quantity);if(!Number.isInteger(delta)||delta<1)throw new Error("Informe uma quantidade inteira maior que zero.")}else if(b.type==='adjust'){const counted=Number(b.counted);if(!Number.isInteger(counted)||counted<0)throw new Error("Informe um saldo contado válido.");delta=counted-Number(product.stock)}else throw new Error("Tipo de movimentação inválido.");
      const id=uid("sm");await db.batch([db.prepare("UPDATE products SET stock=? WHERE id=?").bind(Number(product.stock)+delta,product.id),db.prepare("INSERT INTO stock_movements(id,product_id,actor_id,type,quantity,reason,created_at) VALUES(?,?,?,?,?,?,?)").bind(id,product.id,user.id,b.type,delta,reason,now())]);return json({ok:true,quantity:delta});
    }
    if(request.method==="POST"&&path==="/api/products"){
      const b=await bodyJson(request);const user=await requireUser(db,b.user_id,"manager");const name=String(b.name||"").trim(),sku=String(b.sku||"").trim(),barcode=String(b.barcode||"").trim(),category=String(b.category||"").trim();const price=money(b.price),cost=money(b.cost),stock=Number(b.stock),min=Number(b.min_stock);
      if(!name||!sku||!barcode||!category||price<=0||cost<0||!Number.isInteger(stock)||stock<0||!Number.isInteger(min)||min<0)throw new Error("Preencha os campos obrigatórios com valores válidos.");
      const id=uid("prod");try{await db.batch([db.prepare("INSERT INTO products(id,sku,barcode,name,category,variant,compatibility,price,cost,stock,min_stock,image,active,created_at) VALUES(?,?,?,?,?,?,?,?,?,?,?,?,1,?)").bind(id,sku,barcode,name,category,String(b.variant||""),String(b.compatibility||""),price,cost,stock,min,String(b.image||"https://images.unsplash.com/photo-1486262715619-67b85e0b08d3?auto=format&fit=crop&w=900&q=82"),now()),...(stock? [db.prepare("INSERT INTO stock_movements(id,product_id,actor_id,type,quantity,reason,created_at) VALUES(?,?,?,'in',?,'Saldo inicial do cadastro',?)").bind(uid("sm"),id,user.id,stock,now())]:[])]);}catch(e){if(String(e).includes("UNIQUE"))throw new Error("SKU ou código de barras já cadastrado.");throw e}return json({id});
    }
    if(request.method==="POST"&&path==="/api/returns"){
      const b=await bodyJson(request);const user=await requireUser(db,b.user_id,"manager");const sale=await db.prepare("SELECT * FROM sales WHERE id=?").bind(b.sale_id).first();if(!sale||sale.status==='cancelled')throw new Error("Venda indisponível para devolução.");if(!Array.isArray(b.items)||!b.items.length)throw new Error("Selecione ao menos um item.");const reason=String(b.reason||"").trim();if(!reason)throw new Error("O motivo da devolução é obrigatório.");if(!methodSet.has(b.method))throw new Error("Forma de reembolso inválida.");
      const selected=[];let amount=0;for(const x of b.items){const q=Number(x.quantity);if(!Number.isInteger(q)||q<1)throw new Error("Quantidade de devolução inválida.");const item=await db.prepare("SELECT * FROM sale_items WHERE sale_id=? AND product_id=?").bind(sale.id,x.product_id).first();if(!item||q>Number(item.quantity)-Number(item.returned_quantity))throw new Error("Quantidade maior que o saldo devolvível da venda.");const line=money(Number(item.unit_price)*q);amount+=line;selected.push({item,q,line})}
      amount=money(amount);if(amount<=0)throw new Error("Valor da devolução inválido.");const id=uid("ret"),created=now(),stmts=[db.prepare("INSERT INTO returns(id,sale_id,actor_id,type,amount,method,items_json,reason,created_at) VALUES(?,?,?,'return',?,?,?,?,?)").bind(id,sale.id,user.id,amount,b.method,JSON.stringify(selected.map(x=>({product_id:x.item.product_id,quantity:x.q}))),reason,created)];
      for(const x of selected){stmts.push(db.prepare("UPDATE sale_items SET returned_quantity=returned_quantity+? WHERE id=? AND returned_quantity+?<=quantity").bind(x.q,x.item.id,x.q));stmts.push(db.prepare("UPDATE products SET stock=stock+? WHERE id=?").bind(x.q,x.item.product_id));stmts.push(db.prepare("INSERT INTO stock_movements(id,product_id,actor_id,type,quantity,reason,reference_id,created_at) VALUES(?,?,?,'return',?,?,?,?)").bind(uid("sm"),x.item.product_id,user.id,x.q,`Devolução ${sale.code}: ${reason}`,id,created))}
      stmts.push(db.prepare("UPDATE sales SET status=CASE WHEN NOT EXISTS(SELECT 1 FROM sale_items WHERE sale_id=? AND returned_quantity<quantity) THEN 'returned' ELSE 'partial' END WHERE id=?").bind(sale.id,sale.id));await db.batch(stmts);return json({ok:true,amount});
    }
    if(request.method==="POST"&&path==="/api/cancel"){
      const b=await bodyJson(request);const user=await requireUser(db,b.user_id,"manager");const sale=await db.prepare("SELECT * FROM sales WHERE id=?").bind(b.sale_id).first();if(!sale||sale.status==='cancelled'||sale.status==='returned')throw new Error("Venda indisponível para cancelamento.");if(Date.now()-new Date(sale.created_at).getTime()>24*3600000)throw new Error("Cancelamento direto permitido somente até 24 horas após a venda.");const reason=String(b.reason||"").trim();if(!reason)throw new Error("O motivo do cancelamento é obrigatório.");const {results:items=[]}=await db.prepare("SELECT * FROM sale_items WHERE sale_id=?").bind(sale.id).all();const pay=await db.prepare("SELECT method,amount FROM payments WHERE sale_id=? ORDER BY amount DESC LIMIT 1").bind(sale.id).first();const already=await db.prepare("SELECT product_id,quantity FROM returns WHERE sale_id=? AND type='return'").bind(sale.id).all();const returned={};for(const r of already.results||[])for(const x of JSON.parse(r.items_json))returned[x.product_id]=(returned[x.product_id]||0)+x.quantity;
      const remaining=items.map(x=>({...x,q:Number(x.quantity)-Number(returned[x.product_id]||0)})).filter(x=>x.q>0);const amount=money(sale.total-(await db.prepare("SELECT COALESCE(SUM(amount),0) AS n FROM returns WHERE sale_id=?").bind(sale.id).first()).n);const id=uid("cancel"),created=now();const stmts=[db.prepare("INSERT INTO returns(id,sale_id,actor_id,type,amount,method,items_json,reason,created_at) VALUES(?,?,?,'cancel',?,?,?,?,?)").bind(id,sale.id,user.id,amount,pay?.method||'pix',JSON.stringify(remaining.map(x=>({product_id:x.product_id,quantity:x.q}))),reason,created),db.prepare("UPDATE sales SET status='cancelled' WHERE id=?").bind(sale.id)];
      for(const x of remaining){stmts.push(db.prepare("UPDATE products SET stock=stock+? WHERE id=?").bind(x.q,x.product_id));stmts.push(db.prepare("UPDATE sale_items SET returned_quantity=quantity WHERE id=?").bind(x.id));stmts.push(db.prepare("INSERT INTO stock_movements(id,product_id,actor_id,type,quantity,reason,reference_id,created_at) VALUES(?,?,?,'return',?,?,?,?)").bind(uid("sm"),x.product_id,user.id,x.q,`Cancelamento ${sale.code}: ${reason}`,id,created))}
      await db.batch(stmts);return json({ok:true,amount});
    }
    if(request.method==="POST"&&path==="/api/rules"){
      const b=await bodyJson(request);const user=await requireUser(db,b.user_id,"admin");for(const role of ["operator","manager","admin"]){const v=Number(b.rules?.[role]);if(!Number.isFinite(v)||v<0||v>30)throw new Error("Cada limite deve ficar entre 0% e 30%.")};const stmts=["operator","manager","admin"].map(role=>db.prepare("INSERT INTO settings(key,value,updated_at) VALUES(?,?,?) ON CONFLICT(key) DO UPDATE SET value=excluded.value,updated_at=excluded.updated_at").bind(`discount_${role}`,String(Number(b.rules[role])),now()));await db.batch(stmts);return json({ok:true});
    }
    return json({error:"Rota não encontrada."},404);
  } catch(error) { return json({error:error?.message||"Falha na operação."},400); }
}

export default {
  async fetch(request, env, ctx) {
    void ctx;
    const url=new URL(request.url);
    if(url.pathname.startsWith("/api/"))return handle(request,env);
    if(url.pathname==="/assets/coxia-symbol.png"){
      const bytes=Uint8Array.from(atob(logoBase64),c=>c.charCodeAt(0));
      return new Response(bytes,{headers:{"content-type":"image/png","cache-control":"public, max-age=31536000, immutable","x-content-type-options":"nosniff"}});
    }
    if(url.pathname==="/assets/coxia-logo.png"){
      const bytes=Uint8Array.from(atob(wordmarkBase64),c=>c.charCodeAt(0));
      return new Response(bytes,{headers:{"content-type":"image/png","cache-control":"public, max-age=31536000, immutable","x-content-type-options":"nosniff"}});
    }
    if(url.pathname==="/assets/parts-catalog-sheet.webp"){
      const bytes=Uint8Array.from(atob(partsBase64),c=>c.charCodeAt(0));
      return new Response(bytes,{headers:{"content-type":"image/webp","cache-control":"public, max-age=31536000, immutable","x-content-type-options":"nosniff"}});
    }
    const productImageMatch=url.pathname.match(/^\/assets\/products\/([a-z0-9-]+)\.webp$/);
    if(productImageMatch&&productImageBase64[productImageMatch[1]]){
      const bytes=Uint8Array.from(atob(productImageBase64[productImageMatch[1]]),c=>c.charCodeAt(0));
      return new Response(bytes,{headers:{"content-type":"image/webp","cache-control":"public, max-age=31536000, immutable","x-content-type-options":"nosniff"}});
    }
    if(request.method!=="GET")return new Response("Method not allowed",{status:405});
    return new Response(page,{headers:{"content-type":"text/html; charset=utf-8","cache-control":"no-store","x-content-type-options":"nosniff","referrer-policy":"strict-origin-when-cross-origin","content-security-policy":"default-src 'self' https://images.unsplash.com https://fonts.googleapis.com https://fonts.gstatic.com data:; img-src 'self' https://images.unsplash.com data:; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; font-src 'self' https://fonts.gstatic.com data:; script-src 'self' 'unsafe-inline'; connect-src 'self'; frame-ancestors 'none'"}});
  },
};
