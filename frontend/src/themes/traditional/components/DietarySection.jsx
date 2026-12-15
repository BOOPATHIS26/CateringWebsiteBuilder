import { business, content } from '../../../businessConfig.js'
import Reveal from './Reveal.jsx'

export default function DietarySection() {
  return (
    <section className="section section--paper" id="dietary"><div className="container">
      <div className="text-center mb-5 reveal in">
        <span className="eyebrow eyebrow--center">{business.name}</span>
        <h2 className="display-heading">{content.dietary.heading[0]} <em>{content.dietary.heading[1]}</em></h2>
        <p className="section-lead mx-auto text-center">{content.dietary.intro}</p>
      </div>
      <div className="diet-note">{content.dietary.items.map(([title, text]) => <Reveal className="diet-note__card" key={title}><h3 className="diet-note__title">{title}</h3><p className="diet-note__text">{text}</p></Reveal>)}</div>
    </div></section>
  )
}
