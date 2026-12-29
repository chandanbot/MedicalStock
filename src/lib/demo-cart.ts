"use client";
import {useMemo,useSyncExternalStore} from "react";
export type DemoProduct = {id:string;name:string;category:string;description:string;price:number;image:string;availability:string};
export type DemoCartItem = {productId:string;quantity:number};
export const DEMO_CART_KEY = "aarogya-demo-cart-v1";
export const DEMO_PRODUCTS: DemoProduct[] = [
{id:"paracetamol-500",name:"Paracetamol 500 mg",category:"General Healthcare",description:"Illustrative sample catalogue entry. This listing is not medical advice.",price:25,image:"/demo/paracetamol.svg",availability:"Sample availability"},
{id:"vitamin-c",name:"Vitamin C Tablets",category:"Wellness",description:"Fictional wellness catalogue entry for the demo experience.",price:120,image:"/demo/vitamin-c.svg",availability:"Sample availability"},
{id:"ors-sachets",name:"ORS Sachets",category:"General Healthcare",description:"Sample product listing only; not a treatment recommendation.",price:20,image:"/demo/ors-sachets.svg",availability:"Sample availability"},
{id:"antacid-tablets",name:"Antacid Tablets",category:"Digestive Care",description:"Fictional product catalogue content for demonstration.",price:65,image:"/demo/antacid.svg",availability:"Sample availability"},
{id:"cetirizine-10",name:"Cetirizine 10 mg",category:"General Healthcare",description:"Sample catalogue entry only; no dosage or treatment advice.",price:35,image:"/demo/cetirizine.svg",availability:"Sample availability"},
{id:"zinc-tablets",name:"Zinc Tablets",category:"Wellness",description:"Illustrative wellness product entry, not a recommendation.",price:75,image:"/demo/zinc.svg",availability:"Sample availability"},
{id:"digital-thermometer",name:"Digital Thermometer",category:"Healthcare Devices",description:"Sample healthcare device catalogue card for UI demonstration.",price:180,image:"/demo/thermometer.svg",availability:"Sample availability"},
{id:"antiseptic-solution",name:"Antiseptic Solution",category:"First Aid",description:"Fictional first-aid catalogue entry. Not live inventory.",price:90,image:"/demo/antiseptic.svg",availability:"Sample availability"}
];
export function readDemoCart():DemoCartItem[]{if(typeof window==="undefined")return[];try{const raw=window.localStorage.getItem(DEMO_CART_KEY);const parsed=raw?JSON.parse(raw):[];if(!Array.isArray(parsed))return[];return parsed.filter((x):x is DemoCartItem=>x&&typeof x.productId==="string"&&Number.isInteger(x.quantity)&&x.quantity>0).map(x=>({productId:x.productId,quantity:Math.min(99,x.quantity)}));}catch{return[];}}
export function writeDemoCart(items:DemoCartItem[]){if(typeof window==="undefined")return;try{window.localStorage.setItem(DEMO_CART_KEY,JSON.stringify(items));window.dispatchEvent(new Event("demo-cart-updated"));}catch{/* Storage may be disabled; UI remains usable for this session. */}}
export function cartCount(items:DemoCartItem[]){return items.reduce((n,x)=>n+x.quantity,0);}
export function cartSubtotal(items:DemoCartItem[]){return items.reduce((sum,x)=>sum+(DEMO_PRODUCTS.find(p=>p.id===x.productId)?.price||0)*x.quantity,0);}
export function updateCartItem(items:DemoCartItem[],productId:string,quantity:number){const next=items.filter(x=>x.productId!==productId);if(quantity>0)next.push({productId,quantity:Math.min(99,quantity)});return next;}

const SERVER_CART_SNAPSHOT="null";
function getDemoCartSnapshot(){return JSON.stringify(readDemoCart());}
function getServerDemoCartSnapshot(){return SERVER_CART_SNAPSHOT;}
function subscribeToDemoCart(listener:()=>void){if(typeof window==="undefined")return()=>{};window.addEventListener("storage",listener);window.addEventListener("demo-cart-updated",listener);return()=>{window.removeEventListener("storage",listener);window.removeEventListener("demo-cart-updated",listener)};}
export function useDemoCart(){const snapshot=useSyncExternalStore(subscribeToDemoCart,getDemoCartSnapshot,getServerDemoCartSnapshot);return useMemo(()=>({ready:snapshot!==SERVER_CART_SNAPSHOT,items:snapshot===SERVER_CART_SNAPSHOT?[]:JSON.parse(snapshot) as DemoCartItem[]}),[snapshot]);}
