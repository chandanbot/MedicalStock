import type { Metadata } from "next";
export const metadata:Metadata={title:{default:"Owner Portal | Medical Stock",template:"%s"},robots:{index:false,follow:false}};
export default function OwnerLayout({children}:{children:React.ReactNode}){return children;}