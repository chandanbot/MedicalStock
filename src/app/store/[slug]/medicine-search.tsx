"use client";
import {useMemo,useState} from "react";
type Medicine={id:string;name:string;brand:string|null;generic:string|null;manufacturer:string|null;strength:string|null;form:string|null;category:string|null;status:string;lastUpdated:string};
const labels:Record<string,string>={in_stock:"In stock",low_stock:"Low stock",out_of_stock:"Out of stock",expired:"Expired"};
export default function MedicineSearch({medicines}:{medicines:Medicine[]}){
 const [query,setQuery]=useState("");const [category,setCategory]=useState("all");const [availability,setAvailability]=useState("all");
 const categories=useMemo(()=>Array.from(new Set(medicines.map(m=>m.category).filter((v):v is string=>Boolean(v)))),[medicines]);
 const filtered=useMemo(()=>{const q=query.trim().toLowerCase();return medicines.filter(m=>(category==="all"||m.category===category)&&(availability==="all"||(availability==="in_stock"&&(m.status==="in_stock"||m.status==="low_stock"))||(availability===m.status))&&(!q||[m.name,m.brand,m.generic,m.manufacturer,m.strength,m.form].some(v=>v?.toLowerCase().includes(q))));},[medicines,query,category,availability]);
 return <div><div className="search" style={{marginBottom:20}}>
 <input value={query} onChange={e=>setQuery(e.target.value)} placeholder="Search medicine, brand or generic name…" aria-label="Search medicines"/>
 <select value={category} onChange={e=>setCategory(e.target.value)} aria-label="Filter by category" style={{border:"1px solid #e5eee9",borderRadius:10,padding:10,background:"white"}}><option value="all">All categories</option>{categories.map(c=><option key={c} value={c}>{c}</option>)}</select>
 <select value={availability} onChange={e=>setAvailability(e.target.value)} aria-label="Filter availability" style={{border:"1px solid #e5eee9",borderRadius:10,padding:10,background:"white"}}><option value="all">All availability</option><option value="in_stock">In stock only</option><option value="low_stock">Low stock</option><option value="out_of_stock">Out of stock</option><option value="expired">Expired</option></select>
 </div>
 {filtered.length===0?<div className="card"><p>No matching medicines found. Try another search or contact the pharmacy.</p></div>:<div className="cards">{filtered.map(m=><article className="card" key={m.id}><span className="status">{labels[m.status]??"Please confirm"}</span><h3>{m.name}</h3><p>{[m.brand,m.generic,m.manufacturer,m.strength,m.form].filter(Boolean).join(" · ")||"Details not provided"}</p><small style={{display:"block",marginTop:10,color:"#75847b"}}>Updated: {new Date(m.lastUpdated).toLocaleDateString("en-IN")}</small></article>)}</div>}
 <p style={{fontSize:12,color:"#66756e",marginTop:14}}>{filtered.length} of {medicines.length} listed medicines</p></div>;
}