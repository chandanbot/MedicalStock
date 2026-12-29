const demoMedicines = [
  { name: "Paracetamol 500 mg", type: "Pain & fever relief", status: "Sample listing" },
  { name: "Cetirizine 10 mg", type: "Allergy care", status: "Sample listing" },
  { name: "ORS Sachets", type: "Hydration support", status: "Sample listing" }
];

export default function Home() {
  return (
    <>
      <header><div className="container nav">
        <a className="brand" href="#"><span className="mark">✚</span><span>Medical Stock</span></a>
        <nav className="links"><a href="#about">Store</a><a href="#medicines">Medicines</a><a href="#pharmacist">Pharmacist</a><a href="#contact">Contact</a></nav>
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}><a className="secondary" href="/login">Owner Login</a><a className="btn" href="#contact">Contact Store</a></div>
      </div></header>
      <main>
        <section className="hero"><div className="container hero-grid">
          <div><span className="tag">Your neighbourhood pharmacy</span>
            <h1>Healthcare essentials, closer to home.</h1>
            <p>Check medicine information, view store details and contact your local pharmacy. Our team is here to help you find what you need.</p>
            <div className="actions"><a className="btn" href="#medicines">Explore medicines</a><a className="secondary" href="#contact">Get in touch</a></div>
          </div>
          <aside className="hero-card"><div className="symbol">🩺</div><h2>Care you can count on</h2><p>Friendly pharmacy support, clear store information and helpful medicine availability updates.</p></aside>
        </div></section>
        <div className="container search-wrap"><form className="search" action="#medicines"><input name="q" placeholder="Search medicine name or brand..." aria-label="Search medicines"/><button className="btn" type="submit">Search medicines</button></form></div>
        <section className="section" id="about"><div className="container"><div className="heading"><h2>Welcome to your local medical store</h2><p>This website is ready for your verified pharmacy details. Store address, timings, phone number and licence information can be added through the owner dashboard in the next development stage.</p></div>
          <div className="cards"><article className="card"><div className="symbol">📍</div><h3>Store location</h3><p>Store address and map location will appear here after setup.</p></article><article className="card"><div className="symbol">🕒</div><h3>Opening hours</h3><p>Weekly opening and closing hours will be published here.</p></article><article className="card"><div className="symbol">📞</div><h3>Contact the store</h3><p>Call and WhatsApp details will be available once configured.</p></article></div>
        </div></section>
        <section className="section soft" id="medicines"><div className="container"><div className="heading"><h2>Medicine directory</h2><p>Example catalogue layout. Actual stock and product details must be entered and maintained by the pharmacy owner.</p></div>
          <div className="cards">{demoMedicines.map((medicine)=><article className="card" key={medicine.name}><span className="status">{medicine.status}</span><h3>{medicine.name}</h3><p>{medicine.type}</p></article>)}</div>
          <div className="notice">Medicine listings and availability shown on this website are informational only and may change. Please contact the pharmacy to confirm current stock. Prescription medicines are supplied only in accordance with applicable rules and a valid prescription where required.</div>
        </div></section>
        <section className="section" id="pharmacist"><div className="container"><div className="heading"><h2>Registered pharmacist</h2><p>Verified pharmacist name, qualification, registration details and availability will be displayed here after the store owner provides and verifies the information.</p></div><article className="card"><div className="symbol">👩‍⚕️</div><h3>Pharmacist profile pending setup</h3><p>No pharmacist identity or registration details are invented for this demo website.</p></article></div></section>
        <section className="section soft" id="contact"><div className="container contact-grid"><div className="heading"><h2>Need help finding a medicine?</h2><p>Contact your pharmacy directly to confirm availability, pricing and opening hours.</p></div><article className="contact"><h3>Store contact details</h3><p>Phone, WhatsApp, full address and map directions will be configured by the owner.</p><p style={{marginTop:16}}><strong>Demo website</strong> · Replace sample content before publishing.</p></article></div></section>
      </main>
      <footer className="footer"><div className="container footer-row"><span>© {new Date().getFullYear()} Medical Stock. All rights reserved.</span><span>Medicine availability is subject to confirmation by the pharmacy.</span></div></footer>
    </>
  );
}
