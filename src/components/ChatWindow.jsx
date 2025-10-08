import React, { useEffect, useState, useRef } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { Card, Button, Input, Progress, Typography, Space, Modal } from 'antd'
import { addMessage, updateCandidate } from '../slices/candidatesSlice'
import { sampleQuestions } from '../utils/questions'
import { feedbackForAnswer, generateSummary } from '../utils/ai'

const { Title, Text } = Typography

export default function ChatWindow({ candidateId }){
  const dispatch = useDispatch()
  const candidate = useSelector(s=>s.candidates.list.find(c=>c.id===candidateId))
  const [qIndex, setQIndex] = useState(candidate?.progress || 0)
  const [answer, setAnswer] = useState('')
  const [running, setRunning] = useState(candidate?.status==='in-progress')
  const [timeLeft, setTimeLeft] = useState(0)
  const [currentQ, setCurrentQ] = useState(sampleQuestions[qIndex])

  useEffect(()=>{
    setCurrentQ(sampleQuestions[qIndex])
    // set timers per level
    if (sampleQuestions[qIndex]) {
      const lvl = sampleQuestions[qIndex].level
      const seconds = lvl === 'easy' ? 20 : lvl === 'medium' ? 60 : 120
      setTimeLeft(seconds)
    }
  },[qIndex])

  useEffect(()=>{
    if (running && timeLeft>0) {
      const t = setInterval(()=> {
        setTimeLeft(tl=> {
          if (tl <= 1) {
            handleSubmit(true) // auto submit due to timeout
            return 0
          }
          return tl-1
        })
      }, 1000)
      return ()=> clearInterval(t)
    }
  },[running, timeLeft])

  function startInterview() {
    setRunning(true)
    dispatch(updateCandidate({ id: candidateId, changes: { status: 'in-progress' } }))
  }
  function pauseInterview() {
    setRunning(false)
    dispatch(updateCandidate({ id: candidateId, changes: { status: 'paused', progress: qIndex } }))
  }
  function handleSubmit(isTimedOut=false) {
    // compute feedback
    const { score, feedback } = feedbackForAnswer(currentQ.text, answer)
    const message = { role: 'candidate', text: answer || (isTimedOut ? '<no answer — timed out>' : ''), q: currentQ.text, score, feedback, timestamp: Date.now() }
    dispatch(addMessage({ id: candidateId, message }))
    // advance
    const next = qIndex + 1
    const scores = (candidate.aiScores || []).concat([score])
    dispatch(updateCandidate({ id: candidateId, changes: { progress: next, aiScores: scores } }))
    setAnswer('')
    if (next >= sampleQuestions.length) {
      // finish
      const summary = generateSummary(candidate, (candidate.messages || []).concat([message]))
      dispatch(updateCandidate({ id: candidateId, changes: { status: 'finished', score: summary.finalScore, summary: summary.text } }))
      Modal.success({title:'Interview Complete', content: `Final score: ${summary.finalScore}`})
      setRunning(false)
    } else {
      setQIndex(next)
    }
  }

  if (!candidate) return <Card>Candidate not found</Card>

  return (
    <Card title={`Interview — ${candidate.name || candidate.email || candidate.id}`}>
      <Space direction="vertical" style={{width:'100%'}}>
        <div>
          <Text strong>Question ({qIndex+1}/{sampleQuestions.length}):</Text>
          <div style={{marginTop:8, marginBottom:8}}><Text>{currentQ?.text}</Text></div>
          <Progress percent={Math.round(((qIndex) / sampleQuestions.length) * 100)} />
          <div style={{marginTop:8}}><Text>Time left: {timeLeft}s</Text></div>
        </div>
        <Input.TextArea rows={6} value={answer} onChange={e=>setAnswer(e.target.value)} placeholder="Type your answer here..." />
        <Space>
          {!running ? <Button type="primary" onClick={startInterview}>Start / Resume</Button> : <Button onClick={pauseInterview}>Pause</Button>}
          <Button type="primary" onClick={()=>handleSubmit(false)}>Submit Answer</Button>
        </Space>
        <div>
          <Title level={5}>Chat History</Title>
          {(candidate.messages || []).map((m,idx)=>(
            <div key={idx} style={{border:'1px solid #eee', padding:8, marginBottom:6}}>
              <Text strong>{m.role === 'candidate' ? 'Candidate' : 'AI'}:</Text>
              <div style={{marginTop:6}}><em>Q:</em> {m.q}</div>
              <div style={{marginTop:6}}><strong>Answer:</strong> {m.text}</div>
              {m.score!=null && <div style={{marginTop:6}}><Text type="secondary">Score: {m.score}</Text></div>}
              {m.feedback && <div style={{marginTop:6}}><Text>Feedback:</Text><ul>{m.feedback.map((f,i)=>(<li key={i}>{f}</li>))}</ul></div>}
            </div>
          ))}
        </div>
      </Space>
    </Card>
  )
}
