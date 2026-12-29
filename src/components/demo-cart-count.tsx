"use client";
import Link from "next/link";
import {ShoppingCart} from "lucide-react";
import {useDemoCart,cartCount} from "@/lib/demo-cart";

export default function DemoCartCount({active=false}:{active?:boolean}){const {items}=useDemoCart();const count=cartCount(items);return <Link href="/cart" className={"demo-cart-nav "+(active?"active":"")} aria-label={`Shopping cart, ${count} demo items`}><ShoppingCart size={18}/><span>Cart</span><b>{count}</b></Link>}
