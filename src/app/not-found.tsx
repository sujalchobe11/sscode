const css = `
@font-face{font-family:Instrument;src:url(/type/instrument-sans.woff2) format('woff2');font-weight:400 700;font-display:swap}
@font-face{font-family:Geist;src:url(/type/geist.woff2) format('woff2');font-weight:100 900;font-display:swap}
@font-face{font-family:Jet;src:url(/type/jetbrains-mono.woff2) format('woff2');font-weight:100 800;font-display:swap}
*{box-sizing:border-box}body{margin:0}
.nf{display:grid;grid-template-rows:auto 1fr auto;min-height:100svh;background:#11120f;color:#fbfbfa;font:400 16px/1.55 Geist,Arial,sans-serif;letter-spacing:-.014em}
.nf a{color:inherit;text-decoration:none}
.nf-bar,.nf-foot{padding:24px clamp(22px,5.15vw,100px);display:flex;align-items:center;justify-content:space-between;gap:18px;border-bottom:1px solid #33342f}
.nf-foot{border-top:1px solid #33342f;border-bottom:0;font-size:13px;color:#b8b9b0;flex-wrap:wrap}
.nf-brand{font:700 21px/1 Instrument,Arial,sans-serif;letter-spacing:-.034em;text-transform:uppercase;display:inline-flex;align-items:center;gap:9px}
.nf-brand svg{width:47px}
.nf .mono{font-family:Jet,monospace;font-size:11px;letter-spacing:.055em;text-transform:uppercase;color:#c9cbc2}
.nf-body{padding:clamp(60px,10vw,140px) clamp(22px,5.15vw,100px);display:flex;flex-direction:column;justify-content:center;gap:28px;max-width:1500px}
.nf h1{font:580 clamp(40px,7.5vw,116px)/1.02 Instrument,Arial,sans-serif;letter-spacing:-.05em;margin:0;max-width:14ch}
.nf p{font-size:clamp(17px,1.7vw,23px);color:#bcbdb8;max-width:46ch;margin:0}
.nf-actions{display:flex;flex-wrap:wrap;align-items:center;gap:18px 28px;margin-top:16px}
.nf-btn{display:inline-flex;align-items:center;gap:24px;min-height:51px;padding:14px 22px;border-radius:4px;background:#ff5315;color:#10110e!important;font:550 15px/1.3 Geist,Arial,sans-serif;letter-spacing:-.02em}
.nf-link{display:inline-flex;align-items:center;gap:10px;font-size:15px;font-weight:550;min-height:40px;color:#fbfbfa}
.nf a:hover{text-decoration:underline;text-underline-offset:5px}
.nf a:focus-visible{outline:3px solid #ff9a70;outline-offset:4px}
@media(max-width:620px){.nf-brand{font-size:16px;gap:6px}.nf-brand svg{width:36px}.nf-foot{gap:10px}.nf-btn{gap:16px;padding:13px 16px;min-height:48px}}
`;
export default function NotFound() {
  return (
    <>
      <style dangerouslySetInnerHTML={{ __html: css }} />
      <div className="nf">
        <div className="nf-bar">
          <a className="nf-brand" href="/">
            <svg viewBox="0 0 60 34" fill="currentColor" aria-hidden="true">
              <path d="M34.8 2H14.1a9.4 9.4 0 0 0 0 18.8h7a1.9 1.9 0 0 1 0 3.8H5L0 32h21.6a9.4 9.4 0 0 0 0-18.8h-7a1.9 1.9 0 0 1 0-3.8h15.2z" />
              <path d="M60 2H42.2a9.4 9.4 0 0 0 0 18.8H46a1.9 1.9 0 0 1 0 3.8H33.5A12.7 12.7 0 0 1 29.8 32h16.6a9.4 9.4 0 0 0 0-18.8h-3.7a1.9 1.9 0 0 1 0-3.8H55z" />
            </svg>
            SS Code Hub
          </a>
          <a className="mono" href="/">
            Home
          </a>
        </div>
        <main className="nf-body">
          <span className="mono">404 / Page not found</span>
          <h1>That page isn’t here.</h1>
          <p>The link may have changed. Browse the studio directory or return home.</p>
          <div className="nf-actions">
            <a className="nf-btn" href="/explore">
              Browse all pages →
            </a>
            <a className="nf-link" href="/">
              Return home
            </a>
          </div>
        </main>
        <div className="nf-foot">
          <span>© SS Code Hub</span>
          <span>Chhatrapati Sambhajinagar, Maharashtra, India</span>
        </div>
      </div>
    </>
  );
}
