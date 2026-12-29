"use client";
import { useState } from "react";

const photoByAsset: Record<string, string> = {
  "/demo/pharmacy-exterior.svg": "https://images.unsplash.com/photo-1767622947900-ddace45fdd41?auto=format&fit=crop&w=1400&q=85",
  "/demo/pharmacy-interior.svg": "https://images.unsplash.com/photo-1789108978116-2763682414a4?auto=format&fit=crop&w=1400&q=85",
  "/demo/pharmacist-demo.svg": "https://images.unsplash.com/photo-1758691463333-c79215e8bc3b?auto=format&fit=crop&w=1000&q=85",
  "/demo/document-demo.svg": "https://images.unsplash.com/photo-1450101499163-c8848c66ca85?auto=format&fit=crop&w=1200&q=85",
  "/demo/contact-illustration.svg": "https://images.unsplash.com/photo-1576091160399-112ba8d25d1d?auto=format&fit=crop&w=1400&q=85",
  "/demo/healthcare-essentials.svg": "https://images.unsplash.com/photo-1696861286643-341a8d7a79e9?auto=format&fit=crop&w=1000&q=85",
  "/demo/wellness.svg": "https://images.unsplash.com/photo-1611930022073-b7a4ba5fcccd?auto=format&fit=crop&w=1000&q=85",
  "/demo/first-aid.svg": "https://images.unsplash.com/photo-1603398938378-e54eab446dde?auto=format&fit=crop&w=1000&q=85",
  "/demo/paracetamol.svg": "https://images.unsplash.com/photo-1584308666744-24d5c474f2ae?auto=format&fit=crop&w=900&q=85",
  "/demo/vitamin-c.svg": "https://images.unsplash.com/photo-1571781926291-c477ebfd024b?auto=format&fit=crop&w=900&q=85",
  "/demo/ors-sachets.svg": "https://images.unsplash.com/photo-1607619056574-7b8d3ee536b2?auto=format&fit=crop&w=900&q=85",
  "/demo/antacid.svg": "https://images.unsplash.com/photo-1587854692152-cbe660dbde88?auto=format&fit=crop&w=900&q=85",
  "/demo/cetirizine.svg": "https://images.unsplash.com/photo-1576091160550-2173dba999ef?auto=format&fit=crop&w=900&q=85",
  "/demo/zinc.svg": "https://images.unsplash.com/photo-1556229010-6c3f2c9ca5f8?auto=format&fit=crop&w=900&q=85",
  "/demo/thermometer.svg": "https://images.unsplash.com/photo-1583947215259-38e31be8751f?auto=format&fit=crop&w=900&q=85",
  "/demo/antiseptic.svg": "https://images.unsplash.com/photo-1603398938378-e54eab446dde?auto=format&fit=crop&w=900&q=85"
};

export default function DemoMedia({ src, alt, className = "", label: _label }: { src: string; alt: string; className?: string; label?: string }) {
  const [failed, setFailed] = useState(false);
  const photo = photoByAsset[src] || photoByAsset["/demo/healthcare-essentials.svg"];
  return (
    <div className={`demo-media ${className}`} role="img" aria-label={alt}>
      <img
        src={failed ? src : photo}
        alt={alt}
        loading="lazy"
        decoding="async"
        onError={() => { if (!failed) setFailed(true); }}
        style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover" }}
      />
    </div>
  );
}
