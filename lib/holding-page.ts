/* The 'back shortly' page shown to visitors while SITE_HOLD=on in Vercel. */
export const HOLDING_HTML=`<!doctype html>
<html lang="en-GB">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="robots" content="noindex">
<title>Replica Landscapes | Back shortly</title>
<link rel="icon" href="/favicon.ico">
<style>
:root{--paper:#faf8f3;--ink:#1d211c;--muted:#636758;--sage:#667a4d;--line:#e4e0d4;--serif:Georgia,'Times New Roman',serif;--sans:'Helvetica Neue',Arial,sans-serif}
*{box-sizing:border-box;margin:0;padding:0}
html,body{height:100%}
body{background:var(--paper);color:var(--ink);font-family:var(--sans);-webkit-font-smoothing:antialiased}
.wrap{display:grid;grid-template-columns:1.05fr 1fr;min-height:100vh}
.photo{position:relative;background:#2b3326 url(/holding/olive-scene.webp) center/cover no-repeat}
.photo::after{content:"";position:absolute;inset:0;background:linear-gradient(180deg,rgba(20,24,18,0) 55%,rgba(20,24,18,.45))}
.photo span{position:absolute;left:40px;bottom:34px;z-index:1;color:#f4f1e8;font:italic 15px/1.4 var(--serif);letter-spacing:.02em;opacity:.9}
.panel{display:flex;flex-direction:column;justify-content:space-between;padding:56px 64px 40px}
.logo img{width:260px;max-width:70%;height:auto;display:block}
.msg{max-width:440px;padding:48px 0}
.eyebrow{display:inline-flex;align-items:center;gap:10px;font-size:11px;letter-spacing:.22em;text-transform:uppercase;color:var(--sage);font-weight:600;margin-bottom:26px}
.eyebrow i{width:8px;height:8px;border-radius:50%;background:var(--sage);animation:pulse 2.4s ease-in-out infinite}
@keyframes pulse{0%,100%{opacity:1;transform:scale(1)}50%{opacity:.35;transform:scale(.8)}}
h1{font:400 clamp(38px,4.4vw,58px)/1.05 var(--serif);letter-spacing:-.01em;margin-bottom:22px}
h1 em{font-style:italic;color:var(--sage)}
p.lead{font-size:16px;line-height:1.7;color:var(--muted);margin-bottom:34px}
.rule{height:1px;background:var(--line);margin-bottom:26px}
.contact small{display:block;font-size:11px;letter-spacing:.18em;text-transform:uppercase;color:var(--muted);margin-bottom:8px}
.contact a{font:400 20px/1.3 var(--serif);color:var(--ink);text-decoration:none;border-bottom:1px solid var(--sage);padding-bottom:2px}
.contact a:hover{color:var(--sage)}
footer{font-size:12px;color:var(--muted);letter-spacing:.02em}
@media (max-width:820px){
 .wrap{grid-template-columns:1fr;grid-template-rows:38vh auto}
 .photo span{left:22px;bottom:18px;font-size:13px}
 .panel{padding:32px 24px 28px}
 .msg{padding:36px 0 40px}
 .logo img{width:210px}
}
</style>
</head>
<body>
<main class="wrap">
  <div class="photo" role="img" aria-label="Replica olive tree in a planter"><span>Natural beauty, without the upkeep.</span></div>
  <section class="panel">
    <div class="logo"><img src="/holding/replica-landscapes-heritage-trim.webp" alt="Replica Landscapes"></div>
    <div class="msg">
      <div class="eyebrow"><i></i>Temporarily unavailable</div>
      <h1>We'll be back <em>shortly.</em></h1>
      <p class="lead">Our website is offline for the moment. Thank you for your patience. We look forward to welcoming you back very soon.</p>
      <div class="rule"></div>
      <div class="contact">
        <small>In the meantime, get in touch</small>
        <a href="mailto:info@replicalandscapes.com">info@replicalandscapes.com</a>
      </div>
    </div>
    <footer>&copy; Replica-Landscapes Ltd.</footer>
  </section>
</main>
</body>
</html>
`;
