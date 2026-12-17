import { HEADER_NAV_ITEMS } from '../../data/navigation';
import { MotiveMarkSvg, MotiveWordmarkSvg } from '../common/MotiveLogo';
import { ActionButton } from '../common/Button';
import { NavSwooshLink } from '../common/NavSwooshLink';

interface HeaderProps {
  theme: 'white' | 'black';
  isScrolled: boolean;
  onOpenSearch: () => void;
  onOpenMobileMenu: () => void;
  footerLogoRef?: React.RefObject<SVGSVGElement | null>;
  headerWordmarkRef?: React.RefObject<SVGSVGElement | null>;
}

export function Header({
  theme,
  isScrolled,
  onOpenSearch,
  onOpenMobileMenu,
  headerWordmarkRef,
}: HeaderProps) {
  return (
    <header
      className={`header ${isScrolled ? 'scroll' : ''}`.trim()}
      data-color={theme}
    >
      <div className="wrapper">
        <a href="#top" className="header__logo art-m" aria-label="Dinesh Tunguturi Home">
          <span className="header__logo__mark">
            <MotiveMarkSvg />
          </span>
          <span className="header__logo__text">
            <MotiveWordmarkSvg svgRef={headerWordmarkRef} />
          </span>
        </a>

        <nav className="header__nav" aria-label="Main navigation">
          <ul className="header__nav__list">
            {HEADER_NAV_ITEMS.map((item) => (
              <li key={item.id} className="header__nav__li">
                <NavSwooshLink label={item.label} href={item.href} />
              </li>
            ))}
          </ul>
        </nav>

        <div className="header__actions">
          <button
            type="button"
            className="header__actions__search art-db"
            onClick={onOpenSearch}
            data-drawer-trigger="search"
          >
            <span className="c-button__label">Search</span>
          </button>

          <ActionButton
            label="RESUME"
            href="/resume.pdf"
            download="Dinesh_Tunguturi_Resume.pdf"
            variant="solid-grey"
            className="header__actions__resume"
            ariaLabel="Download resume PDF"
          />

          <ActionButton
            label="CONTACT ME"
            href="#contact"
            variant={theme === 'white' ? 'solid-white' : 'solid-black'}
            className="header__actions__button"
          />

          <button
            type="button"
            className={`${
              theme === 'white' ? 'c-button__icon__solid--white' : 'c-button__icon__solid--black'
            } header__actions__burger`}
            aria-label="Open mobile menu"
            onClick={onOpenMobileMenu}
            data-drawer-trigger="mobile_nav"
          >
            <svg
              aria-hidden="true"
              focusable="false"
              viewBox="0 0 12 11"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
              style={{ width: '1.2rem', height: '1.1rem' }}
            >
              <path d="M0 1H12M0 5.5H12M0 10H12" stroke="currentColor" strokeWidth="1.4" />
            </svg>
          </button>
        </div>
      </div>
    </header>
  );
}
