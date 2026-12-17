import React, { useEffect, useState } from 'react';
import { LOCATIONS_DATA, type ProjectSlideItem } from '../../data/locationsData';
import { FOOTER_DATA } from '../../data/navigation';
import { ActionButton } from '../common/Button';
import { Icon3D } from '../common/Icon3D';
import { Tilt3DCard } from '../common/Tilt3DCard';
import { ProjectScrollStack } from './ProjectScrollStack';

export function LocationsSection() {
  const [selectedProject, setSelectedProject] = useState<ProjectSlideItem | null>(null);

  useEffect(() => {
    const onOpenProject = (e: Event) => {
      const custom = e as CustomEvent<{ id?: string }>;
      const id = custom.detail?.id;
      if (!id) return;
      const found = LOCATIONS_DATA.items.find((p) => p.id === id);
      if (found) setSelectedProject(found);
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setSelectedProject(null);
    };
    window.addEventListener('open:project', onOpenProject);
    window.addEventListener('keydown', onKeyDown);
    return () => {
      window.removeEventListener('open:project', onOpenProject);
      window.removeEventListener('keydown', onKeyDown);
    };
  }, []);

  return (
    <section id="projects" className="b-locations_about" data-color="white">
      <ProjectScrollStack
        projects={LOCATIONS_DATA.items}
        githubHref={LOCATIONS_DATA.viewAllHref}
        onOpen={setSelectedProject}
      />

      <aside
        className={`c-drawer ${selectedProject ? 'is-open' : ''}`.trim()}
        aria-hidden={!selectedProject}
        aria-label="Project details"
      >
        <div className="c-drawer__overlay" onClick={() => setSelectedProject(null)} />
        <div className="c-drawer__content">
          {selectedProject && (
            <div className="c-drawer__holder proj3d-drawer bg-white text-black justify-between p-[2rem] overflow-y-auto">
              <div>
                <div className="flex items-center justify-between pb-[2rem] border-b border-black/10">
                  <span className="ibm-plex upper text-[1.1rem] inline-flex items-center gap-[0.6rem]">
                    <span
                      className="inline-block h-[0.6rem] w-[0.6rem] rounded-full"
                      style={{ backgroundColor: selectedProject.divisionColor }}
                    />
                    <span>
                      {selectedProject.company} · {selectedProject.division}
                    </span>
                  </span>
                  <button
                    type="button"
                    onClick={() => setSelectedProject(null)}
                    aria-label="Close project details"
                    className="c-button__icon__solid--black"
                  >
                    ✕
                  </button>
                </div>

                <div className="flex items-start gap-[1.4rem] mt-[2.4rem]">
                  <Icon3D
                    name={selectedProject.icon}
                    accent={selectedProject.divisionColor}
                    size="lg"
                    theme="light"
                    float
                  />
                  <div>
                    <h3 className="art-db text-[3.4rem] leading-[3.74rem] tracking-[-0.068rem]">
                      {selectedProject.title}
                    </h3>
                    <p className="ibm-plex upper text-[1.05rem] text-black/50 mt-[0.4rem]">
                      {selectedProject.subtitle}
                    </p>
                  </div>
                </div>

                <Tilt3DCard
                  maxRotateX={5}
                  maxRotateY={7}
                  liftZ={8}
                  accent={selectedProject.divisionColor}
                  className="proj3d-drawer__panel"
                  sceneClassName="mt-[2rem]"
                >
                  <p
                    className="ibm-plex upper text-[1rem] mb-[0.5rem]"
                    style={{ color: selectedProject.divisionColor }}
                  >
                    Architecture &amp; Scope
                  </p>
                  <p className="art-m text-[1.45rem] leading-[2.05rem] text-black/80 u-3d-mid">
                    {selectedProject.architectureNote}
                  </p>
                </Tilt3DCard>

                <div className="flex flex-wrap gap-[0.6rem] mt-[1.8rem]">
                  {selectedProject.techStack.map((tag) => (
                    <span
                      key={tag}
                      className="ibm-plex upper text-[1.1rem] bg-[#f0f0ee] text-black px-[1rem] py-[0.5rem] rounded-[0.4rem]"
                    >
                      {tag}
                    </span>
                  ))}
                </div>

                <div className="flex flex-col gap-[1.4rem] mt-[2.4rem]">
                  {selectedProject.highlights.map((item, idx) => (
                    <Tilt3DCard
                      key={idx}
                      maxRotateX={4}
                      maxRotateY={6}
                      liftZ={6}
                      accent={selectedProject.divisionColor}
                      className="proj3d-drawer__deliverable"
                    >
                      <div className="flex items-center gap-[0.8rem] mb-[0.7rem] u-3d-mid">
                        <Icon3D
                          name="check"
                          accent={selectedProject.divisionColor}
                          size="sm"
                          theme="light"
                        />
                        <p className="ibm-plex upper text-[1.05rem] text-black/50">
                          0{idx + 1} · Key Deliverable
                        </p>
                      </div>
                      <p className="art-m text-[1.55rem] leading-[2.15rem] text-black u-3d-front">
                        {item}
                      </p>
                    </Tilt3DCard>
                  ))}
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-[1rem] pt-[2.4rem] mt-[2.4rem] border-t border-black/10">
                <ActionButton
                  label="DISCUSS PROJECT"
                  href="#contact"
                  variant="solid-black"
                  onClick={() => setSelectedProject(null)}
                />
                <ActionButton
                  label="GITHUB"
                  href={FOOTER_DATA.githubUrl}
                  variant="solid-grey"
                  external
                />
              </div>
            </div>
          )}
        </div>
      </aside>
    </section>
  );
}
