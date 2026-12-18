import { useState, type FormEvent } from 'react';
import { FOOTER_DATA } from '../../data/navigation';
import { SectionTitle } from '../common/SectionTitle';
import { ConnectStickerTrail } from '../common/ConnectStickerTrail';

const FLOATERS = [
  { variant: 'cyan', top: '1.2rem', left: '4%', rot: '-8deg', delay: '0s' },
  { variant: 'orange', top: '2.2rem', right: '6%', rot: '7deg', delay: '0.4s' },
  { variant: 'pink', bottom: '1.4rem', left: '8%', rot: '-4deg', delay: '1.1s' },
  { variant: 'teal', bottom: '2.2rem', right: '5%', rot: '6deg', delay: '0.7s' },
  { variant: 'blue', top: '42%', left: '0%', rot: '5deg', delay: '0.8s' },
  { variant: 'orange', top: '48%', right: '0%', rot: '-6deg', delay: '0.2s' },
] as const;

export function ContactSection() {
  const [email, setEmail] = useState('');
  const [sent, setSent] = useState(false);

  const onSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const value = email.trim();
    if (!value) return;
    setSent(true);
    window.location.href = `mailto:${FOOTER_DATA.emailAddress}?subject=${encodeURIComponent('Portfolio connect')}&body=${encodeURIComponent(`Please reach me at ${value}`)}`;
  };

  return (
    <section id="contact" className="b-contact bg-white black" data-color="black">
      <ConnectStickerTrail className="b-contact__trail">
        <div className="wrapper">
          <SectionTitle
            eyebrow="CONTACT"
            lead="Open to roles, freelance builds, and"
            accent="product collaborations."
            align="center"
            className="mb-[3rem] sm:mb-[4rem]"
          />

          <div className="b-contact__stage">
            {FLOATERS.map((item, index) => (
              <span
                key={`${item.variant}-${index}`}
                className={`b-contact__floater b-contact__floater--${item.variant}`}
                style={{
                  top: 'top' in item ? item.top : undefined,
                  bottom: 'bottom' in item ? item.bottom : undefined,
                  left: 'left' in item ? item.left : undefined,
                  right: 'right' in item ? item.right : undefined,
                  ['--rot' as string]: item.rot,
                  animationDelay: item.delay,
                }}
                aria-hidden="true"
              >
                CONNECT
              </span>
            ))}

            <form className="b-contact__email" onSubmit={onSubmit}>
              <label className="b-contact__email-label ibm-plex upper" htmlFor="contact-email">
                Your email
              </label>
              <div className="b-contact__email-row">
                <input
                  id="contact-email"
                  className="b-contact__email-input art-m"
                  type="email"
                  name="email"
                  inputMode="email"
                  autoComplete="email"
                  required
                  placeholder="you@email.com"
                  value={email}
                  onChange={(event) => {
                    setEmail(event.target.value);
                    if (sent) setSent(false);
                  }}
                />
                <button className="b-contact__email-submit ibm-plex upper" type="submit">
                  Connect
                </button>
              </div>
              <p className="b-contact__email-note art-m" role="status">
                {sent
                  ? 'Your mail app should open with this address.'
                  : 'Move around the CONNECT stickers, then send your email.'}
              </p>
            </form>
          </div>
        </div>
      </ConnectStickerTrail>
    </section>
  );
}
