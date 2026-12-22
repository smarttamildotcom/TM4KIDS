"use client";

import Link from "next/link";
import { ExperienceControls } from "@/components/experience/ExperienceControls";
import { useExperience } from "@/lib/experience/ExperienceProvider";
import Image from "next/image";
import { useState } from "react";
import { LogOut, Menu, UserRound, X } from "lucide-react";
import { Container } from "@/components/ui/Container";
import { UserNavCluster } from "@/components/layout/UserNavCluster";
import { useAuth } from "@/lib/auth/AuthProvider";
import { useLogout } from "@/lib/auth/useLogout";
import { BRAND } from "@/lib/brand";

const navLinks = [
  { label: "Home", href: "/" },
  { label: "About", href: "/about" },
  { label: "Adventures", href: "/adventures" },
  { label: "Fun Zone", href: "/fun-zone" },
  { label: "Parents & Educators", href: "/parents-educators" },
  { label: "Book Corner", href: "/books" },
  { label: "Contact", href: "/contact" },
];

export function SiteHeader() {
  const [isOpen, setIsOpen] = useState(false);
  const { t } = useExperience();
  const labels = [t.home,t.about,t.adventures,"Fun Zone",t.parents,t.books,t.contact];
  const { user } = useAuth();
  const logout = useLogout();
  return <header className="sticky top-0 z-50 border-b border-detective-blue-100 bg-white/90 backdrop-blur"><Container className="flex h-[76px] items-center justify-between sm:h-[96px]"><Link href="/" aria-label={`${BRAND.name} home`} className="flex min-w-0 items-center"><Image src="/ip2kids-logo.png" alt="IP2Kids" priority width={192} height={192} sizes="(min-width: 640px) 92px, 64px" className="h-16 w-16 object-contain sm:h-[88px] sm:w-[88px]"/></Link><nav aria-label="Main" className="hidden items-center gap-4 xl:flex">{navLinks.map((link,index)=><Link key={`${link.label}-${link.href}`} href={link.href} className="font-display font-semibold text-detective-blue-700 transition-colors hover:text-detective-orange-500">{labels[index]}</Link>)}</nav><div className="flex items-center gap-2"><div className="hidden sm:block"><ExperienceControls/></div><UserNavCluster/>{!user&&<Link href="/dashboard" className="hidden rounded-full bg-detective-blue-600 px-4 py-2 font-display text-sm font-bold text-white sm:inline-flex">My HQ</Link>}<button type="button" onClick={()=>setIsOpen(open=>!open)} aria-expanded={isOpen} aria-controls="mobile-menu" aria-label={isOpen?"Close menu":"Open menu"} className="grid h-11 w-11 place-items-center rounded-full bg-detective-blue-50 text-detective-blue-700 xl:hidden">{isOpen?<X className="h-6 w-6"/>:<Menu className="h-6 w-6"/>}</button></div></Container>{isOpen&&<div id="mobile-menu" className="border-t border-detective-blue-100 xl:hidden"><Container className="flex flex-col gap-2 py-4"><div className="sm:hidden"><ExperienceControls/></div>{navLinks.map((link,index)=><Link key={`${link.label}-${link.href}`} href={link.href} onClick={()=>setIsOpen(false)} className="rounded-xl px-3 py-3 font-display font-semibold text-detective-blue-700 hover:bg-detective-blue-50">{labels[index]}</Link>)}{!user&&<Link href="/dashboard" onClick={()=>setIsOpen(false)} className="rounded-xl px-3 py-3 font-display font-semibold text-detective-blue-700">My HQ</Link>}{user&&<><Link href="/profile" onClick={()=>setIsOpen(false)} className="flex items-center gap-2 rounded-xl px-3 py-3 font-display font-semibold text-detective-blue-700 hover:bg-detective-blue-50"><UserRound className="h-5 w-5"/>Profile</Link><button type="button" onClick={()=>{setIsOpen(false);logout()}} className="flex items-center gap-2 rounded-xl px-3 py-3 text-left font-display font-semibold text-detective-orange-600 hover:bg-detective-orange-50"><LogOut className="h-5 w-5"/>Logout</button></>}</Container></div>}</header>;
}
