import React from 'react';
import { EXPLORE_DATA } from '../../data/locationsData';
import { DiagonalArrowIcon } from '../common/Button';

export function ExploreSection() {
  return (
    <section id="explore" className="b-explore bg-white" data-color="black">
      <div className="wrapper">
        {EXPLORE_DATA.cards.map((card) => (
          <a
            key={card.id}
            href={card.href}
            className={`b-explore__card ${
              card.variant === 'full' ? 'b-explore__card--full' : 'b-explore__card--half'
            }`}
          >
            <div className="b-explore__card__image">
              <picture
                className="mw"
                style={
                  {
                    '--aspect': card.variant === 'full' ? '45.07%' : '65.06%',
                    '--aspectMobile': '112.6%',
                  } as React.CSSProperties
                }
              >
                <img
                  src={card.image}
                  alt={card.imageAlt}
                  data-replica="placeholder"
                />
              </picture>
            </div>

            <h2 className="b-explore__card__heading art-db white">{card.heading}</h2>

            <span className="b-explore__card__button c-button__transparent--black">
              <span className="c-button__label">{card.buttonLabel}</span>
              <DiagonalArrowIcon />
            </span>
          </a>
        ))}
      </div>
    </section>
  );
}
