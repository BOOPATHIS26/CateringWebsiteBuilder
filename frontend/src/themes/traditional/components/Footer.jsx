import { business, contact, content, phoneLabel, phoneLink } from '../../../businessConfig.js'

const copyrightYear = new Date().getFullYear()

export default function Footer() {
  return (
    <footer className="footer" id="footer"><div className="container"><div className="row g-4">
      <div className="col-lg-4"><span className="footer__brand">{business.logo ? <img className="brand-lamp" src={business.logo} width="24" height="24" alt="" /> : <span className="brand-mark" aria-hidden="true" />}{business.name}</span><p className="footer__text">{content.about}</p></div>
      <div className="col-6 col-lg-2"><h5>Explore</h5><ul className="footer__links">{[['Services', '/services'], ['Menu', '/menus']].map(([label, href]) => <li key={label}><a href={href}>{label}</a></li>)}</ul></div>
      <div className="col-6 col-lg-2"><h5>Occasions</h5><ul className="footer__links">{[['Weddings', '/services'], ['Corporate', '/services'], ['Private parties', '/services'], ['Get a quote', '/quote']].map(([label, href]) => <li key={label}><a href={href}>{label}</a></li>)}</ul></div>
      <div className="col-lg-4"><h5>Get in touch</h5><ul className="footer__contact"><li><span>{contact.name}</span></li><li><a href={phoneLink}>{phoneLabel}</a></li><li><span>{contact.address}</span></li>
        {contact.email && <li><a href={'mailto:' + contact.email}>{contact.email}</a></li>}
        {contact.whatsapp && <li><a href={'https://wa.me/' + contact.whatsapp.slice(1)}>WhatsApp</a></li>}
        {contact.socialLinks.map(({ label, url }) => <li key={url}><a href={url}>{label}</a></li>)}</ul></div>
      </div><div className="footer__bottom"><span>© {copyrightYear} {business.name}. All rights reserved.</span></div></div></footer>
  )
}
