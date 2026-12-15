import { useEffect, useState } from 'react'
import { api } from './api.js'

import { valueAt } from './draft.js'

export function Field({ label, value, change, type = 'text', help, placeholder, ...props }) {
  const attributes = { value: value ?? '', onChange: (event) => change(event.target.value), placeholder, ...props }
  return (
    <label className="field">
      <span>{label}</span>
      {type === 'textarea' ? <textarea rows={3} {...attributes} /> : <input type={type} {...attributes} />}
      {help && <small>{help}</small>}
    </label>
  )
}

export function ConfigField({ config, path, set, ...props }) {
  return <Field {...props} value={valueAt(config, path)} change={(value) => set(path, value)} />
}

export function AssetImage({ project, asset }) {
  const [image, setImage] = useState(null)
  useEffect(() => {
    const control = new AbortController()
    let objectUrl
    api('/projects/' + project + '/assets/' + asset, { image: true, signal: control.signal }).then((blob) => {
      if (control.signal.aborted) return
      objectUrl = URL.createObjectURL(blob)
      setImage({ asset, url: objectUrl })
    }).catch(() => {})
    return () => {
      control.abort()
      if (objectUrl) URL.revokeObjectURL(objectUrl)
    }
  }, [project, asset])
  return image?.asset === asset ? <img src={image.url} alt="Uploaded image" /> : <span>Image preview</span>
}

