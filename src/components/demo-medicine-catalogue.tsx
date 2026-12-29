"use client";

import { useMemo, useState } from "react";
import { Search } from "lucide-react";

const products = [
  {name:"Paracetamol 500 mg",category:"General Healthcare",description:"Sample catalogue entry for a commonly recognised healthcare product."},
  {name:"Vitamin C Tablets",category:"Wellness",description:"Sample catalogue entry for a vitamin supplement product."},
  {name:"ORS Sachets",category:"General Healthcare",description:"Sample catalogue entry for an oral rehydration product."},
  {name:"Antacid Tablets",category:"Digestive Care",description:"Sample catalogue entry for a digestive-care product."},
  {name:"Cetirizine 10 mg",category:"General Healthcare",description:"Sample catalogue entry for an allergy-care product."},
  {name:"Zinc Tablets",category:"Wellness",description:"Sample catalogue entry for a mineral supplement product."},
  {name:"Digital Thermometer",category:"Healthcare Devices",description:"Sample healthcare product listing; not a live stock record."},
  {name:"Antiseptic Solution",category:"First Aid",description:"Sample catalogue entry for a first-aid product."}
];

export default function DemoMedicineCatalogue(){
 const [query,setQuery]=useState(""); const [category,setCategory]=useState("All");
 const categories=["All",...Array.from(new Set(products.map(p=>p.category)))];
 const filtered=useMemo(()=>products.filter(p=>(category==="All"||p.category===category)&&(!query||[p.name,p.category,p.description].some(v=>v.toLowerCase().includes(query.toLowerCase())))),[query,category]);
 return <div className="demo-catalogue">
  <div className="demo-catalogue-tools"><label className="demo-search"><Search size={18}/><input value={query} onChange={e=>setQuery(e.target.value)} placeholder="Search sample products..." aria-label="Search demo products"/></label><select value={category} onChange={e=>setCategory(e.target.value)} aria-label="Filter sample products">{categories.map(c=><option key={c}>{c}</option>)}</select></div>
  <div className="demo-product-grid">{filtered.map((p,i)=><article className="demo-product-card" key={p.name}><div className={"demo-product-art art-"+(i%4)}><span>+</span><small>{p.category}</small></div><div className="demo-product-copy"><span className="demo-pill">DEMO PRODUCT</span><h3>{p.name}</h3><p>{p.description}</p><div className="demo-product-bottom"><span>Sample availability</span><b>Demo only</b></div></div></article>)}</div>
  {!filtered.length&&<p className="demo-empty">No sample products match your search.</p>}
  <p className="demo-disclaimer">All products and availability labels are sample information. This catalogue does not support ordering, purchasing, prescription upload or dispensing. It does not provide dosage or treatment advice.</p>
 </div>;
}
