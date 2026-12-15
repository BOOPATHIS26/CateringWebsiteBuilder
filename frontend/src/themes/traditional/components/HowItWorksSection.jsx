import { content } from '../../../businessConfig.js'
import Reveal from './Reveal.jsx'

export default function HowItWorksSection() {
  return (
    <section className="section section--paper" id="how">
      <div className="container">
        <div className="text-center mb-5 reveal in"><span className="eyebrow eyebrow--center">How it works</span><h2 className="display-heading">From first enquiry <em>to your celebration</em></h2></div>
        <div className="steps">{content.booking.steps.map(([title, text], index) => <Reveal as="article" className={`step reveal--d${index}`} key={title}><span className="step__num">0{index + 1}</span><h3 className="step__title">{title}</h3><p className="step__text">{text}</p></Reveal>)}</div>
      </div>
    </section>
  )
}
