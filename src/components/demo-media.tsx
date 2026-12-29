"use client";
import {useState} from "react";
import {ImageOff} from "lucide-react";
export default function DemoMedia({src,alt,className="",label="DEMO SAMPLE IMAGE"}:{src:string;alt:string;className?:string;label?:string}){const [failed,setFailed]=useState(false);return <div className={`demo-media ${className}`} role="img" aria-label={alt}>{failed?<div className="demo-media-fallback"><ImageOff/><span>Illustration unavailable</span></div>:<img src={src} alt={alt} loading="lazy" decoding="async" onError={()=>setFailed(true)}/>}<span className="demo-media-label">{label}</span></div>}
