import { useCallback, useEffect, useMemo, useState, type FormEvent } from 'react';
import {
  Activity, AlertTriangle, ArrowDownRight, ArrowLeft, ArrowUpRight, BarChart3,
  Boxes, Check, ChevronDown, ChevronRight, CircleDollarSign, ClipboardList,
  Eye, EyeOff, ImagePlus, LayoutDashboard, LogOut, Mail, MessageSquare,
  Package, Plus, RefreshCw, Search, ShoppingBag, Sparkles, Tag, Truck,
  Users, X
} from 'lucide-react';
import { supabase, mapProduct } from '../lib/supabase';
import { LoginPage } from './LoginPage';
import { formatKES } from '../utils/format';
import type { Product } from '../types';

type OrderItemRow = { id:string; product_name:string; product_sku:string|null; unit_price:number; quantity:number; line_total:number };
type OrderRow = {
  id:string; order_number:string; customer_name:string; phone_number:string; email:string|null;
  delivery_location:string; delivery_address:string; instructions:string|null; subtotal:number;
  delivery_fee:number; total_amount:number; payment_method:string; payment_status:string;
  status:string; created_at:string; order_items:OrderItemRow[];
};
type ContactRow = {id:string;name:string;email:string;phone:string|null;subject:string|null;message:string;created_at:string};
type SubscriberRow = {id:string;email:string;created_at:string};
type Tab = 'overview'|'orders'|'products'|'messages'|'subscribers';
const ADMIN_EMAIL='dariusdarell123@gmail.com';
const ORDER_STATUSES=['pending','confirmed','processing','shipped','delivered','cancelled'];
const money=(value:number)=>formatKES(Number(value||0));
const dateLabel=(value:string)=>new Intl.DateTimeFormat('en-KE',{dateStyle:'medium',timeStyle:'short'}).format(new Date(value));
const inputClass='mt-1.5 w-full rounded-md border border-[#DAD7CF] bg-white px-3.5 py-3 text-sm outline-none transition focus:border-[#1A4B4B] focus:ring-2 focus:ring-[#1A4B4B]/10';
const labelClass='block text-[11px] font-semibold uppercase tracking-[.08em] text-[#697078]';

function Metric({label,value,detail,icon:Icon,tone='teal'}:{label:string;value:string|number;detail:string;icon:any;tone?:'teal'|'amber'|'blue'|'rose'}) {
 const tones={teal:'bg-[#EAF2EF] text-[#1A4B4B]',amber:'bg-[#FBF2E2] text-[#9A641A]',blue:'bg-[#EAF0F8] text-[#365B86]',rose:'bg-[#F8ECEA] text-[#9A4B42]'};
 return <div className="rounded-xl border border-[#E8E5DE] bg-white p-5 shadow-[0_2px_12px_rgba(20,30,25,.025)]">
  <div className="flex items-start justify-between gap-3"><p className="text-xs font-medium text-[#737A7F]">{label}</p><span className={`grid h-9 w-9 place-items-center rounded-lg ${tones[tone]}`}><Icon size={17}/></span></div>
  <p className="mt-4 text-[27px] font-bold tracking-tight text-[#202522]">{value}</p><p className="mt-1 text-[11px] text-[#858B8D]">{detail}</p>
 </div>;
}

function StatusPill({status}:{status:string}) {
 const styles:Record<string,string>={pending:'bg-amber-50 text-amber-800',confirmed:'bg-blue-50 text-blue-800',processing:'bg-violet-50 text-violet-800',shipped:'bg-cyan-50 text-cyan-800',delivered:'bg-emerald-50 text-emerald-800',cancelled:'bg-rose-50 text-rose-800'};
 return <span className={`inline-flex rounded-full px-2.5 py-1 text-[10px] font-bold capitalize ${styles[status]||'bg-stone-100 text-stone-700'}`}>{status}</span>;
}

export function AdminPage({onCatalogChanged,onBack}:{onCatalogChanged:()=>void;onBack:()=>void}) {
 const [userId,setUserId]=useState<string|null>(null);
 const [checking,setChecking]=useState(true);
 const [busy,setBusy]=useState(false);
 const [tab,setTab]=useState<Tab>('overview');
 const [orders,setOrders]=useState<OrderRow[]>([]);
 const [products,setProducts]=useState<Product[]>([]);
 const [categories,setCategories]=useState<{id:string;name:string}[]>([]);
 const [contacts,setContacts]=useState<ContactRow[]>([]);
 const [subscribers,setSubscribers]=useState<SubscriberRow[]>([]);
 const [message,setMessage]=useState('');
 const [search,setSearch]=useState('');
 const [orderFilter,setOrderFilter]=useState('all');
 const [editingId,setEditingId]=useState<string|null>(null);
 const [selectedOrder,setSelectedOrder]=useState<string|null>(null);
 const [formOpen,setFormOpen]=useState(false);
 const [formName,setFormName]=useState('');
 const [formCategory,setFormCategory]=useState('');
 const [formPrice,setFormPrice]=useState('');
 const [formComparePrice,setFormComparePrice]=useState('');
 const [formStock,setFormStock]=useState('10');
 const [formCapacity,setFormCapacity]=useState('');
 const [formColor,setFormColor]=useState('');
 const [formMaterial,setFormMaterial]=useState('');
 const [formSku,setFormSku]=useState('');
 const [formImage,setFormImage]=useState('');
 const [formDescription,setFormDescription]=useState('');
 const [formFeatured,setFormFeatured]=useState(false);

 const verify=useCallback(async()=>{
  const {data:{user}}=await supabase.auth.getUser();
  if(!user || (user.email||'').toLowerCase()!==ADMIN_EMAIL){if(user)await supabase.auth.signOut();setUserId(null);setChecking(false);return;}
  const {data,error}=await supabase.from('store_admins').select('user_id').eq('user_id',user.id).eq('is_active',true).maybeSingle();
  if(error||!data){await supabase.auth.signOut();setUserId(null);}else setUserId(user.id);
  setChecking(false);
 },[]);

 const refresh=useCallback(async()=>{
  if(!userId)return;
  setBusy(true);setMessage('');
  const [o,p,c,m,s]=await Promise.all([
   supabase.from('orders').select('*,order_items(*)').order('created_at',{ascending:false}),
   supabase.from('products').select('*,categories(name,slug)').order('created_at',{ascending:false}),
   supabase.from('categories').select('id,name').order('display_order'),
   supabase.from('contact_submissions').select('*').order('created_at',{ascending:false}),
   supabase.from('newsletter_subscribers').select('*').order('created_at',{ascending:false})
  ]);
  const errors=[o.error,p.error,c.error,m.error,s.error].filter(Boolean);
  if(errors.length)setMessage(errors.map(e=>e?.message).join(' · '));
  setOrders((o.data||[]) as OrderRow[]);
  setProducts((p.data||[]).map(mapProduct));
  setCategories(c.data||[]);
  setContacts((m.data||[]) as ContactRow[]);
  setSubscribers((s.data||[]) as SubscriberRow[]);
  setBusy(false);
 },[userId]);

 useEffect(()=>{verify();},[verify]);
 useEffect(()=>{if(userId)refresh();},[userId,refresh]);

 const logout=async()=>{await supabase.auth.signOut();setUserId(null);};
 const updateStatus=async(id:string,status:string)=>{
  const {error}=await supabase.from('orders').update({status}).eq('id',id);
  setMessage(error?.message||'Order status updated.');
  if(!error)refresh();
 };
 const updateStock=async(p:Product,delta:number)=>{
  const next=Math.max(0,p.availableStock+delta);
  const {error}=await supabase.from('products').update({stock_quantity:next}).eq('id',String(p.id));
  setMessage(error?.message||'Inventory updated.');
  if(!error){refresh();onCatalogChanged();}
 };
 const toggleProduct=async(p:Product)=>{
  const {error}=await supabase.from('products').update({is_active:!(p.isActive ?? p.isAvailable)}).eq('id',String(p.id));
  setMessage(error?.message||'Product visibility updated.');
  if(!error){refresh();onCatalogChanged();}
 };
 const resetForm=()=>{
  setEditingId(null);setFormName('');setFormCategory('');setFormPrice('');setFormComparePrice('');
  setFormStock('10');setFormCapacity('');setFormColor('');setFormMaterial('');setFormSku('');
  setFormImage('');setFormDescription('');setFormFeatured(false);
 };
 const startEdit=(p:Product)=>{
  const row=products.find(item=>item.id===p.id);
  if(!row)return;
  setEditingId(p.id);setFormName(p.name);setFormCategory(p.categoryId);setFormPrice(String(p.price));
  setFormStock(String(p.availableStock));setFormCapacity(p.capacity);setFormColor(p.colour);
  setFormDescription(p.description);setFormFeatured(p.isFeatured);
  setFormOpen(true);setTab('products');
  // Additional database fields are loaded from the selected product row below.
  supabase.from('products').select('sku,compare_at_price,material,main_image_url').eq('id',String(p.id)).single().then(({data})=>{
   if(data){setFormSku(data.sku||'');setFormComparePrice(data.compare_at_price?String(data.compare_at_price):'');setFormMaterial(data.material||'');setFormImage(data.main_image_url||'');}
  });
 };
 const saveProduct=async(e:FormEvent)=>{
  e.preventDefault();setBusy(true);setMessage('');
  const slugBase=formName.trim().toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');
  const payload={name:formName.trim(),category_id:formCategory,price:Number(formPrice),compare_at_price:formComparePrice?Number(formComparePrice):null,stock_quantity:Number(formStock),capacity:formCapacity||null,color:formColor||null,material:formMaterial||null,sku:formSku.trim()||null,main_image_url:formImage.trim()||null,description:formDescription.trim(),is_featured:formFeatured,is_active:editingId?(products.find(p=>p.id===editingId)?.isActive??true):true};
  const result=editingId
   ? await supabase.from('products').update(payload).eq('id',editingId)
   : await supabase.from('products').insert({...payload,slug:slugBase+'-'+crypto.randomUUID().slice(0,5)});
  setBusy(false);
  if(result.error){setMessage(result.error.message);return;}
  setMessage(editingId?'Product changes saved.':'New product added to the catalogue.');
  resetForm();setFormOpen(false);refresh();onCatalogChanged();
 };
 const filteredOrders=useMemo(()=>orders.filter(o=>{
  const matchesFilter=orderFilter==='all'||o.status===orderFilter;
  const term=search.trim().toLowerCase();
  const matchesSearch=!term||[o.order_number,o.customer_name,o.phone_number,o.email||''].some(v=>v.toLowerCase().includes(term));
  return matchesFilter&&matchesSearch;
 }),[orders,orderFilter,search]);
 const filteredProducts=useMemo(()=>products.filter(p=>[p.name,p.categoryName,p.slug].some(v=>v.toLowerCase().includes(search.trim().toLowerCase()))),[products,search]);
 const pending=orders.filter(o=>o.status==='pending').length;
 const revenue=orders.filter(o=>o.status!=='cancelled').reduce((sum,o)=>sum+Number(o.total_amount||0),0);
 const lowStock=products.filter(p=>p.availableStock>0&&p.availableStock<=5).length;
 const outOfStock=products.filter(p=>p.availableStock<=0).length;
 const recentOrders=orders.slice(0,6);
 const maxDaily=Math.max(1,...Array.from({length:7},(_,i)=>{
  const day=new Date();day.setHours(0,0,0,0);day.setDate(day.getDate()-(6-i));
  return orders.filter(o=>{const d=new Date(o.created_at);return d.toDateString()===day.toDateString()&&o.status!=='cancelled';}).reduce((s,o)=>s+Number(o.total_amount),0);
 }));
 const chartDays=Array.from({length:7},(_,i)=>{
  const day=new Date();day.setHours(0,0,0,0);day.setDate(day.getDate()-(6-i));
  const amount=orders.filter(o=>{const d=new Date(o.created_at);return d.toDateString()===day.toDateString()&&o.status!=='cancelled';}).reduce((s,o)=>s+Number(o.total_amount),0);
  return {label:new Intl.DateTimeFormat('en',{weekday:'short'}).format(day),amount};
 });
 const navItems:[Tab,string,any][]=[
  ['overview','Overview',LayoutDashboard],['orders','Orders',ClipboardList],['products','Products & stock',Package],
  ['messages','Messages',MessageSquare],['subscribers','Subscribers',Mail]
 ];

 if(checking)return <div className="min-h-[65vh] grid place-items-center text-sm text-[#697078]">Verifying secure admin session…</div>;
 if(!userId)return <LoginPage onAuthenticated={()=>{setChecking(true);verify();}} onBack={onBack}/>;

 return <div className="min-h-screen bg-[#F5F6F3] text-[#202522]">
  <div className="mx-auto max-w-[1500px] px-4 py-5 md:px-7 md:py-8">
   <header className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-[#E7E8E2] bg-white px-5 py-4 shadow-[0_3px_18px_rgba(25,40,30,.03)]">
    <div className="flex items-center gap-3">
     <div className="grid h-11 w-11 place-items-center rounded-xl bg-[#1A4B4B] text-white"><ShoppingBag size={21}/></div>
     <div><p className="text-[10px] font-bold tracking-[.2em] text-[#7C8580]">BOTTLE HUB</p><h1 className="text-lg font-bold tracking-tight">Store dashboard</h1></div>
    </div>
    <div className="flex items-center gap-2">
     <span className="hidden rounded-full bg-[#EDF4F0] px-3 py-2 text-[11px] font-semibold text-[#1A4B4B] md:inline-flex"><span className="mr-2 mt-1 h-1.5 w-1.5 rounded-full bg-emerald-600"/> Administrator</span>
     <button onClick={onBack} className="inline-flex items-center gap-2 rounded-lg border border-[#E1E3DC] px-3 py-2.5 text-xs font-semibold hover:bg-[#F7F8F5]"><ArrowLeft size={14}/> Storefront</button>
     <button onClick={logout} className="inline-flex items-center gap-2 rounded-lg bg-[#1A4B4B] px-3.5 py-2.5 text-xs font-semibold text-white hover:bg-[#123B3B]"><LogOut size={14}/> Sign out</button>
    </div>
   </header>

   <div className="mt-5 grid gap-5 lg:grid-cols-[220px_minmax(0,1fr)]">
    <aside className="h-fit rounded-2xl border border-[#E7E8E2] bg-white p-3 shadow-[0_3px_18px_rgba(25,40,30,.025)]">
     <p className="px-3 pb-3 pt-2 text-[9px] font-bold tracking-[.18em] text-[#9AA09A]">WORKSPACE</p>
     <nav className="flex gap-1 overflow-x-auto lg:flex-col">
      {navItems.map(([key,label,Icon])=><button key={key} onClick={()=>{setTab(key);setSearch('');}} className={`flex shrink-0 items-center gap-3 rounded-lg px-3 py-3 text-left text-xs font-semibold transition lg:w-full ${tab===key?'bg-[#EAF2EF] text-[#1A4B4B]':'text-[#697078] hover:bg-[#F6F7F4]'}`}><Icon size={16}/>{label}{key==='orders'&&pending>0&&<span className="ml-auto rounded-full bg-[#F7E8D0] px-2 py-0.5 text-[10px] text-[#8B5A16]">{pending}</span>}</button>)}
     </nav>
     <div className="mt-5 hidden rounded-xl bg-[#F6F7F4] p-3 lg:block">
      <p className="text-[10px] font-semibold text-[#697078]">Signed in as</p><p className="mt-1 break-all text-[11px] font-semibold text-[#1A4B4B]">{ADMIN_EMAIL}</p>
      <div className="mt-3 flex items-center gap-1.5 text-[10px] text-[#7C8580]"><span className="h-1.5 w-1.5 rounded-full bg-emerald-600"/> Secure session active</div>
     </div>
    </aside>

    <section className="min-w-0">
     <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
      <div><p className="text-[10px] font-bold uppercase tracking-[.18em] text-[#89918B]">Management / {tab}</p><h2 className="mt-1 text-2xl font-bold capitalize tracking-tight">{tab==='overview'?'Good to see you.':tab==='products'?'Products & inventory':tab==='messages'?'Customer messages':tab==='subscribers'?'Newsletter subscribers':'Order management'}</h2><p className="mt-1 text-xs text-[#818984]">{tab==='overview'?'Here is what is happening in your store.':'Manage your store information and customer activity.'}</p></div>
      <button onClick={refresh} disabled={busy} className="inline-flex items-center gap-2 rounded-lg border border-[#DFE2DA] bg-white px-3.5 py-2.5 text-xs font-semibold text-[#4E5B54] hover:bg-[#F8F9F6] disabled:opacity-50"><RefreshCw size={14} className={busy?'animate-spin':''}/> Refresh data</button>
     </div>
     {message&&<div role="status" className="mb-4 flex items-start justify-between gap-3 rounded-lg border border-[#D9E6DD] bg-[#EFF6F0] px-4 py-3 text-xs text-[#285B3D]"><span>{message}</span><button onClick={()=>setMessage('')}><X size={14}/></button></div>}

     {tab==='overview'&&<>
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
       <Metric label="Gross order value" value={money(revenue)} detail="Excludes cancelled orders" icon={CircleDollarSign} tone="teal"/>
       <Metric label="Total orders" value={orders.length} detail={`${pending} awaiting confirmation`} icon={ClipboardList} tone="blue"/>
       <Metric label="Active products" value={products.filter(p=>p.isActive).length} detail={`${products.length} catalogue items total`} icon={Boxes} tone="teal"/>
       <Metric label="Stock alerts" value={lowStock+outOfStock} detail={`${lowStock} running low · ${outOfStock} out of stock`} icon={AlertTriangle} tone={lowStock+outOfStock?'amber':'blue'}/>
      </div>
      <div className="mt-4 grid gap-4 xl:grid-cols-[1.4fr_1fr]">
       <div className="rounded-xl border border-[#E7E8E2] bg-white p-5">
        <div className="flex items-center justify-between"><div><h3 className="text-sm font-bold">Order revenue</h3><p className="mt-1 text-[11px] text-[#8A918C]">Daily totals · last 7 days</p></div><span className="rounded-lg bg-[#EFF5F1] p-2 text-[#1A4B4B]"><BarChart3 size={17}/></span></div>
        <div className="mt-6 flex h-40 items-end gap-3 border-b border-[#ECEEE8] pb-2">
         {chartDays.map((day,i)=><div key={day.label+i} className="flex h-full flex-1 flex-col items-center justify-end gap-2"><div title={money(day.amount)} className="w-full max-w-[38px] rounded-t-md bg-[#78A69A] transition-all" style={{height:`${day.amount?Math.max(5,day.amount/maxDaily*100):3}%`}}/><span className="text-[10px] text-[#8A918C]">{day.label}</span></div>)}
        </div>
        <p className="mt-3 text-[10px] text-[#9AA09A]">Revenue is calculated from orders that have not been cancelled.</p>
       </div>
       <div className="rounded-xl border border-[#E7E8E2] bg-white p-5">
        <div className="flex items-center justify-between"><div><h3 className="text-sm font-bold">Inventory health</h3><p className="mt-1 text-[11px] text-[#8A918C]">Current product availability</p></div><Package size={17} className="text-[#1A4B4B]"/></div>
        <div className="mt-6 space-y-5">
         {[{label:'In stock',count:products.filter(p=>p.availableStock>5).length,color:'bg-[#4D8A72]'},{label:'Low stock (1–5)',count:lowStock,color:'bg-[#D59A3C]'},{label:'Out of stock',count:outOfStock,color:'bg-[#B85E53]'}].map(item=><div key={item.label}><div className="mb-2 flex justify-between text-xs"><span className="text-[#68716B]">{item.label}</span><strong>{item.count}</strong></div><div className="h-2 overflow-hidden rounded-full bg-[#F0F1EC]"><div className={`h-full rounded-full ${item.color}`} style={{width:`${products.length?item.count/products.length*100:0}%`}}/></div></div>)}
        </div>
        <button onClick={()=>setTab('products')} className="mt-6 inline-flex items-center gap-1 text-xs font-bold text-[#1A4B4B]">Manage inventory <ChevronRight size={14}/></button>
       </div>
      </div>
      <div className="mt-4 rounded-xl border border-[#E7E8E2] bg-white">
       <div className="flex items-center justify-between border-b border-[#EEF0EA] px-5 py-4"><div><h3 className="text-sm font-bold">Recent orders</h3><p className="mt-1 text-[11px] text-[#8A918C]">Latest customer purchases</p></div><button onClick={()=>setTab('orders')} className="text-xs font-bold text-[#1A4B4B]">View all <ChevronRight className="inline" size={14}/></button></div>
       {recentOrders.length===0?<p className="p-8 text-center text-xs text-[#8A918C]">No orders have been placed yet.</p>:<div className="divide-y divide-[#F0F1EC]">{recentOrders.map(o=><button key={o.id} onClick={()=>{setTab('orders');setSelectedOrder(o.id);}} className="flex w-full flex-wrap items-center justify-between gap-3 px-5 py-4 text-left hover:bg-[#FAFBF8]"><div><p className="text-xs font-bold">{o.order_number} <span className="ml-2 font-normal text-[#89918B]">{o.customer_name}</span></p><p className="mt-1 text-[10px] text-[#929992]">{dateLabel(o.created_at)} · {o.order_items?.length||0} line items</p></div><div className="flex items-center gap-3"><strong className="text-xs">{money(o.total_amount)}</strong><StatusPill status={o.status}/></div></button>)}</div>}
      </div>
     </>}

     {tab==='orders'&&<>
      <div className="mb-4 flex flex-wrap gap-2">
       <div className="relative min-w-[200px] flex-1"><Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-[#929992]"/><input value={search} onChange={e=>setSearch(e.target.value)} placeholder="Search order, customer, phone or email…" className="w-full rounded-lg border border-[#E1E3DC] bg-white py-2.5 pl-9 pr-3 text-xs outline-none focus:border-[#1A4B4B]"/></div>
       <select value={orderFilter} onChange={e=>setOrderFilter(e.target.value)} className="rounded-lg border border-[#E1E3DC] bg-white px-3 py-2.5 text-xs"><option value="all">All statuses</option>{ORDER_STATUSES.map(s=><option key={s} value={s}>{s[0].toUpperCase()+s.slice(1)}</option>)}</select>
      </div>
      <div className="space-y-3">{filteredOrders.length===0?<div className="rounded-xl border border-[#E7E8E2] bg-white p-10 text-center text-xs text-[#8A918C]">No matching orders found.</div>:filteredOrders.map(o=><article key={o.id} className="overflow-hidden rounded-xl border border-[#E7E8E2] bg-white">
       <div className="flex flex-wrap items-start justify-between gap-3 p-4 md:p-5">
        <div><div className="flex flex-wrap items-center gap-2"><strong className="text-sm">{o.order_number}</strong><StatusPill status={o.status}/></div><p className="mt-1 text-xs font-semibold">{o.customer_name}</p><p className="mt-1 text-[11px] text-[#7F8881]">{o.phone_number}{o.email?' · '+o.email:''}</p><p className="mt-1 text-[10px] text-[#9AA09A]">{dateLabel(o.created_at)}</p></div>
        <div className="text-right"><p className="text-sm font-bold">{money(o.total_amount)}</p><p className="mt-1 text-[10px] text-[#8A918C]">{o.payment_method} · {o.payment_status}</p><select aria-label="Update order status" value={o.status} onChange={e=>updateStatus(o.id,e.target.value)} className="mt-2 rounded-md border border-[#DADFD7] bg-[#FAFBF8] px-2.5 py-2 text-[11px] capitalize">{ORDER_STATUSES.map(s=><option key={s} value={s}>{s}</option>)}</select></div>
       </div>
       <div className="border-t border-[#F0F1EC] bg-[#FBFCF9] px-4 py-3 md:px-5"><div className="flex flex-wrap items-center justify-between gap-2"><p className="text-[11px] text-[#69736C]">{o.order_items?.map(i=>`${i.product_name} × ${i.quantity}`).join(' · ')||'No line items'}</p><button onClick={()=>setSelectedOrder(selectedOrder===o.id?null:o.id)} className="inline-flex items-center gap-1 text-[11px] font-bold text-[#1A4B4B]">{selectedOrder===o.id?'Hide details':'Full details'} <ChevronDown size={13}/></button></div>
       {selectedOrder===o.id&&<div className="mt-4 grid gap-4 border-t border-[#E8EBE4] pt-4 text-xs sm:grid-cols-2"><div><p className="font-bold">Delivery address</p><p className="mt-1 text-[#69736C]">{o.delivery_location} · {o.delivery_address}</p>{o.instructions&&<p className="mt-2 text-[#69736C]">Note: {o.instructions}</p>}</div><div><p className="font-bold">Payment summary</p><p className="mt-1 text-[#69736C]">Subtotal: {money(o.subtotal)}</p><p className="text-[#69736C]">Delivery: {money(o.delivery_fee)}</p><p className="mt-1 font-bold">Total: {money(o.total_amount)}</p></div></div>}
       </div>
      </article>)}</div>
     </>}

     {tab==='products'&&<>
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3"><div className="relative min-w-[200px] flex-1"><Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-[#929992]"/><input value={search} onChange={e=>setSearch(e.target.value)} placeholder="Search products or categories…" className="w-full rounded-lg border border-[#E1E3DC] bg-white py-2.5 pl-9 pr-3 text-xs outline-none focus:border-[#1A4B4B]"/></div><button onClick={()=>{resetForm();setFormOpen(true);}} className="inline-flex items-center gap-2 rounded-lg bg-[#1A4B4B] px-4 py-2.5 text-xs font-bold text-white hover:bg-[#123B3B]"><Plus size={15}/> Add product</button></div>
      {formOpen&&<form onSubmit={saveProduct} className="mb-5 rounded-xl border border-[#DCE5DE] bg-white p-5 shadow-sm">
       <div className="mb-5 flex items-center justify-between"><div><h3 className="text-sm font-bold">{editingId?'Edit product':'Add a new product'}</h3><p className="mt-1 text-[11px] text-[#89918B]">Product information and stock settings</p></div><button type="button" onClick={()=>{setFormOpen(false);resetForm();}} className="rounded-md p-2 hover:bg-[#F4F5F1]"><X size={17}/></button></div>
       <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        <label className={labelClass}>Product name<input required value={formName} onChange={e=>setFormName(e.target.value)} className={inputClass}/></label>
        <label className={labelClass}>Category<select required value={formCategory} onChange={e=>setFormCategory(e.target.value)} className={inputClass}><option value="">Choose category</option>{categories.map(c=><option key={c.id} value={c.id}>{c.name}</option>)}</select></label>
        <label className={labelClass}>SKU<input value={formSku} onChange={e=>setFormSku(e.target.value)} placeholder="e.g. BH-IF-005" className={inputClass}/></label>
        <label className={labelClass}>Selling price (KSh)<input required type="number" min="1" step="1" value={formPrice} onChange={e=>setFormPrice(e.target.value)} className={inputClass}/></label>
        <label className={labelClass}>Previous price (optional)<input type="number" min="1" value={formComparePrice} onChange={e=>setFormComparePrice(e.target.value)} className={inputClass}/></label>
        <label className={labelClass}>Stock quantity<input required type="number" min="0" value={formStock} onChange={e=>setFormStock(e.target.value)} className={inputClass}/></label>
        <label className={labelClass}>Capacity<input value={formCapacity} onChange={e=>setFormCapacity(e.target.value)} placeholder="750ml" className={inputClass}/></label>
        <label className={labelClass}>Colour<input value={formColor} onChange={e=>setFormColor(e.target.value)} className={inputClass}/></label>
        <label className={labelClass}>Material<input value={formMaterial} onChange={e=>setFormMaterial(e.target.value)} placeholder="Stainless steel" className={inputClass}/></label>
        <label className={`${labelClass} sm:col-span-2 xl:col-span-3`}>Product image URL<input type="url" value={formImage} onChange={e=>setFormImage(e.target.value)} placeholder="https://…" className={inputClass}/></label>
        <label className={`${labelClass} sm:col-span-2 xl:col-span-3`}>Description<textarea required rows={3} value={formDescription} onChange={e=>setFormDescription(e.target.value)} className={inputClass}/></label>
       </div>
       <label className="mt-4 inline-flex cursor-pointer items-center gap-2 text-xs font-medium text-[#4D5951]"><input type="checkbox" checked={formFeatured} onChange={e=>setFormFeatured(e.target.checked)} className="accent-[#1A4B4B]"/> Feature this product on the homepage</label>
       <div className="mt-5 flex flex-wrap gap-2"><button disabled={busy} className="rounded-lg bg-[#1A4B4B] px-5 py-3 text-xs font-bold text-white disabled:opacity-50">{busy?'Saving…':editingId?'Save changes':'Create product'}</button><button type="button" onClick={()=>{resetForm();setFormOpen(false);}} className="rounded-lg border border-[#E1E3DC] px-5 py-3 text-xs font-semibold">Cancel</button></div>
      </form>}
      <div className="overflow-hidden rounded-xl border border-[#E7E8E2] bg-white">
       <div className="hidden grid-cols-[minmax(0,1.6fr)_minmax(90px,.7fr)_90px_100px_130px] gap-3 border-b border-[#EEF0EA] bg-[#FAFBF8] px-4 py-3 text-[9px] font-bold uppercase tracking-[.12em] text-[#929992] md:grid"><span>Product</span><span>Category</span><span>Price</span><span>Stock</span><span>Actions</span></div>
       {filteredProducts.length===0?<p className="p-8 text-center text-xs text-[#8A918C]">No products match your search.</p>:filteredProducts.map(p=><div key={p.id} className="grid gap-3 border-b border-[#F0F1EC] p-4 last:border-0 md:grid-cols-[minmax(0,1.6fr)_minmax(90px,.7fr)_90px_100px_130px] md:items-center md:gap-3">
        <div className="flex min-w-0 items-center gap-3"><div className="grid h-12 w-12 shrink-0 place-items-center overflow-hidden rounded-lg bg-[#F2F3EF]">{p.image?<img src={p.image} alt="" className="h-full w-full object-cover"/>:<Package size={19} className="text-[#9BA39B]"/>}</div><div className="min-w-0"><p className="truncate text-xs font-bold">{p.name}</p><p className="mt-1 text-[10px] text-[#8A918C]">{p.capacity||'No size'}{p.colour?' · '+p.colour:''}</p><span className={`mt-1 inline-flex rounded-full px-2 py-0.5 text-[9px] font-bold ${p.isActive?'bg-emerald-50 text-emerald-700':'bg-stone-100 text-stone-600'}`}>{p.isActive?'Visible':'Hidden'}</span></div></div>
        <span className="text-[11px] text-[#68716B] md:block">{p.categoryName||'Uncategorised'}</span>
        <strong className="text-xs">{money(p.price)}</strong>
        <div className="flex items-center gap-2"><span className={`text-xs font-bold ${p.availableStock<=5?'text-amber-700':'text-[#4D5951]'}`}>{p.availableStock} units</span><div className="flex gap-1"><button aria-label="Decrease stock" onClick={()=>updateStock(p,-1)} disabled={p.availableStock<=0} className="rounded border border-[#E1E3DC] px-2 py-1 text-xs disabled:opacity-30">−</button><button aria-label="Increase stock" onClick={()=>updateStock(p,1)} className="rounded border border-[#E1E3DC] px-2 py-1 text-xs">+</button></div></div>
        <div className="flex gap-2"><button onClick={()=>startEdit(p)} className="rounded-md border border-[#DDE2DB] px-3 py-2 text-[10px] font-bold hover:bg-[#F7F8F5]">Edit</button><button onClick={()=>toggleProduct(p)} className="rounded-md border border-[#DDE2DB] px-3 py-2 text-[10px] font-bold hover:bg-[#F7F8F5]">{p.isActive?'Hide':'Show'}</button></div>
       </div>)}
      </div>
     </>}

     {tab==='messages'&&<div className="space-y-3">{contacts.length===0?<div className="rounded-xl border border-[#E7E8E2] bg-white p-10 text-center text-xs text-[#8A918C]">No customer messages yet.</div>:contacts.map(c=><article key={c.id} className="rounded-xl border border-[#E7E8E2] bg-white p-5"><div className="flex flex-wrap items-start justify-between gap-3"><div><p className="text-sm font-bold">{c.subject||'Customer enquiry'}</p><p className="mt-1 text-xs text-[#657068]">{c.name} · {c.email}{c.phone?' · '+c.phone:''}</p></div><span className="text-[10px] text-[#9AA09A]">{dateLabel(c.created_at)}</span></div><p className="mt-4 whitespace-pre-wrap text-xs leading-6 text-[#4F5A52]">{c.message}</p><a href={`mailto:${c.email}?subject=${encodeURIComponent('Re: '+(c.subject||'Your Bottle Hub enquiry'))}`} className="mt-4 inline-flex items-center gap-2 text-xs font-bold text-[#1A4B4B]"><Mail size={13}/> Reply by email</a></article>)}</div>}

     {tab==='subscribers'&&<div className="overflow-hidden rounded-xl border border-[#E7E8E2] bg-white"><div className="flex items-center justify-between border-b border-[#EEF0EA] px-5 py-4"><div><h3 className="text-sm font-bold">Newsletter list</h3><p className="mt-1 text-[11px] text-[#8A918C]">People who opted in to store updates</p></div><span className="rounded-full bg-[#EAF2EF] px-3 py-1.5 text-xs font-bold text-[#1A4B4B]">{subscribers.length} subscribers</span></div>{subscribers.length===0?<p className="p-10 text-center text-xs text-[#8A918C]">No subscribers yet.</p>:subscribers.map(s=><div key={s.id} className="flex flex-wrap items-center justify-between gap-2 border-b border-[#F0F1EC] px-5 py-3 last:border-0"><span className="text-xs font-medium">{s.email}</span><span className="text-[10px] text-[#929992]">{dateLabel(s.created_at)}</span></div>)}</div>}
    </section>
   </div>
   <footer className="mt-7 flex flex-wrap items-center justify-between gap-2 px-1 text-[10px] text-[#9AA09A]"><span>Bottle Hub Admin · Inventory, orders and customer care</span><span className="inline-flex items-center gap-1"><Activity size={11}/> Connected to Supabase</span></footer>
  </div>
 </div>;
}
