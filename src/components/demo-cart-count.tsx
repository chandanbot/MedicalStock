"use client";
import Link from "next/link";
import {ShoppingCart} from "lucide-react";
import {useEffect,useState} from "react";
import {cartCount,readDemoCart} from "@/lib/demo-cart";
export default function DemoCartCount({active=false}:{active?:boolean}){const [count,setCount]=useState(0);useEffect(()=>{const sync=()=>setCount(cartCount(readDemoCart()));sync();window.addEventListener("storage",sync);window.addEventListener("demo-cart-updated",sync);return()=>{window.removeEventListener("storage",sync);window.removeEventListener("demo-cart-updated",sync)}},[]);return <Link href="/cart" className={"demo-cart-nav "+(active?"active":"")} aria-label={`Shopping cart, ${count} demo items`}><ShoppingCart size={18}/><span>Cart</span><b>{count}</b></Link>}
