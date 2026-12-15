let session

async function token() {
  session ??= fetch('/api/builder/session').then(async (response) => {
    if (!response.ok) throw new Error('Start the dashboard with the Windows launcher.')
    return (await response.json()).token
  }).catch((error) => { session = undefined; throw error })
  return session
}

export async function api(path, { method = 'GET', data, signal, image = false } = {}) {
  const form = data instanceof FormData
  const response = await fetch('/api/builder' + path, {
    method, signal,
    headers: { 'X-Builder-Token': await token(), ...(data && !form ? { 'Content-Type': 'application/json' } : {}) },
    body: form ? data : data && JSON.stringify(data),
  })
  if (response.ok && image) return response.blob()
  const result = await response.json()
  if (!response.ok) {
    const error = new Error(typeof result.detail === 'string' ? result.detail :
      result.detail?.map(({ loc, msg }) => loc.slice(1).join(' › ') + ': ' + msg).join('\n') || 'The builder could not complete this action.')
    error.status = response.status
    throw error
  }
  return result
}
