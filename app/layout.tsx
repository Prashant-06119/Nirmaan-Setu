import type {Metadata} from 'next';
import './globals.css';
export const metadata:Metadata={title:'NirmaanSetu — Speak Local. Go Digital.',description:'Turn your business story into a professional online storefront with your voice.',metadataBase:new URL(process.env.NEXT_PUBLIC_APP_URL||'http://localhost:3000')};
export default function RootLayout({children}:{children:React.ReactNode}){return <html lang="en"><body>{children}</body></html>}
