import React, { useEffect, useState, useRef } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { Button, Card, Upload, Modal, Input, Progress, Typography, Space } from 'antd'
import { InboxOutlined } from '@ant-design/icons'
import { extractTextFromPDF, extractTextFromDocx, parseCandidateFields } from '../utils/parseResume'
import { createCandidate, addMessage, updateCandidate } from '../slices/candidatesSlice'
import ChatWindow from './ChatWindow'
const { Dragger } = Upload
const { Title, Text } = Typography

export default function Interviewee(){
  const dispatch = useDispatch()
  const candidates = useSelector(s=>s.candidates.list)
  const [candidateId, setCandidateId] = useState(null)
  const [showWelcome, setShowWelcome] = useState(false)
  const current = candidates.find(c=>c.id === candidateId)
  useEffect(()=>{
    // if there is any in-progress candidate, show Welcome Back modal
    const inprogress = candidates.find(c=>c.status === 'in-progress')
    if (inprogress && !candidateId) setShowWelcome(true)
  },[])
  function handleResume(file) {
    const ext = file.name.split('.').pop().toLowerCase()
    const process = async () => {
      try {
        let text = ''
        if (ext === 'pdf') {
          text = await extractTextFromPDF(file)
        } else {
          text = await extractTextFromDocx(file)
        }
        const parsed = parseCandidateFields(text)
        const cand = {
          name: parsed.name,
          email: parsed.email,
          phone: parsed.phone,
          resumeName: file.name,
          messages: [],
          aiScores: [],
          status: 'ready',
          progress: 0
        }
        dispatch(createCandidate(cand))
        // select last created
        setTimeout(()=> {
          const list = (window.__REDUX_STATE__ && window.__REDUX_STATE__.candidates) || []
          // fallback pick last
          setCandidateId(null)
        }, 200)
        // pick last candidate from store
        const all = (await new Promise(r=>setTimeout(()=>r(dispatch && null),100))) // noop to allow state update
        const state = window.storeStateSnapshot && window.storeStateSnapshot()
      } catch (e) {
        Modal.error({title:'Failed to parse resume', content: e.message})
      }
    }
    process()
    // prevent Upload default
    return false
  }

  return (
    <div style={{display:'flex', gap:20}}>
      <Card title="Upload Resume" style={{flex:'0 0 360px'}}>
        <Dragger beforeUpload={handleResume} multiple={false} accept=".pdf,.docx">
          <p className="ant-upload-drag-icon"><InboxOutlined /></p>
          <p className="ant-upload-text">Click or drag a resume (PDF or DOCX)</p>
          <p className="ant-upload-hint">We will extract Name, Email, Phone and start the timed interview.</p>
        </Dragger>
        <div style={{marginTop:12}}>
          <Text>Existing Candidates:</Text>
          <Space direction="vertical" style={{marginTop:8}}>
            {candidates.map(c=>(
              <Button key={c.id} onClick={()=>setCandidateId(c.id)} type={candidateId===c.id ? 'primary' : 'default'}>
                {c.name || c.email || c.resumeName || c.id}
              </Button>
            ))}
          </Space>
        </div>
      </Card>
      <div style={{flex:1}}>
        {candidateId ? <ChatWindow candidateId={candidateId} /> : <Card><Title level={4}>Select or upload a resume to begin</Title></Card>}
      </div>
      <Modal open={showWelcome} title="Welcome back" onOk={()=>{
        const inprogress = candidates.find(c=>c.status==='in-progress')
        if (inprogress) setCandidateId(inprogress.id)
        setShowWelcome(false)
      }} onCancel={()=>setShowWelcome(false)}>
        <p>We detected an unfinished interview. Would you like to resume?</p>
      </Modal>
    </div>
  )
}
