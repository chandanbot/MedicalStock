"use client";
import {useState} from "react";
import Image from "next/image";
import {ImageOff} from "lucide-react";
export default function DemoMedia({src,alt,className="",label="DEMO SAMPLE IMAGE"}:{src:string;alt:string;className?:string;label?:string}){const [failed,setFailed]=useState(false);return <div className={`demo-media ${className}`} role="img" aria-label={alt}>{failed?<div className="demo-media-fallback"><ImageOff/><span>Illustration unavailable</span></div>:<Image src={src} alt={alt} fill sizes="(max-width: 768px) 100vw, 50vw" unoptimized onError={()=>setFailed(true)}/>}<span className="demo-media-label">{label}</span></div>}
