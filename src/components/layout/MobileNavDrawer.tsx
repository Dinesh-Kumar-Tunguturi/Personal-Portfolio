import { useState, useEffect } from 'react';
import {
  HEADER_NAV_ITEMS,
  INDUSTRIES_DROPDOWN,
  SOLUTIONS_DROPDOWN,
  PRODUCTS_DROPDOWN,
  type NavItemConfig,
} from '../../data/navigation';
import { ActionButton, BreadcrumbArrowIcon, DiagonalArrowIcon } from '../common/Button';

interface MobileNavDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  onOpenSearch: () => void;
}

export function MobileNavDrawer({ isOpen, onClose, onOpenSearch }: MobileNavDrawerProps) {
  const [subMenu, setSubMenu] = useState<NavItemConfig['id'] | null>(null);

  useEffect(() => {
    if (!isOpen) setSubMenu(null);
  }, [isOpen]);

  return (
    <aside
      className={`c-drawer header__mobile_nav ${isOpen ? 'is-open' : ''}`.trim()}
      data-drawer="mobile-nav"
      aria-hidden={!isOpen}
    >
      <div className="c-drawer__overlay" onClick={onClose} />
      <div className="c-drawer__content" style={{ width: '100vw', maxWidth: '100vw' }}>
        <div className="c-drawer__holder bg-white text-black relative p-[1.6rem] justify-between">
          <div>
            <div className="flex items-center justify-between pb-[2rem]">
              {subMenu ? (
                <button
                  type="button"
                  onClick={() => setSubMenu(null)}
                  className="ibm-plex upper text-[1.1rem] inline-flex items-center gap-[0.6rem]"
                >
                  <span>←</span>
                  <span>{HEADER_NAV_ITEMS.find((i) => i.id === subMenu)?.label}</span>
                </button>
              ) : (
                <span className="ibm-plex upper text-[1.1rem] inline-flex items-center gap-[0.6rem]">
                  <BreadcrumbArrowIcon />
                  <span>MENU</span>
                </span>
              )}

              <div className="flex items-center gap-[1.4rem]">
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onOpenSearch();
                  }}
                  className="art-db text-[1.5rem]"
                >
                  Search
                </button>
                <button
                  type="button"
                  onClick={onClose}
                  aria-label="Close menu"
                  className="c-button__icon__solid--black"
                >
                  ✕
                </button>
              </div>
            </div>

            {!subMenu ? (
              <ul className="divide-y divide-black/10 border-b border-black/10 mt-[2rem]">
                {HEADER_NAV_ITEMS.map((item) => (
                  <li key={item.id}>
                    {item.hasDropdown ? (
                      <button
                        type="button"
                        onClick={() => setSubMenu(item.id)}
                        className="w-full flex items-center justify-between py-[1.8rem] art-db text-[2.4rem] leading-[2.8rem]"
                      >
                        <span>{item.label}</span>
                        <span className="w-[3rem] h-[2.4rem] rounded-[0.4rem] bg-[#f0f0ee] inline-flex items-center justify-center text-[1.4rem]">
                          →
                        </span>
                      </button>
                    ) : (
                      <a
                        href={item.href}
                        onClick={onClose}
                        className="w-full flex items-center justify-between py-[1.8rem] art-db text-[2.4rem] leading-[2.8rem]"
                      >
                        <span>{item.label}</span>
                        <span className="w-[3rem] h-[2.4rem] rounded-[0.4rem] bg-[#f0f0ee] inline-flex items-center justify-center">
                          <DiagonalArrowIcon />
                        </span>
                      </a>
                    )}
                  </li>
                ))}
              </ul>
            ) : (
              <div className="mt-[1rem] overflow-y-auto max-h-[65dvh] pr-[0.4rem]">
                {subMenu === 'projects' && (
                  <ul className="flex flex-col gap-[1rem]">
                    {INDUSTRIES_DROPDOWN.map((item) => (
                      <li key={item.title}>
                        <a
                          href={item.href}
                          onClick={onClose}
                          className="flex items-center justify-between py-[1rem] border-b border-black/10 art-db text-[1.8rem]"
                        >
                          <span>{item.title}</span>
                          <DiagonalArrowIcon />
                        </a>
                      </li>
                    ))}
                  </ul>
                )}
                {subMenu === 'experience' && (
                  <ul className="flex flex-col gap-[1rem]">
                    {SOLUTIONS_DROPDOWN.map((item) => (
                      <li key={item.title}>
                        <a
                          href={item.href}
                          onClick={onClose}
                          className="flex items-center justify-between py-[1rem] border-b border-black/10 art-db text-[1.8rem]"
                        >
                          <span>{item.title}</span>
                          <DiagonalArrowIcon />
                        </a>
                      </li>
                    ))}
                  </ul>
                )}
                {subMenu === 'skills' && (
                  <div className="flex flex-col gap-[2rem]">
                    {PRODUCTS_DROPDOWN.map((col) => (
                      <div key={col.division}>
                        <p className="art-db text-[2rem] mb-[0.8rem]">{col.division}</p>
                        {col.groups.map((g) => (
                          <div key={g.category} className="mb-[1rem]">
                            <p className="ibm-plex upper text-[1.1rem] text-black/45 mb-[0.4rem]">
                              {g.category}
                            </p>
                            <div className="flex flex-col gap-[0.4rem]">
                              {[...g.products, ...g.services].map((link) => (
                                <a
                                  key={link.title}
                                  href={link.href}
                                  onClick={onClose}
                                  className="art-m text-[1.5rem] text-black/80"
                                >
                                  {link.title}
                                </a>
                              ))}
                            </div>
                          </div>
                        ))}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>

          <div className="pt-[1.6rem] flex flex-col gap-[1rem]">
            <ActionButton
              label="DOWNLOAD RESUME"
              href="/resume.pdf"
              download="Dinesh_Tunguturi_Resume.pdf"
              variant="solid-grey"
              onClick={onClose}
              className="w-full justify-between px-[1.6rem] py-[1.4rem]"
              ariaLabel="Download resume PDF"
            />
            <ActionButton
              label="CONTACT DINESH"
              href="#contact"
              variant="solid-black"
              onClick={onClose}
              className="w-full justify-between px-[1.6rem] py-[1.4rem]"
            />
          </div>
        </div>
      </div>
    </aside>
  );
}
