import { SiteHeader } from "@/components/layout/SiteHeader";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { StorybookHome } from "@/components/sections/StorybookCity";
import { FAQ } from "@/components/sections/FAQ";
export default function HomePage(){return <><a href="#main" className="sr-only focus:not-sr-only">Skip to main content</a><SiteHeader/><main id="main"><StorybookHome/><FAQ/></main><SiteFooter/></>;}
