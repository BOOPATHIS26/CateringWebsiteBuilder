import { content } from '../../../businessConfig.js'
export default function StatsSection() {
  const { events, guests, years, reviewRating } = content.statistics
  const stats = [[events, '+', 'Events Catered'], [guests, '+', 'Guests Served'], [years, '', 'Years Catering'], [reviewRating, '★', 'Average Review']]

  return (
    <section className="section section--dark section--tight" id="stats"><div className="container"><div className="stats">{stats.map(([number, suffix, label]) => <div className="stat reveal in" key={label}><div className="stat__num">{number}<span className="suffix">{suffix}</span></div><div className="stat__label">{label}</div></div>)}</div></div></section>
  )
}
