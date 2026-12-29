import DemoCommerceShell from "@/components/demo-commerce-shell";
import DemoCheckoutPage from "@/components/demo-checkout-page";
export const metadata={title:"Demo Checkout",description:"Simulated checkout only. No real payment is collected."};
export default function Page(){return <DemoCommerceShell active="/checkout"><DemoCheckoutPage/></DemoCommerceShell>}
