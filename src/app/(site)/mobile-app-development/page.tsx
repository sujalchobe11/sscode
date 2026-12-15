import { ArrowUpRight, Smartphone } from 'lucide-react';
import { meta } from '@/lib/directory';
import { More, Pic } from '@/ui/common';
import Releases from './releases';
import './mobile.css';

export const metadata = meta('/mobile-app-development', 'Flutter mobile app development for iOS & Android');
export default function Mobile() {
  return (
    <>
      <section className="mobile-stage">
        <Pic id="mobile" eager alt="A hotel listing on two mobile devices" />
        <div className="wrap mobile-over">
          <div className="mobile-line mono">
            <a href="/services">
              <Smartphone size={15} /> Flutter development
            </a>
            <span>Android &nbsp; + &nbsp; iOS</span>
          </div>
          <h1>
            <span>Mobile</span> <span>apps.</span>
          </h1>
          <div className="mobile-line">
            <p>One Dart codebase for two stores. We design, build and publish your Flutter app.</p>
            <a href="/contact?service=Mobile%20app%20development" className="btn">
              Plan an app <ArrowUpRight size={17} />
            </a>
          </div>
        </div>
      </section>
      <div className="wrap mobile-story space">
        <div>
          <p className="mono">An example / Hotel booking</p>
          <h2>From a room search to a reservation.</h2>
          <More href="/showcase#hotel">Explore the Hotel Pro project</More>
        </div>
        <ol>
          {[
            [
              'Find a stay',
              'We prototype the path from search to room details before development. Flutter renders touch interactions on both platforms, targeting a smooth 60 frames per second.',
            ],
            [
              'Check availability',
              'Cloud Firestore keeps room records in sync with the front desk. Cached details stay readable offline. A booking still needs a fresh availability check.',
            ],
            [
              'Confirm the booking',
              'A guest signs in, selects dates and pays. For eligible transactions, Razorpay can process UPI, Google Pay, PhonePe and cards.',
            ],
            [
              'Keep the guest informed',
              'A confirmation notification opens the trip details. Staff manage changes in the admin panel and updates appear on the phone.',
            ],
          ].map(([title, desc], i) => (
            <li key={title}>
              <span className="mono">0{i + 1}</span>
              <h3>{title}</h3>
              <p>{desc}</p>
            </li>
          ))}
        </ol>
      </div>
      <Releases />
    </>
  );
}
