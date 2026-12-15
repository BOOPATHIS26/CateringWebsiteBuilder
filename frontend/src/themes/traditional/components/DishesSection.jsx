import { content, featuredDishes, imagePath } from '../../../businessConfig.js'
import { useState } from 'react'
import DietTag from './DietTag.jsx'

const filters = [['all', 'All dishes'], ['v', 'Vegetarian'], ['nv', 'Non-vegetarian']]

export default function DishesSection() {
  const [filter, setFilter] = useState('all')

  return (
    <section className="section section--tint" id="dishes">
      <div className="container">
        <div className="text-center mb-5 reveal in">
          <span className="eyebrow eyebrow--center">Our food</span>
          <h2 className="display-heading">{content.dishes.heading[0]} <em>{content.dishes.heading[1]}</em></h2>
          <p className="section-lead mx-auto text-center">{content.dishes.intro}</p>
        </div>
        <div className="filter-bar reveal in" role="group" aria-label="Filter dishes by dietary type">
          {filters.map(([id, label]) => <button className="filter-btn" type="button" key={id} aria-pressed={filter === id} onClick={() => setFilter(id)}>{label}</button>)}
        </div>
        <p className="dietary-legend" aria-label="Dietary label meanings">
          <span><strong>V</strong> Vegetarian</span>
          <span><strong>NV</strong> Non-vegetarian</span>
        </p>
        <div className="dish-grid">
          {featuredDishes.filter((dish) => filter === 'all' || dish.tags.includes(filter)).map(({ id, name, description, image, tags }) => (
            <article className="dish-card reveal in" key={id}>
              <div className="dish-card__media"><img src={imagePath(image)} alt="" width="480" height="360" loading="lazy" /></div>
              <div className="dish-card__body"><h3 className="dish-card__name">{name}</h3><p className="dish-card__desc">{description}</p><div className="dish-card__tags">{tags.map((tag) => <DietTag key={tag} tag={tag} />)}</div></div>
            </article>
          ))}
        </div>
      </div>
    </section>
  )
}
