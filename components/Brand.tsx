import Link from 'next/link';
export default function Brand({light=false}:{light?:boolean}){return <Link href="/" className={'brand '+(light?'light':'')} aria-label="NirmaanSetu home"><span className="brandmark"><i/><i/><i/><i/><i/></span><span>Nirmaan<span className="brand-accent">Setu</span><small>निर्माण सेतु</small></span></Link>}
