const medicines = [
 {name:"Paracetamol",detail:"500 mg tablets",category:"Pain & fever",tone:"#e5f4e9",icon:"✚",kind:"pack"},
 {name:"Cetirizine",detail:"10 mg tablets",category:"Allergy care",tone:"#e8effb",icon:"C",kind:"pack"},
 {name:"ORS",detail:"Oral rehydration sachets",category:"Hydration",tone:"#fff0e4",icon:"ORS",kind:"sachet"},
 {name:"Vitamin C",detail:"Supplement range",category:"Vitamins",tone:"#fff6d9",icon:"V",kind:"bottle"},
 {name:"Antacid",detail:"Digestive care range",category:"Digestive care",tone:"#f0ebfa",icon:"A",kind:"bottle"},
 {name:"Cough syrup",detail:"Syrup range",category:"Cold & cough",tone:"#fcebed",icon:"S",kind:"syrup"}
];
const categories=["Pain & fever","Cold & cough","Vitamins","Digestive care","First aid","Personal care"];

function ProductArt({item}:{item:typeof medicines[number]}) {
 return <div style={{height:154,background:item.tone,display:"grid",placeItems:"center",position:"relative",overflow:"hidden"}}>
  <div style={{position:"absolute",width:140,height:140,borderRadius:"50%",background:"#ffffff80",right:-45,top:-60}}/>
  <div style={{position:"relative",width:item.kind==="bottle"?70:88,height:item.kind==="bottle"?94:112,borderRadius:item.kind==="sachet"?10:8,background:"linear-gradient(145deg,#fff,#edf5ef)",border:"1px solid #d5e4da",boxShadow:"0 12px 24px #214d3020",display:"flex",alignItems:"center",justifyContent:"center",flexDirection:"column",color:"#087a55",fontWeight:900,letterSpacing:1}}>
   {item.kind==="bottle"&&<span style={{position:"absolute",top:-12,width:34,height:15,borderRadius:4,background:"#167b59"}}/>}
   <span style={{fontSize:item.kind==="pack"?27:20}}>{item.icon}</span><small style={{fontSize:7,marginTop:8,letterSpacing:1}}>HEALTH CARE</small>
  </div>
 </div>
}

export default function Home() {
 return <>
  <header style={{position:"sticky",top:0,zIndex:20,background:"#ffffffee",backdropFilter:"blur(12px)"}}>
   <div className="container nav" style={{minHeight:76}}>
    <a className="brand" href="#"><span className="mark">✚</span><span>Medical <b style={{color:"#087a55"}}>Stock</b><small style={{display:"block",fontSize:8,letterSpacing:1.5,color:"#82948a"}}>YOUR NEIGHBOURHOOD PHARMACY</small></span></a>
    <nav className="links"><a href="#medicines">Medicines</a><a href="#categories">Categories</a><a href="#about">Why us</a><a href="#contact">Contact</a></nav>
    <div style={{display:"flex",alignItems:"center",gap:12}}><a className="secondary" href="/login">Owner Login</a><a className="btn" href="#contact">Contact store ↗</a></div>
   </div>
  </header>
  <main>
   <section style={{background:"radial-gradient(ellipse at 82% 35%,#d9f1e2 0,transparent 34%),linear-gradient(120deg,#f4faf6,#eaf6ee)",overflow:"hidden"}}>
    <div className="container store-hero-layout" style={{display:"grid",gridTemplateColumns:"1.05fr .95fr",gap:24,alignItems:"center",paddingTop:60,paddingBottom:48,minHeight:480}}>
     <div><span className="tag">✦ YOUR HEALTH, OUR PRIORITY</span><h1 style={{fontSize:"clamp(42px,5vw,66px)",lineHeight:1.04,letterSpacing:-3,color:"#15372a",margin:"22px 0"}}>Everyday health<br/><span style={{color:"#078557"}}>essentials,</span><br/>closer to home.</h1>
      <p style={{fontSize:16,lineHeight:1.8,color:"#687b71",maxWidth:480}}>Explore a helpful medicine directory and connect with your neighbourhood pharmacy for product information and availability.</p>
      <div className="actions"><a className="btn" href="#medicines">Explore medicines →</a><a className="secondary" href="#contact">Talk to the pharmacy</a></div>
      <p style={{fontSize:11,color:"#73877b",marginTop:22}}>✓ Helpful information　 ·　 ✓ Local pharmacy support</p>
     </div>
     <div style={{height:350,position:"relative",display:"grid",placeItems:"center"}}>
      <div style={{position:"absolute",width:320,height:320,border:"1px solid #b8d9c5",borderRadius:"50%"}}/>
      <div style={{position:"absolute",width:250,height:250,border:"1px dashed #b8d9c5",borderRadius:"50%"}}/>
      <div style={{zIndex:1,width:145,height:195,background:"linear-gradient(145deg,#fff,#dff1e5)",border:"1px solid #c9e2d1",borderRadius:12,boxShadow:"0 22px 35px #174d3020",display:"grid",placeContent:"center",textAlign:"center",color:"#087a55",transform:"rotate(-7deg)"}}><b style={{fontSize:48}}>✚</b><b style={{fontSize:22,letterSpacing:2}}>HEALTH</b><small style={{fontSize:8,marginTop:10}}>EVERYDAY ESSENTIALS</small></div>
      <div style={{position:"absolute",right:"12%",top:"18%",width:86,height:125,borderRadius:14,background:"linear-gradient(90deg,#e6c45c,#fff0a8,#e6c45c)",boxShadow:"0 15px 25px #604d2025",display:"grid",placeContent:"center",textAlign:"center",color:"#72550d",transform:"rotate(9deg)"}}><b style={{fontSize:23}}>VITA</b><small>WELLNESS</small></div>
      <div style={{position:"absolute",left:"12%",bottom:"8%",width:82,height:95,borderRadius:12,background:"#0a8058",color:"white",display:"grid",placeContent:"center",textAlign:"center",boxShadow:"0 12px 22px #174d3030",transform:"rotate(-10deg)"}}><b style={{fontSize:23}}>ORS</b><small>HYDRATION</small></div>
     </div>
    </div>
    <div className="container" style={{display:"flex",justifyContent:"space-between",gap:10,flexWrap:"wrap",borderTop:"1px solid #dcebe1",paddingTop:17,paddingBottom:17,fontSize:9,letterSpacing:1.5,color:"#809388",fontWeight:800}}><span>MEDICINE INFORMATION</span><span>PHARMACY SUPPORT</span><span>EVERYDAY WELLNESS</span></div>
   </section>
   <section className="section" id="categories"><div className="container"><div className="heading"><span style={{fontSize:10,fontWeight:800,letterSpacing:1.6,color:"#087a55"}}>BROWSE BY NEED</span><h2>Explore health categories</h2><p>Find the kind of healthcare product you are looking for.</p></div><div className="cards">{categories.map((c,i)=><a className="card" href="#medicines" key={c} style={{textDecoration:"none",transition:"transform .2s"}}><div className="symbol" style={{color:"#087a55"}}>{["✚","◉","＋","◇","⌁","▣"][i]}</div><h3>{c}</h3><p>Explore category →</p></a>)}</div></div></section>
   <section className="section soft" id="medicines"><div className="container"><div className="heading"><span style={{fontSize:10,fontWeight:800,letterSpacing:1.6,color:"#087a55"}}>MEDICINE DIRECTORY</span><h2>Popular medicine essentials</h2><p>A quick look at commonly searched medicines and healthcare categories.</p></div><div className="cards">{medicines.map(item=><article className="card" key={item.name} style={{padding:0,overflow:"hidden",borderRadius:14}}><ProductArt item={item}/><div style={{padding:"17px 18px"}}><span style={{fontSize:9,fontWeight:800,letterSpacing:1,color:"#078557",textTransform:"uppercase"}}>{item.category}</span><h3 style={{margin:"8px 0 5px",fontSize:19}}>{item.name}</h3><p>{item.detail}</p><div style={{borderTop:"1px solid #edf1ee",marginTop:14,paddingTop:12}}><a href="#contact" style={{fontSize:11,fontWeight:800,color:"#087a55"}}>Ask pharmacy ↗</a></div></div></article>)}</div><p style={{fontSize:11,color:"#829188",marginTop:18}}>Illustrative examples only. These are not confirmed products or live stock listings for this pharmacy.</p></div></section>
   <section className="section" id="about"><div className="container contact-grid" style={{alignItems:"center"}}><div><span style={{fontSize:10,fontWeight:800,letterSpacing:1.6,color:"#087a55"}}>A MORE HELPFUL PHARMACY EXPERIENCE</span><h2 style={{fontSize:36,letterSpacing:-1.2,color:"#18372a"}}>Good care starts with clear information.</h2><p style={{color:"#718178",lineHeight:1.8}}>Medical Stock helps your local pharmacy present useful store details and medicine information in one simple place.</p></div><div className="cards" style={{gridTemplateColumns:"1fr"}}>{[["01","Easy to explore","Browse medicine names and everyday healthcare categories."],["02","Local pharmacy support","Contact the store to confirm product details and availability."],["03","Responsible information","Ask a qualified pharmacist when you need medicine guidance."]].map(x=><article className="card" key={x[0]}><span style={{color:"#078557",fontWeight:800}}>{x[0]}</span><h3>{x[1]}</h3><p>{x[2]}</p></article>)}</div></div></section>
   <section className="section soft" id="contact"><div className="container contact-grid" style={{alignItems:"center"}}><div className="heading"><span style={{fontSize:10,fontWeight:800,letterSpacing:1.6,color:"#087a55"}}>NEED HELP?</span><h2>Looking for a particular medicine?</h2><p>Get in touch with the pharmacy to check current availability, price and opening hours.</p></div><article className="contact"><h3>Pharmacy owner?</h3><p>Sign in to manage your store profile and medicine listings.</p><a className="btn" href="/login" style={{marginTop:15}}>Owner Login →</a></article></div></section>
  </main>
  <footer className="footer"><div className="container footer-row"><b>✚ Medical Stock</b><span>© {new Date().getFullYear()} Medical Stock. All rights reserved.</span><span>Medicine availability must be confirmed with the pharmacy.</span></div></footer>
  <div style={{background:"#0b2117",color:"#9bb1a3",textAlign:"center",padding:"12px 18px",fontSize:10,lineHeight:1.6}}>Medicine information is for general reference only and is not a substitute for professional medical advice. Prescription medicines are supplied only in accordance with applicable rules.</div>
 </>
}
