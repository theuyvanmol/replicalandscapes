import Script from "next/script";
import {V} from '@/lib/asset-version';
import type { Metadata } from 'next';
import './storefront.css';
const origin=process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000';
export const metadata: Metadata = {metadataBase:new URL(origin),verification:{google:'n8ChTp_LsIrOpmTWCUPxkmlLgpTNHDi3G4icVi2oQys'},title:{default:'Replica Landscapes | Artificial Trees & Plants UK',template:'%s | Replica Landscapes'},description:'Lifelike artificial trees, plants, hedging and living walls for UK homes and businesses. Bespoke design, installation and fire-retardant options.',robots:{index:process.env.ALLOW_INDEXING==='true'&&process.env.VERCEL_ENV!=='preview',follow:true},openGraph:{locale:'en_GB',siteName:'Replica Landscapes',images:['/assets/olive-scene.webp']}};
import Tracker from '@/components/Tracker';
export default function Layout({children}:{children:React.ReactNode}){return <html lang="en-GB" suppressHydrationWarning><head><script dangerouslySetInnerHTML={{__html:"try{if(location.pathname!=='/'||sessionStorage.getItem('rl-intro')||matchMedia('(prefers-reduced-motion: reduce)').matches)document.documentElement.setAttribute('data-intro','off')}catch(e){document.documentElement.setAttribute('data-intro','off')}"}}/><link rel="preload" href="/assets/font1.woff" as="font" type="font/woff" crossOrigin="anonymous"/><link rel="stylesheet" href={"/design/site.css"+V}/></head><body>
        <noscript><iframe src="https://www.googletagmanager.com/ns.html?id=GTM-NFCSZ9K2" height="0" width="0" style={{display:'none',visibility:'hidden'}}></iframe></noscript>
        <Script id="gtm" strategy="afterInteractive">
          {`
            (function(w,d,s,l,i){w[l]=w[l]||[];w[l].push({'gtm.start':
            new Date().getTime(),event:'gtm.js'});var f=d.getElementsByTagName(s)[0],
            j=d.createElement(s),dl=l!='dataLayer'?'&l='+l:'';j.async=true;j.src=
            'https://www.googletagmanager.com/gtm.js?id='+i+dl;f.parentNode.insertBefore(j,f);
            })(window,document,'script','dataLayer','GTM-NFCSZ9K2');
          `}
        </Script>
        <Script
          src="https://www.googletagmanager.com/gtag/js?id=G-B5DWXDFX80"
          strategy="afterInteractive"
        />
        <Script id="ga4-init" strategy="afterInteractive">
          {`
            window.dataLayer = window.dataLayer || [];
            function gtag(){dataLayer.push(arguments);}
            gtag('js', new Date());
            gtag('config', 'G-B5DWXDFX80');
          `}
        </Script>
        {children}<Tracker/><script src={"/design/fit.js"+V} defer></script><script src={"/design/header-scroll.js"+V} defer></script></body></html>}
