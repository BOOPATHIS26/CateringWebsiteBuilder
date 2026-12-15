import { useEffect, useState } from 'react'
import { Appearance, Business, Content, Images, Menu, Seo } from './Editors.jsx'
import { Field } from './Fields.jsx'
import { changed } from './draft.js'
import { api } from './api.js'

const sections = [
  ['projects', 'Projects', '▤'], ['business', 'Business details', '◇'], ['content', 'Website wording', '▧'],
  ['images', 'Images', '▣'], ['menu', 'Menu & pricing', '≡'], ['appearance', 'Appearance', '◐'],
  ['seo', 'SEO settings', '↗'], ['generate', 'Generate website', '↓'],
]
const editors = { business: Business, content: Content, images: Images, menu: Menu, appearance: Appearance, seo: Seo }

function ProjectList({ projects, themes, open, create, busy }) {
  const [name, setName] = useState('')
  const [theme, setTheme] = useState('')
  const [archived, setArchived] = useState(false)
  return <div className="stack">
    <section className="card stack">
      <h2>New customer project</h2>
      <form className="stack" onSubmit={(event)=>{event.preventDefault();create(name,theme || themes[0]?.id)}}>
        <Field label="Customer business name" value={name} change={setName} required maxLength={120}/>
        <label className="field"><span>Website theme</span><select value={theme || themes[0]?.id || ''} onChange={(event)=>setTheme(event.target.value)}>
          {themes.map((item)=><option key={item.id} value={item.id}>{item.label}</option>)}
        </select></label>
        <div><button className="primary" disabled={busy || !themes.length}>Create project</button></div>
      </form>
    </section>
    <section className="card stack">
      <div className="row-title"><h2>Customer projects</h2>
        <label className="check"><input type="checkbox" checked={archived} onChange={(event)=>setArchived(event.target.checked)}/> Show archived</label>
      </div>
      {projects.filter((item)=>archived || !item.archived).map((item)=>
        <button type="button" className="project-row" key={item.id} onClick={()=>open(item.id)} disabled={busy}>
          <span><strong>{item.name}</strong><small>{themes.find(({id})=>id===item.theme)?.label || item.theme}{item.archived?' · Archived':''}</small></span>
          <span aria-hidden="true">→</span>
        </button>)}
      {!projects.length && <p>No customer projects yet.</p>}
    </section>
  </div>
}

function Preview({ draft, project, requestKey, refresh }) {
  const [device, setDevice] = useState('desktop')
  const [result, setResult] = useState(null)
  useEffect(() => {
    if (!draft || !project) return undefined
    const controller = new AbortController()
    const timer = setTimeout(() => {
      api('/projects/' + project + '/preview', {
        method:'POST', data:{theme:draft.theme,config:draft.config}, signal:controller.signal,
      }).then(({url})=>setResult({url,error:'',draft})).catch((error)=>{
        if(!controller.signal.aborted) setResult((previous)=>({url:previous?.url,error:error.message,draft}))
      })
    }, 475)
    return ()=>{ clearTimeout(timer); controller.abort() }
  }, [draft, project, requestKey])
  const error = result?.draft === draft ? result.error : ''
  return <section className="preview-panel card">
    <header className="preview-head"><h2>Live preview</h2><div className="device-buttons" aria-label="Preview width">
      <button type="button" aria-pressed={device==='desktop'} onClick={()=>setDevice('desktop')}>Desktop</button>
      <button type="button" aria-pressed={device==='mobile'} onClick={()=>setDevice('mobile')}>Mobile</button>
    </div></header>
    {error && <div className="preview-error" role="status">Showing the last valid preview. {error}</div>}
    <div className={'preview-screen ' + device}>
      {result?.url ? <iframe title="Customer website preview" src={result.url} sandbox="allow-scripts allow-same-origin allow-forms" /> :
        <p role="status">{error ? 'Correct the draft to load the preview.' : 'Loading the customer website…'}</p>}
    </div>
    <footer className="preview-foot"><span>Preview forms and chat use sample responses.</span>
      <span className="actions">{result?.url && <a href={result.url} target="_blank" rel="noopener" className="text-button">Open full preview</a>}<button type="button" className="text-button" onClick={refresh}>Refresh</button></span>
    </footer>
  </section>
}

function Generation({ project, themes, draft, generate, archive, busy }) {
  const label = (id)=>themes.find((theme)=>theme.id===id)?.label || id
  return <div className="stack">
    <p>Generate a standalone copy of this website. The builder saves your edits first and creates a new folder for the {label(draft.theme)} theme.</p>
    <div className="actions"><button type="button" className="primary" disabled={busy} onClick={generate}>Generate Website</button>
      <button type="button" className="secondary" disabled={busy} onClick={archive}>{project.archived?'Restore project':'Archive project'}</button></div>
    <h3>Generated websites</h3>
    {!project.generations.length && <p>No websites generated for this project yet.</p>}
    {project.generations.slice().reverse().map((item)=><div className="item stack" key={item.output}>
      <strong>{label(item.theme)} · Revision {item.revision}</strong>
      <code>{item.output}</code>
      <small>Open the README.md in this folder for startup instructions.</small>
    </div>)}
  </div>
}

export default function Dashboard() {
  const [themes, setThemes] = useState([])
  const [projects, setProjects] = useState([])
  const [project, setProject] = useState(null)
  const [draft, setDraft] = useState(null)
  const [section, setSection] = useState('projects')
  const [busy, setBusy] = useState(false)
  const [notice, setNotice] = useState(null)
  const [requestKey, setRequestKey] = useState(0)

  useEffect(()=>{
    let active = true
    Promise.all([api('/themes'),api('/projects')]).then(([registered,items])=>{if(active){setThemes(registered);setProjects(items)}})
      .catch((error)=>{if(active)setNotice({error:true,text:error.message})})
    return ()=>{active=false}
  }, [])

  function select(next) {
    setProject(next);setDraft({theme:next.theme,config:next.config})
  }
  function updateList(next) {
    setProjects((items)=>[...items.filter((item)=>item.id!==next.id), next].sort((a,b)=>a.name.localeCompare(b.name)))
  }
  function edit(path,value) {
    setDraft((current)=>({...current,config:changed(current.config,path,value)}))
  }
  const dirty = project && draft && (project.config !== draft.config || project.theme !== draft.theme)
  const Editor = editors[section]
  const base = project ? '/projects/' + project.id : ''

  async function run(operation) {
    setBusy(true);setNotice(null)
    try { await operation() } catch (error) { setNotice({error:true,text:error.message}) }
    finally { setBusy(false) }
  }
  function open(id) {
    if (dirty && id!==project.id && !window.confirm('Open another project and discard unsaved changes?')) return
    if (id===project?.id) {setSection('business');return}
    run(async()=>{select(await api('/projects/'+id));setSection('business')})
  }
  function create(name,theme) {
    if (dirty && !window.confirm('Create a project and discard unsaved changes?')) return
    run(async()=>{const next=await api('/projects',{method:'POST',data:{name,theme}});select(next);updateList(next);setSection('business')})
  }
  async function save(archived) {
    if (!dirty && archived===undefined) return project
    const next = await api(base+'/config',{method:'PUT',data:{...draft,revision:project.revision,archived}})
    select(next);updateList(next)
    return next
  }
  function upload(file,path) {
    run(async()=>{
      const data=new FormData()
      data.append('image',file)
      const asset=await api(base+'/assets',{method:'POST',data})
      setProject((current)=>({...current,assets:[...current.assets,asset]}))
      edit(path,asset.path)
      setNotice({text:'Image compressed and added to the draft.'})
    })
  }
  function generate() {
    run(async()=>{
      const saved=await save()
      const result=await api(base+'/generations',{method:'POST',data:{revision:saved.revision}})
      setProject((current)=>({...current,generations:[...current.generations,result]}))
      setNotice({text:'Website generated in '+result.output})
    })
  }
  return (
    <div className="workspace">
      <aside className="sidebar">
        <div className="brand"><span aria-hidden="true" className="brand-mark">C</span><div><strong>Catering</strong><span>Website Builder</span></div></div>
        <nav aria-label="Builder sections">{sections.map(([id,label,icon])=><button key={id} type="button" onClick={()=>{setSection(id);setNotice(null)}}
          disabled={id!=='projects'&&!project} aria-current={section===id?'page':undefined}><span aria-hidden="true">{icon}</span>{label}</button>)}</nav>
        <span className="local"><i/> Local workspace</span>
      </aside>
      <main className="main">
        <header className="topbar">
          <div><p>{project ? draft.config.businessConfig.name : 'Workspace'}</p><h1>{sections.find(([id])=>id===section)[1]}</h1></div>
          {project && section!=='projects' && <div className="actions">
            <label className="theme-control">Theme <select value={draft.theme} disabled={busy} onChange={(event)=>setDraft({...draft,theme:event.target.value})}>
              {themes.map(({id,label})=><option key={id} value={id}>{label}</option>)}
            </select></label>
            <button className="primary" type="button" disabled={busy||!dirty} onClick={()=>run(async()=>{await save();setNotice({text:'Project saved.'})})}>Save changes</button>
          </div>}
        </header>
        {notice && <div className={notice.error?'notice error':'notice'} role={notice.error?'alert':'status'}>{notice.text}</div>}
        {section==='projects' ? <div className="projects"><ProjectList projects={projects} themes={themes} open={open} create={create} busy={busy}/></div> :
          <div className="edit-layout">
            <section className="editor card">
              <div className="row-title"><h2>{sections.find(([id])=>id===section)[1]}</h2><span className="status">{dirty?'Unsaved':'Saved'}</span></div>
              <fieldset disabled={busy}>
                {Editor ? <Editor key={project.id} config={draft.config} set={edit} project={project} upload={upload} busy={busy} capabilities={themes.find(({id})=>id===draft.theme)?.appearance}/> :
                  <Generation project={project} themes={themes} draft={draft} generate={generate} busy={busy}
                    archive={()=>run(async()=>{await save(!project.archived);setNotice({text:project.archived?'Project restored.':'Project archived.'})})}/>}
              </fieldset>
            </section>
            <Preview key={project.id} project={project.id} draft={draft} requestKey={requestKey} refresh={()=>setRequestKey(requestKey+1)}/>
          </div>}
      </main>
    </div>
  )
}
