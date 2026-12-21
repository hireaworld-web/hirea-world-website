"use client";

import { usePathname } from "next/navigation";
import ContactWidget from "./ContactWidget";
import Cursor from "./Cursor";
import EditorToolbar from "./EditorToolbar";
import Footer from "./Footer";
import Header from "./Header";
import SmoothScrollProvider from "./SmoothScrollProvider";

// Public website frame. The business dashboard (/admin) has its own layout, so it skips all of this.
export default function SiteChrome({ children }) {
  const pathname = usePathname();
  if (pathname === "/admin") return children;

  return (
    <>
      <Cursor />
      <SmoothScrollProvider>
        <Header />
        <main>{children}</main>
        <Footer />
      </SmoothScrollProvider>
      <ContactWidget />
      <EditorToolbar />
    </>
  );
}
