import DemoCommerceShell from "@/components/demo-commerce-shell";
import DemoCartPage from "@/components/demo-cart-page";
export const metadata={title:"Demo Shopping Cart",description:"Review sample products and fictional prices in the Aarogya demo cart."};
export default function Page(){return <DemoCommerceShell active="/cart"><DemoCartPage/></DemoCommerceShell>}
