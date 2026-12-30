import {siteUrl} from '@/lib/site-url';
import type {Metadata} from 'next';
import './globals.css';
export const metadata:Metadata={title:'NirmaanSetu — Speak Local. Go Digital.',description:'Turn your business story into a professional online storefront with your voice.',metadataBase:new URL(siteUrl())};
export default function RootLayout({children}:{children:React.ReactNode}){return <html lang="en"><body>{children}</body></html>}
