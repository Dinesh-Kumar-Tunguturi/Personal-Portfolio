import { useState, useEffect, useRef } from 'react';
import { SEARCH_INDEX, POPULAR_PRODUCTS, POPULAR_SERVICES } from '../../data/navigation';
import { DiagonalArrowIcon } from '../common/Button';
import { Icon3D, type Icon3DName } from '../common/Icon3D';

function searchCategoryIcon(category: string): { icon: Icon3DName; accent: string } {
  const c = category.toLowerCase();
  if (c.includes('project')) return { icon: 'stack', accent: '#e85515' };
  if (c.includes('skill')) return { icon: 'code', accent: '#00a1ff' };
  if (c.includes('education')) return { icon: 'graduation', accent: '#ff6824' };
  if (c.includes('experience')) return { icon: 'buildings', accent: '#00ecc5' };
  return { icon: 'compass', accent: '#e85515' };
}

interface SearchDrawerProps {
  isOpen: boolean;
  onClose: () => void;
}

export function SearchDrawer({ isOpen, onClose }: SearchDrawerProps) {
  const [query, setQuery] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (isOpen) {
      const timer = window.setTimeout(() => inputRef.current?.focus(), 120);
      const onKey = (e: KeyboardEvent) => {
        if (e.key === 'Escape') onClose();
      };
      window.addEventListener('keydown', onKey);
      return () => {
        window.clearTimeout(timer);
        window.removeEventListener('keydown', onKey);
      };
    } else {
      setQuery('');
    }
  }, [isOpen, onClose]);

  const trimmed = query.trim().toLowerCase();
  const matches = trimmed
    ? [
        ...SEARCH_INDEX.filter((item) => item.t.toLowerCase().startsWith(trimmed)),
        ...SEARCH_INDEX.filter(
          (item) =>
            !item.t.toLowerCase().startsWith(trimmed) &&
            item.t.toLowerCase().includes(trimmed)
        ),
      ].slice(0, 8)
    : [];

  return (
    <aside
      className={`c-drawer c-search_drawer ${isOpen ? 'is-open' : ''}`.trim()}
      data-drawer="search-drawer"
      aria-hidden={!isOpen}
    >
      <div className="c-drawer__overlay" onClick={onClose} />
      <div className="c-drawer__content">
        <div className="c-drawer__holder bg-white text-black">
          <div className="flex items-center border-b border-black/15 px-[1.6rem] h-[5.8rem] gap-[1.2rem]">
            <svg
              aria-hidden="true"
              viewBox="0 0 16 16"
              fill="none"
              style={{ width: '1.6rem', height: '1.6rem', flexShrink: 0 }}
            >
              <circle cx="7" cy="7" r="5.5" stroke="currentColor" strokeWidth="1.5" />
              <path d="M11.5 11.5L15 15" stroke="currentColor" strokeWidth="1.5" />
            </svg>
            <input
              ref={inputRef}
              id="search-drawer-input"
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search projects, skills, education..."
              className="flex-1 bg-transparent border-0 outline-none art-m text-[1.7rem] text-black placeholder:text-black/40"
            />
            {query && (
              <button
                type="button"
                onClick={() => setQuery('')}
                className="ibm-plex upper text-[1.1rem] text-black/50 hover:text-black"
              >
                CLEAR
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              aria-label="Close search"
              className="c-button__icon__solid--black"
            >
              ✕
            </button>
          </div>

          <div className="flex-1 overflow-y-auto px-[1.6rem] py-[2rem]">
            {trimmed ? (
              <div>
                <p className="ibm-plex upper text-[1.1rem] text-black/45 mb-[1.2rem]">
                  {matches.length} {matches.length === 1 ? 'result' : 'results'}
                </p>
                {matches.length === 0 ? (
                  <p className="art-m text-[1.5rem] text-black/40">No results for "{query}"</p>
                ) : (
                  <ul className="flex flex-col divide-y divide-black/10">
                    {matches.map((item) => {
                      const meta = searchCategoryIcon(item.e);
                      return (
                        <li key={`${item.e}-${item.t}`}>
                          <a
                            href={item.u}
                            onClick={onClose}
                            className="flex items-center justify-between py-[1.2rem] gap-[1.2rem] hover:translate-x-[0.35rem] transition-transform duration-300"
                          >
                            <div className="flex items-center gap-[1.1rem]">
                              <Icon3D name={meta.icon} accent={meta.accent} size="sm" theme="light" />
                              <div>
                                <p className="ibm-plex upper text-[1.1rem] text-black/40 mb-[0.3rem]">
                                  {item.e}
                                </p>
                                <p className="art-db text-[1.7rem] text-black">{item.t}</p>
                              </div>
                            </div>
                            <DiagonalArrowIcon />
                          </a>
                        </li>
                      );
                    })}
                  </ul>
                )}
              </div>
            ) : (
              <div className="flex flex-col gap-[3.2rem]">
                <div>
                  <p className="art-db text-[1.5rem] mb-[1.2rem]">Portfolio Sections</p>
                  <ul className="flex flex-col gap-[0.4rem] text-[1.5rem] text-black/45 art-m">
                    <li><a href="#about" onClick={onClose} className="hover:text-black">About</a></li>
                    <li><a href="#experience" onClick={onClose} className="hover:text-black">Experience — ApplyWizz</a></li>
                    <li><a href="#skills" onClick={onClose} className="hover:text-black">Skills Matrix</a></li>
                    <li><a href="#education" onClick={onClose} className="hover:text-black">Education (MCA &amp; B.Sc)</a></li>
                    <li className="pt-[0.6rem]">
                      <a href="#projects" onClick={onClose} className="art-db text-[1.3rem] text-black inline-flex items-center gap-[0.5rem]">
                        Explore All 6 Projects <DiagonalArrowIcon />
                      </a>
                    </li>
                  </ul>
                </div>

                <div>
                  <p className="art-db text-[1.5rem] mb-[1.2rem]">Core Tech Stack</p>
                  <ul className="flex flex-col gap-[0.4rem] text-[1.5rem] text-black/45 art-m">
                    <li><a href="#skills" onClick={onClose} className="hover:text-black">Python, Django &amp; REST APIs</a></li>
                    <li><a href="#skills" onClick={onClose} className="hover:text-black">React, JavaScript, HTML5 &amp; CSS3</a></li>
                    <li><a href="#skills" onClick={onClose} className="hover:text-black">PostgreSQL, Supabase &amp; MySQL</a></li>
                    <li className="pt-[0.6rem]">
                      <a href="#contact" onClick={onClose} className="art-db text-[1.3rem] text-black inline-flex items-center gap-[0.5rem]">
                        Contact Dinesh <DiagonalArrowIcon />
                      </a>
                    </li>
                  </ul>
                </div>

                <div>
                  <p className="art-db text-[1.5rem] mb-[1.2rem]">Featured Projects</p>
                  <div className="flex gap-[1rem] overflow-x-auto pb-[0.6rem]">
                    {POPULAR_PRODUCTS.slice(0, 4).map((p) => (
                      <a
                        key={p.title}
                        href={p.href}
                        onClick={onClose}
                        className="flex-none w-[16rem]"
                      >
                        <div className="h-[9.3rem] rounded-[0.6rem] overflow-hidden bg-[#f0f0ee] mb-[0.6rem]">
                          <img
                            src={p.image}
                            alt={p.title}
                            data-replica="placeholder"
                            className="w-full h-full object-cover"
                          />
                        </div>
                        <p className="art-db text-[1.3rem] leading-[1.7rem] text-black">{p.title}</p>
                      </a>
                    ))}
                  </div>
                </div>

                <div>
                  <p className="art-db text-[1.5rem] mb-[1.2rem]">Experience &amp; Highlights</p>
                  <div className="flex gap-[1rem] overflow-x-auto pb-[0.6rem]">
                    {POPULAR_SERVICES.slice(0, 4).map((s) => (
                      <a
                        key={s.title}
                        href={s.href}
                        onClick={onClose}
                        className="flex-none w-[16rem]"
                      >
                        <div className="h-[9.3rem] rounded-[0.6rem] overflow-hidden bg-[#f0f0ee] mb-[0.6rem]">
                          <img
                            src={s.image}
                            alt={s.title}
                            data-replica="placeholder"
                            className="w-full h-full object-cover"
                          />
                        </div>
                        <p className="art-db text-[1.3rem] leading-[1.7rem] text-black">{s.title}</p>
                      </a>
                    ))}
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </aside>
  );
}
