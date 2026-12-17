import React, { useLayoutEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { FOOTER_DATA } from '../../data/navigation';
import { ActionButton, DiagonalArrowIcon } from '../common/Button';
import { SectionTitle } from '../common/SectionTitle';
import { Icon3D } from '../common/Icon3D';
import { ConnectStickerTrail } from '../common/ConnectStickerTrail';

gsap.registerPlugin(ScrollTrigger);

export function ContactSection() {
  const sectionRef = useRef<HTMLElement>(null);

  useLayoutEffect(() => {
    const section = sectionRef.current;
    if (!section) return;

    const ctx = gsap.context(() => {
      if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
      const items = gsap.utils.toArray<HTMLElement>('.contact-3d-reveal', section);
      if (!items.length) return;

      gsap.fromTo(
        items,
        { opacity: 0, y: 28, rotateX: 8 },
        {
          opacity: 1,
          y: 0,
          rotateX: 0,
          duration: 0.78,
          stagger: 0.09,
          ease: 'power3.out',
          clearProps: 'transform,opacity',
          scrollTrigger: {
            trigger: section,
            start: 'top 76%',
            once: true,
          },
        }
      );
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  return (
    <section
      ref={sectionRef}
      id="contact"
      className="b-contact bg-white black"
      data-color="black"
    >
      <ConnectStickerTrail className="b-contact__trail">
        <div className="wrapper">
          <SectionTitle
            eyebrow="CONTACT"
            lead="Open to roles, freelance builds, and"
            accent="product collaborations."
            className="mb-[4rem] sm:mb-[5.5rem]"
          />

          <div className="b-contact__cta contact-3d-reveal">
            <h2 className="b-contact__cta-heading art-r">Let&apos;s Connect!</h2>
            <p className="b-contact__cta-copy art-m">
              Move around — then reach out. Prefer email for briefs, phone for quick chats.
            </p>
          </div>

          <div className="b-contact__body">
            <div className="b-contact__aside contact-3d-reveal">
              <p className="b-contact__aside__label ibm-plex upper o4">Direct line</p>
              <p className="b-contact__aside__copy art-db">
                Prefer email for project briefs and phone for quick conversations. Profiles stay
                updated with recent ships and experiments.
              </p>
              <div className="b-contact__aside__actions">
                <ActionButton
                  label="LINKEDIN PROFILE"
                  href={FOOTER_DATA.linkedinUrl}
                  variant="solid-black"
                  external
                />
                <ActionButton
                  label="GITHUB"
                  href={FOOTER_DATA.githubUrl}
                  variant="solid-grey"
                  external
                />
              </div>
            </div>

            <div className="b-contact__channels">
              <a
                href={`mailto:${FOOTER_DATA.emailAddress}`}
                className="b-contact__channel contact-3d-reveal"
              >
                <div className="b-contact__channel__icon">
                  <Icon3D name="email" accent="#e85515" size="sm" theme="light" />
                </div>
                <div className="b-contact__channel__body">
                  <span className="b-contact__channel__label ibm-plex upper">
                    {FOOTER_DATA.emailLabel}
                  </span>
                  <span className="b-contact__channel__value art-db">
                    {FOOTER_DATA.emailAddress}
                  </span>
                </div>
                <span className="b-contact__channel__arrow" aria-hidden="true">
                  <DiagonalArrowIcon />
                </span>
              </a>

              <a
                href={`tel:${FOOTER_DATA.phoneNumber}`}
                className="b-contact__channel contact-3d-reveal"
              >
                <div className="b-contact__channel__icon">
                  <Icon3D name="phone" accent="#00a1ff" size="sm" theme="light" />
                </div>
                <div className="b-contact__channel__body">
                  <span className="b-contact__channel__label ibm-plex upper">
                    {FOOTER_DATA.phoneLabel}
                  </span>
                  <span className="b-contact__channel__value art-db">{FOOTER_DATA.phoneNumber}</span>
                </div>
                <span className="b-contact__channel__arrow" aria-hidden="true">
                  <DiagonalArrowIcon />
                </span>
              </a>

              <div className="b-contact__socials contact-3d-reveal">
                <a
                  href={FOOTER_DATA.linkedinUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="b-contact__social"
                  aria-label="LinkedIn Profile — Dinesh Tunguturi"
                  title="LinkedIn Profile"
                >
                  <Icon3D name="linkedin" accent="#00a1ff" size="sm" theme="light" />
                  <span className="ibm-plex upper">LinkedIn</span>
                </a>
                <a
                  href={FOOTER_DATA.githubUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="b-contact__social"
                  aria-label="GitHub Profile — Dinesh Tunguturi"
                  title="GitHub"
                >
                  <Icon3D name="github" accent="#111111" size="sm" theme="light" />
                  <span className="ibm-plex upper">GitHub</span>
                </a>
              </div>
            </div>
          </div>
        </div>
      </ConnectStickerTrail>
    </section>
  );
}
