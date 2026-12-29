import Link from "next/link";
import { ArrowRight, Clock3, MapPin, Phone, ShieldCheck, Stethoscope, Pill, HeartPulse, UserRound, ChevronRight } from "lucide-react";

const sampleMedicines = [
  { name: "Paracetamol", detail: "500 mg · Tablet", category: "Pain & fever", initials: "P", tone: "mint" },
  { name: "Cetirizine", detail: "10 mg · Tablet", category: "Allergy care", initials: "C", tone: "blue" },
  { name: "ORS Sachets", detail: "Oral rehydration", category: "Hydration", initials: "O", tone: "peach" },
];

export default function HomePage() {
 return <main>
  <header className="public-header"><div className="site-container header-inner">
   <Link href="/" className="site-brand"><span className="brand-symbol"><Pill size={22}/></span><span>Medical<span>Stock</span><small>YOUR LOCAL PHARMACY</small></span></Link>
   <nav className="public-nav" aria-label="Main navigation"><Link href="/">Home</Link><Link href="#about">About Pharmacy</Link><Link href="#pharmacist">Pharmacist</Link><Link href="#stock">Medicine Stock</Link><Link href="#contact">Contact</Link></nav>
   <Link href="/owner/login" className="header-owner">Owner Login <ArrowRight size={15}/></Link>
  </div></header>

  <section className="pharmacy-hero"><div className="site-container hero-layout">
   <div className="hero-content"><span className="eyebrow"><i/> YOUR NEIGHBOURHOOD PHARMACY</span><h1>Care for your health.<br/><em>Close to home.</em></h1>
    <p className="hero-description">Your local pharmacy for everyday healthcare essentials, helpful service and clear medicine information.</p>
    <div className="hero-buttons"><Link href="#stock" className="button-primary">Explore medicine stock <ArrowRight size={17}/></Link><Link href="#contact" className="button-outline">Contact pharmacy</Link></div>
    <div className="hero-assurances"><span><ShieldCheck size={17}/> Helpful pharmacy support</span><span><HeartPulse size={17}/> Care you can trust</span></div>
   </div>
   <div className="hero-visual" aria-label="Decorative pharmacy illustration"><div className="hero-circle circle-large"/><div className="hero-circle circle-small"/><div className="hero-cross">✚</div>
    <div className="hero-card-product product-carton"><Pill size={37}/><b>HEALTH<br/>ESSENTIALS</b><small>PHARMACY CARE</small></div>
    <div className="hero-card-product product-bottle"><span>VITA</span><small>WELLNESS</small></div><div className="hero-card-product product-pack"><b>ORS</b><small>HYDRATION</small></div>
    <div className="hero-sticker"><HeartPulse size={19}/><b>Your health<br/>matters</b></div>
   </div>
  </div></section>

  <section className="quick-info"><div className="site-container quick-info-grid">
   <div><MapPin/><span><b>Visit our pharmacy</b><small>Store address to be added</small></span></div><div><Clock3/><span><b>Opening hours</b><small>Timings to be confirmed</small></span></div><div><Phone/><span><b>Call the pharmacy</b><small>Contact number to be added</small></span></div>
  </div></section>

  <section className="public-section" id="about"><div className="site-container about-layout">
   <div className="section-copy"><span className="section-eyebrow">ABOUT THE PHARMACY</span><h2>Your neighbourhood health partner.</h2><p>Welcome to our pharmacy. We aim to make it easier to find everyday healthcare essentials and get in touch with the pharmacy team.</p><p className="placeholder-note">Store description is a sample placeholder. The pharmacy owner can add verified store information from the owner dashboard.</p><Link href="#contact" className="inline-link">Get in touch <ArrowRight size={16}/></Link></div>
   <div className="about-feature-list"><article><span><Pill/></span><div><h3>Everyday essentials</h3><p>Browse a sample preview of commonly requested healthcare products.</p></div></article><article><span><UserRound/></span><div><h3>Pharmacy guidance</h3><p>Speak with the pharmacy team for product and availability information.</p></div></article><article><span><ShieldCheck/></span><div><h3>Clear information</h3><p>Store details and stock information should be confirmed directly.</p></div></article></div>
  </div></section>

  <section className="public-section pharmacist-section" id="pharmacist"><div className="site-container pharmacist-layout">
   <div className="pharmacist-art"><div className="pharmacist-avatar"><Stethoscope size={58}/></div><span className="avatar-caption">PHARMACIST PROFILE</span></div>
   <div className="section-copy"><span className="section-eyebrow">MEET YOUR PHARMACIST</span><h2>Professional care, with a personal touch.</h2><p>Our pharmacist profile will share verified professional details and pharmacy availability once configured by the store owner.</p><div className="profile-placeholder"><UserRound size={18}/><span><b>Pharmacist details pending setup</b><small>Name, qualifications and registration details will appear here after verification.</small></span></div></div>
  </div></section>

  <section className="public-section stock-section" id="stock"><div className="site-container">
   <div className="section-heading-row"><div><span className="section-eyebrow">MEDICINE STOCK PREVIEW</span><h2>Everyday healthcare essentials.</h2><p>Explore these clearly labelled sample catalogue items.</p></div><span className="sample-badge">SAMPLE PREVIEW</span></div>
   <div className="sample-medicine-grid">{sampleMedicines.map(m=><article className="sample-medicine-card" key={m.name}><div className={`sample-product-art ${m.tone}`}><span>{m.initials}</span><small>ILLUSTRATION</small></div><div className="sample-product-info"><span>{m.category}</span><h3>{m.name}</h3><p>{m.detail}</p><div className="sample-stock-label">Example item · Stock not confirmed</div></div></article>)}</div>
   <p className="stock-disclaimer">These are sample placeholders only, not actual pharmacy inventory or availability. Contact the pharmacy to confirm product details, pricing and stock.</p><Link href="#contact" className="inline-link">Ask about a medicine <ArrowRight size={16}/></Link>
  </div></section>

  <section className="public-section contact-section" id="contact"><div className="site-container contact-panel">
   <div><span className="section-eyebrow">CONTACT YOUR PHARMACY</span><h2>We’re here to help.</h2><p>Need to check a medicine or ask a question? Use the pharmacy’s verified contact details once they are available.</p></div>
   <div className="contact-placeholder-list"><p><MapPin/> <span>Store address <b>To be added by owner</b></span></p><p><Phone/> <span>Phone number <b>To be added by owner</b></span></p><p><Clock3/> <span>Opening hours <b>To be added by owner</b></span></p></div>
  </div></section>

  <footer className="public-footer"><div className="site-container footer-content"><Link href="/" className="site-brand footer-brand"><span className="brand-symbol"><Pill size={21}/></span><span>Medical<span>Stock</span><small>YOUR LOCAL PHARMACY</small></span></Link><p>© {new Date().getFullYear()} Medical Stock. All rights reserved.</p><Link href="/owner/login">Pharmacy owner? <ChevronRight size={15}/></Link></div><div className="footer-disclaimer">Medicine information is for general reference only and is not medical advice. Always consult a qualified healthcare professional. Prescription medicines are supplied only in accordance with applicable rules.</div></footer>
 </main>;
}
