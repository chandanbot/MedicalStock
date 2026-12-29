"use client";

import { useMemo, useState } from "react";

type Medicine = {
  id:string; name:string; brand:string|null; generic:string|null; strength:string|null;
  form:string|null; category:string|null; status:string;
};

const labels:Record<string,string>={in_stock:"In stock",low_stock:"Low stock",out_of_stock:"Out of stock",unknown:"Please confirm"};

export default function MedicineSearch({medicines}:{medicines:Medicine[]}){
 const [query,setQuery]=useState("");
 const [category,setCategory]=useState("all");
 const categories=useMemo(()=>Array.from(new Set(medicines.map(m=>m.category).filter((v):v is string=>Boolean(v)))),[medicines]);
 const filtered=useMemo(()=>{
  const q=query.trim().toLowerCase();
  return medicines.filter(m=>(category==="all"||m.category===category)&&(!q||[m.name,m.brand,m.generic,m.strength,m.form].some(v=>v?.toLowerCase().includes(q))));
 },[medicines,query,category]);
 return <div>
  <div className="search" style={{marginBottom:20}}>
   <input value={query} onChange={e=>setQuery(e.target.value)} placeholder="Search medicine, brand or generic name…" aria-label="Search medicines"/>
   <select value={category} onChange={e=>setCategory(e.target.value)} aria-label="Filter by category" style={{border:"1px solid #e5eee9",borderRadius:10,padding:10,background:"white"}}>
    <option value="all">All categories</option>{categories.map(c=><option key={c} value={c}>{c}</option>)}
   </select>
  </div>
  {filtered.length===0?<div className="card"><p>No matching medicines found. Try another search or contact the pharmacy.</p></div>:
   <div className="cards">{filtered.map(m=><article className="card" key={m.id}>
    <span className="status">{labels[m.status]??"Please confirm"}</span><h3>{m.name}</h3>
    <p>{[m.brand,m.generic,m.strength,m.form].filter(Boolean).join(" · ")||"Details not provided"}</p>
   </article>)}</div>}
  <p style={{fontSize:12,color:"#66756e",marginTop:14}}>{filtered.length} of {medicines.length} listed medicines</p>
 </div>;
}
