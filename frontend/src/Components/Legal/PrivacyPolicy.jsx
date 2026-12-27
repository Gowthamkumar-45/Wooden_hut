import React, { useEffect } from 'react';
import { SITE_CONTENT } from '../../constants/content';
import { CURRENT_SITE } from '../../constants/sites';
import './LegalPage.css';

const branch = SITE_CONTENT.locations[0];

// Branches whose WhatsApp Business number is connected to our customer
// records through ASKEVA (see whatsappCapturedByWebhook in sites.js and
// WhatsAppWebhookView in the backend). For those, every message and call to
// the number is saved with the sender's WhatsApp name and phone number, so
// the policy has to say so. Today that's Marutham's Coimbatore number.
const WA_CAPTURED = !!branch.whatsappCapturedByWebhook;

// "919600913011" -> "+91 96009 13011"
const prettyWhatsApp = (n = '') =>
  n.length === 12 && n.startsWith('91') ? `+91 ${n.slice(2, 7)} ${n.slice(7)}` : `+${n}`;

// Bump the date whenever a storefront's own wording changes.
const LAST_UPDATED = WA_CAPTURED ? 'December 28, 2026' : 'December 25, 2026';

const SECTIONS = [
  { id: 'info-we-collect', title: 'Information We Collect' },
  { id: 'how-we-use', title: 'How We Use Your Information' },
  { id: 'whatsapp', title: 'WhatsApp & Phone Communication' },
  { id: 'cookies', title: 'Cookies & Local Storage' },
  { id: 'sharing', title: 'Sharing of Information' },
  { id: 'security', title: 'Data Security' },
  { id: 'retention', title: 'Data Retention' },
  { id: 'rights', title: 'Your Rights' },
  { id: 'children', title: "Children's Privacy" },
  { id: 'changes', title: 'Changes to This Policy' },
  { id: 'contact', title: 'Contact Us' },
];

const PrivacyPolicy = () => {
  useEffect(() => { window.scrollTo(0, 0); }, []);

  return (
    <div className="legal-page">
      <section className="legal-hero">
        <span className="legal-eyebrow">Legal</span>
        <h1>Privacy Policy</h1>
        <p className="legal-updated">Last updated: {LAST_UPDATED}</p>
      </section>

      <div className="legal-body">
        <aside className="legal-toc">
          <h4>On This Page</h4>
          <ul>
            {SECTIONS.map((s) => (
              <li key={s.id}><a href={`#${s.id}`}>{s.title}</a></li>
            ))}
          </ul>
        </aside>

        <article className="legal-content">
          <p className="legal-intro">
            {SITE_CONTENT.brand.fullName} ("we") respects your privacy.
            This Privacy Policy explains what information we collect when you visit our website or
            get in touch with us, how we use it, and the choices you have. By using this website, you
            agree to the practices described here.
          </p>

          <section id="info-we-collect" className="legal-section">
            <h2>1. Information We Collect</h2>
            <p>We only collect information that you choose to share with us, or that helps us understand how visitors use our website:</p>
            <h3>Information you provide</h3>
            <ul>
              {CURRENT_SITE.id === 'marutham' ? (
                <li><strong>Enquiry form:</strong> name, phone number, email address (optional), what you're looking for, and the message you send us.</li>
              ) : (
                <li><strong>Enquiry forms:</strong> name, phone number, email address, the branch you're closest to, and the message you send us.</li>
              )}
              <li><strong>Product reviews:</strong> name, email address, phone number, and the review or rating you submit for a product. Reviews are checked by our team before they appear publicly.</li>
              {WA_CAPTURED ? (
                <>
                  <li><strong>WhatsApp messages and calls:</strong> our WhatsApp Business number ({prettyWhatsApp(branch.whatsapp)}) is connected to our customer records. When you message or call us on WhatsApp, we automatically save your WhatsApp profile name, your phone number, the date and time, and the text of your message — or, for a call, a note that you called. Photos, voice notes and other attachments are noted by type only (for example "image message"); we do not keep the file itself. Our team uses this to reply to you and follow up on your requirement.</li>
                  <li><strong>"Call" button:</strong> when you tap "Call" on our website, we only note that a call was started — not your name or number — so we can count enquiries.</li>
                </>
              ) : (
                <li><strong>WhatsApp / phone contact:</strong> when you use a "Contact Us" or "Message Us" button, we note which product you were interested in and which branch you chose to reach, so our team can follow up. We do not see or store the content of the conversation itself — that happens inside WhatsApp, governed by WhatsApp's own privacy policy.</li>
              )}
            </ul>
            <h3>Information collected automatically</h3>
            <ul>
              <li><strong>Basic visit analytics:</strong> we record the page you visited and a one-way, anonymized (hashed) version of your IP address, purely to understand traffic to our site. This hashed value cannot be reversed to identify you or your actual IP address.</li>
              <li><strong>Analytics and advertising cookies:</strong> through Google Tag Manager, we use tools such as Google Analytics and Google Ads, which set cookies and collect information like the pages you view, your device and browser type, your approximate location, and the website or ad that brought you to us. See <a href="#cookies">Cookies & Local Storage</a> below.</li>
            </ul>
          </section>

          <section id="how-we-use" className="legal-section">
            <h2>2. How We Use Your Information</h2>
            <p>We use the information we collect to:</p>
            <ul>
              <li>Respond to your enquiries and follow up on product interest;</li>
              <li>Connect you with our {SITE_CONTENT.locations[0].branchName} team for your requirement;</li>
              <li>Review and publish customer testimonials, with your name as submitted;</li>
              <li>Understand which pages and products are most useful to visitors, so we can improve the website;</li>
              <li>Measure how well our online advertising works;</li>
              <li>Meet legal or regulatory obligations where applicable.</li>
            </ul>
            <p>We do not sell, rent, or trade your personal information to third parties.</p>
          </section>

          <section id="whatsapp" className="legal-section">
            <h2>3. WhatsApp & Phone Communication</h2>
            {WA_CAPTURED ? (
              <>
                <p>
                  Our website is a catalogue and enquiry platform — we do not process payments or take
                  orders directly through it. When you click "Contact Us" or "Message Us," we open a
                  WhatsApp chat with our {branch.branchName} team, with a pre-filled message.
                </p>
                <p>
                  Our WhatsApp Business number runs on Meta's WhatsApp Business Platform through
                  ASKEVA, our WhatsApp Business service provider. Messages and calls you send to that
                  number pass through WhatsApp (Meta) and ASKEVA, and the details listed in section 1 are
                  saved in our customer records so our team can respond. WhatsApp's own handling of your
                  messages is governed by WhatsApp's privacy policy. Ordinary phone calls to{' '}
                  {branch.phone} are not recorded by our website.
                </p>
              </>
            ) : (
            <p>
              Our website is a catalogue and enquiry platform — we do not process payments or take
              orders directly through it. When you click "Contact Us" or "Message Us," we open a
              WhatsApp chat (or a phone call) with the branch you selected, with a pre-filled message.
              Anything you send from that point on is a direct conversation between you and our branch
              team over WhatsApp or phone, subject to WhatsApp's/your telecom provider's own privacy
              practices, not ours.
            </p>
            )}
          </section>

          <section id="cookies" className="legal-section">
            <h2>4. Cookies & Local Storage</h2>
            <p>
              Our website uses Google Tag Manager to load analytics and advertising tools, such as
              Google Analytics and Google Ads. These tools set cookies in your browser to help us
              understand how visitors find and use our site, and to measure how well our ads work. You
              can block or delete cookies at any time from your browser settings, and you can opt out of
              Google Analytics with Google's{' '}
              <a href="https://tools.google.com/dlpage/gaoptout" target="_blank" rel="noopener noreferrer">opt-out browser add-on</a>.
            </p>
            <p>
              Our website also stores a small amount of data
              in your browser's local storage purely to make the site feel faster — for example, caching
              the product list you last viewed so it loads instantly on your next visit. This data stays
              on your own device, is not sent to us, and can be cleared at any time from your browser
              settings.
            </p>
          </section>

          <section id="sharing" className="legal-section">
            <h2>5. Sharing of Information</h2>
            <p>We only share information where necessary to run our website and business:</p>
            <ul>
              <li><strong>Our branch team</strong> ({SITE_CONTENT.locations[0].branchName}) — to respond to your enquiries;</li>
              <li><strong>Service providers</strong> who host our website and database, and who are bound to keep it confidential;</li>
              {WA_CAPTURED && (
                <li><strong>ASKEVA and WhatsApp (Meta)</strong> — to carry WhatsApp messages and calls between you and our team, as described in section 3; subject to their own privacy policies;</li>
              )}
              <li><strong>Google Maps</strong> — our Contact and Home pages embed a Google Map to show our branch locations; this is subject to Google's own privacy policy;</li>
              <li><strong>Google Analytics and Google Ads</strong> — the analytics and advertising tools described in section 4 send visit information to Google, subject to Google's own privacy policy;</li>
              <li>Where required by law, court order, or to protect our legal rights.</li>
            </ul>
          </section>

          <section id="security" className="legal-section">
            <h2>6. Data Security</h2>
            <p>
              We take reasonable technical and organizational measures to protect the information you
              share with us, including restricting access to our admin systems to authorized staff only.
              No method of transmission or storage over the internet is completely secure, and while we
              work to protect your information, we cannot guarantee absolute security.
            </p>
          </section>

          <section id="retention" className="legal-section">
            <h2>7. Data Retention</h2>
            <p>
              We keep enquiry, contact, and review information for as long as needed to respond to you
              and maintain our business records, or until you ask us to delete it, whichever comes first.
            </p>
          </section>

          <section id="rights" className="legal-section">
            <h2>8. Your Rights</h2>
            <p>You can, at any time, ask us to:</p>
            <ul>
              <li>Tell you what personal information we hold about you;</li>
              <li>Correct inaccurate information;</li>
              <li>Delete your information from our records, including submitted reviews;</li>
              <li>Stop contacting you about your enquiry.</li>
            </ul>
            <p>To exercise any of these, reach out using the contact details below.</p>
          </section>

          <section id="children" className="legal-section">
            <h2>9. Children's Privacy</h2>
            <p>
              Our website and products are intended for adults making furniture purchasing decisions.
              We do not knowingly collect personal information from children.
            </p>
          </section>

          <section id="changes" className="legal-section">
            <h2>10. Changes to This Policy</h2>
            <p>
              We may update this Privacy Policy from time to time to reflect changes in our practices.
              The "Last updated" date at the top of this page will always reflect the most recent
              revision. We encourage you to review it periodically.
            </p>
          </section>

          <section id="contact" className="legal-section">
            <h2>11. Contact Us</h2>
            <p>If you have any questions about this Privacy Policy or how we handle your information, reach out to us:</p>
            <div className="legal-contact-box">
              {SITE_CONTENT.contact.emails.map((email) => (
                <p key={email}><strong>Email:</strong> {email}</p>
              ))}
              {SITE_CONTENT.contact.phones.map((phone) => (
                <p key={phone}><strong>Phone:</strong> {phone}</p>
              ))}
              {SITE_CONTENT.locations.map((loc) => (
                <p key={loc.id}><strong>{loc.branchName}:</strong> {loc.address1} {loc.address2} {loc.cityZip}</p>
              ))}
            </div>
          </section>
        </article>
      </div>
    </div>
  );
};

export default PrivacyPolicy;
