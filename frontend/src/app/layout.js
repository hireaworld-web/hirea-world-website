import "./globals.css";
import { AppProvider } from "@/components/AppContext";
import { EditorProvider } from "@/components/EditorContext";
import SiteChrome from "@/components/SiteChrome";
import { readSiteConfig } from "@/lib/siteConfig.server";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "hiréa WORLD — Wearable Architecture",
  description:
    "hiréa is a contemporary Indian womenswear label exploring the intersection of handloom, architecture and modern form.",
};

export default async function RootLayout({ children }) {
  const initialConfig = await readSiteConfig();
  const activeFont = initialConfig?.theme?.fontFamily || "Montserrat";
  const fontQuery = activeFont.replace(/\s+/g, "+");

  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          id="hirea-dynamic-font"
          href={`https://fonts.googleapis.com/css2?family=${fontQuery}:ital,wght@0,300;0,400;0,500;0,600;0,700;1,400;1,500&display=swap`}
          rel="stylesheet"
        />
      </head>
      <body>
        <EditorProvider initialConfig={initialConfig}>
          <AppProvider>
            <SiteChrome>{children}</SiteChrome>
          </AppProvider>
        </EditorProvider>
      </body>
    </html>
  );
}
