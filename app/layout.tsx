import type { Metadata } from "next";
import "./globals.css";
export const metadata:Metadata={title:"Smart Shelf | Retail Operations",description:"Interactive Raspberry Pi smart shelf prototype and inventory operations dashboard."};
export default function RootLayout({children}:{children:React.ReactNode}){return <html lang="en"><body>{children}</body></html>}
