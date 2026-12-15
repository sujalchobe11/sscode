import type { ReactNode } from 'react';
import Header from '@/ui/header';
import Footer from '@/ui/footer';
import '../globals.css';
import '@/ui/chrome.css';

export default function SiteLayout({ children }: { children: ReactNode }) {
  return (
    <div className="page-body">
      <a className="skip" href="#main">
        Skip to content
      </a>
      <Header />
      <main id="main">{children}</main>
      <Footer />
    </div>
  );
}
