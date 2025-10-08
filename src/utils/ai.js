/*
 Mock AI utilities with:
 - per-question scoring
 - per-question feedback suggestions
 - summary generation
 This file is client-only and does NOT call OpenAI.
*/
export function scoreAnswer(question, answer) {
  const len = (answer || '').trim().split(/\s+/).filter(Boolean).length
  let score = 0
  if (len === 0) return 0
  score += Math.min(50, len * 2) // reward length up to a cap
  const keywords = {
    'jsx': 6, 'props': 5, 'state':5, 'component':5, 'redux':5, 'hooks':5,
    'event loop':8, 'microtasks':5, 'profiling':5, 'chrome devtools':5, 'caching':5, 'authentication':5, 'rate limiting':5
  }
  const a = answer.toLowerCase()
  Object.keys(keywords).forEach(k => {
    if (a.includes(k.toLowerCase())) score += keywords[k]
  })
  return Math.min(100, Math.round(score))
}

export function feedbackForAnswer(question, answer) {
  // Provide short feedback based on presence of keywords and length
  const score = scoreAnswer(question, answer)
  const len = (answer || '').trim().split(/\s+/).filter(Boolean).length
  let feedback = []
  if (len === 0) {
    feedback.push('No answer provided. Try to give at least a short explanation next time.')
  } else {
    feedback.push(`Answer length: ${len} words — aim for concise, focused answers.`)
  }
  // hints by question keywords
  const hints = {
    'jsx': 'Mention how JSX compiles to React.createElement and why it improves developer ergonomics.',
    'props': 'Differentiate immutable props passed from parent vs mutable component state.',
    'state': 'Mention hooks (useState/useReducer) and where state should live.',
    'redux': 'Discuss single source of truth, actions, reducers, and middleware.',
    'hooks': 'Mention rules of hooks and custom hooks for reuse.',
    'event loop': 'Mention microtasks (Promises) vs macrotasks (setTimeout) and how they affect ordering.',
    'profiling': 'Use React Profiler, Lighthouse, and Chrome DevTools to diagnose performance.'
  }
  const a = (answer || '').toLowerCase()
  Object.keys(hints).forEach(k => {
    if (question.toLowerCase().includes(k) && !a.includes(k)) {
      feedback.push(`Suggestion: ${hints[k]}`)
    }
  })
  // final friendly note based on score
  if (score > 80) feedback.push('Strong answer — good depth and relevant keywords.')
  else if (score > 50) feedback.push('Decent answer — add more concrete examples or keywords.')
  else feedback.push('Needs improvement — be more specific and include technical terms or examples.')
  return { score, feedback }
}

export function generateSummary(candidate, messages) {
  // Produce concise summary based on messages and scores
  const num = messages.length || 0
  const avg = num ? Math.round(messages.reduce((s,m)=>s+(m.score||0),0)/num) : 0
  const strengths = []
  const weaknesses = []
  messages.forEach(m=>{
    const q = (m.q||'').toLowerCase()
    if ((m.score||0) > 70) strengths.push(q)
    if ((m.score||0) < 50) weaknesses.push(q)
  })
  const s = strengths.length ? `Strengths: ${[...new Set(strengths)].slice(0,3).join('; ')}` : 'No clear strengths detected.'
  const w = weaknesses.length ? `Areas to improve: ${[...new Set(weaknesses)].slice(0,3).join('; ')}` : 'No major weaknesses.'
  return {
    finalScore: avg,
    text: `Summary: Candidate scored ${avg} on average across ${num} answers. ${s} ${w}`
  }
}
