import { useState } from 'react'
import { AssetImage, ConfigField, Field } from './Fields.jsx'
import { assetSlots, valueAt } from './draft.js'

const text = (label, key, type) => ({ label, key, type })
const styles = { background: 'Background', text: 'Text', accent: 'Accent' }
const fonts = { system: 'System sans', georgia: 'Georgia', arial: 'Arial', trebuchet: 'Trebuchet' }

export function Business({ config, set }) {
  return <div className="fields-grid">
    <ConfigField config={config} set={set} path={['businessConfig', 'name']} label="Business name" maxLength={120} />
    {[['name','Contact name'],['phone','Phone number'],['email','Email address'],['whatsapp','WhatsApp'],['address','Address']].map(([key,label]) =>
      <ConfigField key={key} config={config} set={set} path={['businessConfig', 'contact', key]} label={label}
        help={key === 'phone' || key === 'whatsapp' ? 'Use international format, for example +12025550101.' : undefined} />
    )}
    <div className="full">
      <Rows label="Social links" values={config.businessConfig.contact.socialLinks} onChange={(value) => set(['businessConfig', 'contact', 'socialLinks'], value)}
        empty={{ label: '', url: '' }} fields={[text('Link label', 'label'), text('Website URL', 'url', 'url')]} />
    </div>
  </div>
}

function Rows({ label, values, onChange, empty, fields }) {
  return <section className="stack">
    <div className="row-title"><h3>{label}</h3><button type="button" className="secondary" onClick={() => onChange([...values, structuredClone(empty)])}>Add</button></div>
    {values.map((row, index) => <div className="item fields-grid" key={index}>
      {fields.map(({ label: title, key, type }) => <Field key={key} label={title} type={type} value={row[key]}
        change={(value) => { const all = structuredClone(values); all[index][key] = type === 'number' ? Number(value) : value; onChange(all) }} />)}
      <button type="button" className="text-button" aria-label={'Remove ' + label + ' ' + (index + 1)} onClick={() => onChange(values.filter((_, i) => i !== index))}>Remove</button>
    </div>)}
  </section>
}

const contentGroups = [
  { label:'Homepage', fields:[['Tagline opening','tagline',0],['Tagline emphasis','tagline',1],['Tagline end','tagline',2],['About the business','about'],['Homepage intro','hero','intro'],['Homepage announcement','hero','badge'],['Sourcing label','hero','sourceClaim'],['Sourcing value','hero','sourceValue']] },
  { label:'Menu and dishes', fields:[['Menu heading','menu','heading',0],['Menu heading emphasis','menu','heading',1],['Price heading','menu','priceHeading',0],['Price heading emphasis','menu','priceHeading',1],['Pricing intro','menu','priceIntro'],['Dishes heading','dishes','heading',0],['Dishes heading emphasis','dishes','heading',1],['Dishes intro','dishes','intro']] },
  { label:'Services', fields:[['Services heading','services','heading',0],['Services heading emphasis','services','heading',1],['Services section label','services','eyebrow'],['Services intro','services','intro']] },
  { label:'Dietary information', fields:[['Dietary heading','dietary','heading',0],['Dietary heading emphasis','dietary','heading',1],['Dietary intro','dietary','intro']] },
  { label:'Booking and chat', fields:[['Booking intro','booking','intro'],['Reply policy','booking','reply'],['Pricing policy','booking','pricing'],['Chat greeting','chat','welcome']] },
  ...[['Homepage call to action','homeCta'], ['Menu call to action','menuCta']].map(([label,key])=>({label,fields:[
    ['Section label',key,'eyebrow'],['Heading',key,'heading'],['Emphasis',key,'emphasis'],['Description',key,'text'],
  ]})),
  { label:'Statistics', fields:[['Events served','statistics','events'],['Guests served','statistics','guests'],['Years in business','statistics','years'],['Review rating','statistics','reviewRating'],['Review count','statistics','reviewCount']] },
]

export function Content({ config, set }) {
  const data = config.contentConfig
  return <div className="stack">
    {contentGroups.map(({ label, fields }, index) => <details key={label} open={index === 0 || undefined}>
      <summary>{label}</summary><div className="fields-grid">
        {fields.map(([name, ...path]) => <ConfigField key={name} config={config} set={set} path={['contentConfig', ...path]} label={name} type={/intro|policy|greeting|description|about/i.test(name) ? 'textarea' : 'text'} />)}
      </div>
    </details>)}
    <Rows label="Service listings" values={data.services.items} onChange={(value) => set(['contentConfig', 'services', 'items'], value)}
      empty={{ title: '', text: '', image: '' }} fields={[text('Service title','title'),text('Description','text','textarea')]} />
    {[[data.dietary.items, ['dietary','items'], 'Dietary cards'], [data.booking.steps, ['booking','steps'], 'Booking steps']].map(([items,path,label]) =>
      <Rows key={label} label={label} values={items} onChange={(value) => set(['contentConfig',...path],value)}
        empty={['','']} fields={[text('Heading',0),text('Description',1,'textarea')]} />
    )}
    <Rows label="Chat prompt buttons" values={data.chat.prompts.map((value)=>({value}))}
      onChange={(values)=>set(['contentConfig','chat','prompts'],values.map(({value})=>value))}
      empty={{value:''}} fields={[text('Prompt', 'value')]} />
    <Field label="Complimentary tasting minimum guest count" type="number" min="0" value={data.booking.complimentaryTastingOverGuests}
      change={(value)=>set(['contentConfig','booking','complimentaryTastingOverGuests'],Number(value))} />
  </div>
}

export function Images({ project, config, set, upload, busy }) {
  const slots = assetSlots(config)
  const [index, setIndex] = useState(0)
  const slot = slots[index] ?? slots[0]
  const value = valueAt(config, slot.path)
  const assetId = value?.startsWith('/img/') ? value.slice(5) : ''
  const selected = project.assets.find((asset)=>asset.id === assetId)
  return <div className="stack">
    <label className="field"><span>Image placement</span><select value={index < slots.length ? index : 0} onChange={(event)=>setIndex(Number(event.target.value))}>
      {slots.map(({label},i)=><option key={i} value={i}>{label}</option>)}
    </select></label>
    <div className="image-box">
      {selected ? <AssetImage project={project.id} asset={selected.id} /> : /^https?:\/\//i.test(value) ? <img src={value} alt="Image preview" /> : <p>Theme default image</p>}
    </div>
    <label className="field"><span>Upload or replace image</span><input type="file" accept="image/jpeg,image/png,image/webp" disabled={busy}
      onChange={(event)=>{ const file=event.target.files[0]; event.target.value=''; if(file) upload(file,slot.path) }}/><small>JPEG, PNG or WebP up to 10 MB. Resized and compressed automatically.</small></label>
    <Field label="Image URL" type="text" value={value} change={(next)=>set(slot.path,next)} help="An uploaded image fills this field automatically. Clear it to use the theme default." />
    {project.assets.length>0 && <section><h3>Project image library</h3><div className="asset-grid">
      {project.assets.map((asset)=><button type="button" key={asset.id} className="asset" aria-pressed={asset.id===assetId} onClick={()=>set(slot.path,asset.path)}>
        <AssetImage project={project.id} asset={asset.id}/><span>{Math.max(1,Math.round(asset.bytes/1024))} KB · {asset.id.slice(0,6)}</span>
      </button>)}
    </div></section>}
  </div>
}

export function Menu({ config, set }) {
  const menu = config.menuConfig
  const put = (value) => set(['menuConfig'], value)
  function add() {
    const id = 'dish-' + crypto.randomUUID().slice(0,8)
    put({...menu, dishes:[...menu.dishes,{id,name:'New dish', description:'', image:'', dailyPrice:0,tags:[]}], dailyMenu:[...menu.dailyMenu,id]})
  }
  function remove(id) {
    put({...menu,dishes:menu.dishes.filter((dish)=>dish.id!==id),dailyMenu:menu.dailyMenu.filter((key)=>key!==id),featuredDishes:menu.featuredDishes.filter((key)=>key!==id)})
  }
  function toggle(list, id, enabled) {
    const ids = menu[list]
    const dish = menu.dishes.find((item)=>item.id===id)
    put({...menu,[list]:enabled?[...ids,id]:ids.filter((key)=>key!==id),
      dishes:list==='dailyMenu' && enabled && dish.dailyPrice==null ? menu.dishes.map((d)=>d.id===id?{...d,dailyPrice:0}:d) : menu.dishes})
  }
  return <div className="stack">
    <div className="fields-grid">
      <ConfigField config={config} set={set} label="Currency code" path={['menuConfig','currency']} maxLength={3} />
      <ConfigField config={config} set={set} label="Currency symbol" path={['menuConfig','currencyPrefix']} />
    </div>
    <div className="row-title"><h3>Dishes</h3><button type="button" className="secondary" onClick={add}>Add dish</button></div>
    {menu.dishes.map((dish,i)=><details key={dish.id} open={dish.name==='New dish' || undefined}><summary>{dish.name || 'Untitled dish'} <span>{dish.dailyPrice == null ? '' : menu.currencyPrefix+dish.dailyPrice}</span></summary>
      <div className="fields-grid">
        <ConfigField config={config} set={set} label="Dish name" path={['menuConfig','dishes',i,'name']}/>
        <Field label="Price" type="number" min="0" step="0.01" value={dish.dailyPrice}
          change={(value)=>set(['menuConfig','dishes',i,'dailyPrice'],value===''?null:Number(value))}/>
        <ConfigField config={config} set={set} label="Description" type="textarea" path={['menuConfig','dishes',i,'description']}/>
        <label className="field"><span>Dietary label</span><select value={dish.tags[0] || ''} onChange={(event)=>set(['menuConfig','dishes',i,'tags'],event.target.value?[event.target.value]:[])}>
          <option value="">None</option><option value="v">Vegetarian</option><option value="nv">Non-vegetarian</option>
        </select></label>
        <label className="check"><input type="checkbox" checked={menu.dailyMenu.includes(dish.id)} onChange={(event)=>toggle('dailyMenu',dish.id,event.target.checked)}/> On daily menu</label>
        <label className="check"><input type="checkbox" checked={menu.featuredDishes.includes(dish.id)} onChange={(event)=>toggle('featuredDishes',dish.id,event.target.checked)}/> Featured dish</label>
        <button type="button" className="text-button" onClick={()=>remove(dish.id)}>Remove dish</button>
      </div>
    </details>)}
    <Rows label="Packages" values={menu.packages} onChange={(value)=>set(['menuConfig','packages'],value)} empty={{name:'',price:0}}
      fields={[text('Package name','name'),text('Price','price','number')]} />
    <Rows label="Meal options" values={menu.mealOptions.map((value)=>({value}))} empty={{value:''}}
      onChange={(values)=>set(['menuConfig','mealOptions'],values.map(({value})=>value))} fields={[text('Option name','value')]} />
    <section className="fields-grid">
      <h3 className="full">Quote event labels</h3>
      {menu.eventTypes.map(({id},i)=><ConfigField key={id} config={config} set={set} label={id} path={['menuConfig','eventTypes',i,'label']}/>)}
    </section>
  </div>
}

export function Appearance({ config, set, capabilities = [] }) {
  const appearance = config.businessConfig.appearance ?? {}
  function change(key, value) {
    const next = {...appearance}
    if (value) next[key] = value
    else delete next[key]
    set(['businessConfig','appearance'],next)
  }
  if (!capabilities.length) return <p>This theme uses its built-in appearance.</p>
  return <div className="stack">
    {Object.entries(styles).filter(([key]) => capabilities.includes(key)).map(([key,label])=><div key={key} className="color-row">
      <Field label={label+' colour'} type="color" value={appearance[key] || '#334155'} change={(value)=>change(key,value)} />
      <span>{appearance[key] || 'Theme default'}</span>
      <button type="button" className="secondary" disabled={!appearance[key]} onClick={()=>change(key,'')}>Reset</button>
    </div>)}
    {['headingFont','bodyFont'].filter((key)=>capabilities.includes(key)).map((key)=><label className="field" key={key}><span>{key==='headingFont'?'Heading font':'Body font'}</span>
      <select value={appearance[key] || ''} onChange={(event)=>change(key,event.target.value)}>
        <option value="">Theme default</option>{Object.entries(fonts).map(([value,label])=><option key={value} value={value}>{label}</option>)}
      </select></label>)}
  </div>
}

export function Seo({ config, set }) {
  return <div className="stack">
    {Object.entries({homeTitle:'Homepage title',homeDescription:'Homepage description',menuTitle:'Menu page title',menuDescription:'Menu page description'}).map(([key,label])=>
      <ConfigField key={key} config={config} set={set} label={label} path={['businessConfig','seo',key]} type={key.endsWith('Description')?'textarea':'text'}
        help={key==='homeTitle'?'Use {businessName} to insert the business name.':undefined}/>
    )}
    <ConfigField config={config} set={set} label="Quote notification subject" path={['businessConfig','quoteNotificationSubject']} />
  </div>
}
