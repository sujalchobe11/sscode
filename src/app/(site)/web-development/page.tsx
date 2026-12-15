import { ArrowLeft, Globe } from 'lucide-react';
import { meta, local } from '@/lib/directory';
import { Dot, Fold, Kicker, More, Start } from '@/ui/common';
import { Layers, Transfer } from './lab';
import './web.css';

export const metadata = meta('/web-development', 'Custom web development in Maharashtra');
export default function Web() {
  return (
    <>
      <section className="web-hero">
        <div className="wrap web-layout">
          <div className="web-pitch">
            <a className="mono" href="/services">
              <ArrowLeft size={15} /> Services <span>/</span> <Globe size={15} /> Web
            </a>
            <h1>
              Web
              <br />
              development
              <Dot />
            </h1>
            <p className="deck">
              Fast, custom websites that help people find your business and get in touch. Built by hand, from
              the first HTML tag to the final deployment.
            </p>
            <div className="actions">
              <Start service="Web development">Start a web project</Start>
              <More href="/web-breakdown">See plan details</More>
            </div>
          </div>
          <Layers />
        </div>
      </section>
      <Transfer />
      <section className="wrap space web-requirements">
        <div>
          <Kicker>Project scope</Kicker>
          <h2>A site you own.</h2>
          <p>
            We use semantic HTML, CSS and JavaScript for content-led sites, and React for complex product
            flows. You get a preview to test before release and the source at handover.
          </p>
          <More href="/plans">Compare web plans</More>
        </div>
        <div>
          <Fold title="How will customers find us?" open>
            We write descriptive page titles, use semantic headings and submit a sitemap. ProfessionalService,
            FAQPage and breadcrumb structured data tell search engines how the content fits together. Open
            Graph metadata controls link previews.
          </Fold>
          <Fold title="Can we take payments or offer sign-in?">
            Yes. Depending on scope, we can add Google sign-in through Firebase Authentication, connect
            Razorpay and integrate existing services through REST APIs. Firestore stores shared records such
            as bookings.
          </Fold>
          <Fold title="How fast will it be?">
            Our target is a sub-second load on a typical mobile connection and a Lighthouse performance score
            above 90. Images, embeds and third-party scripts all affect the result. We check the actual build
            on mobile before launch.
          </Fold>
          <Fold title="What does hosting cost?">
            A standard static site can run at ₹0 base cost within Firebase Hosting’s free allocation. A
            domain, a higher traffic allowance or server-side processing may add costs. We separate those in
            the quote.
          </Fold>
          <Fold title="Where do you work?">
            We are based in Chhatrapati Sambhajinagar, close to Shendra MIDC, Waluj and Chikalthana. We also
            deliver remotely across India. <a href={local}>Meet the local studio.</a>
          </Fold>
        </div>
      </section>
    </>
  );
}
