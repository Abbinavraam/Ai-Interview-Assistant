import React, { useState } from 'react'
import { useSelector } from 'react-redux'
import { Input, Table, Card, Button } from 'antd'
import CandidateDetail from './CandidateDetail'

export default function Interviewer(){
  const candidates = useSelector(s=>s.candidates.list)
  const [query, setQuery] = useState('')
  const [selected, setSelected] = useState(null)
  const filtered = candidates.filter(c => {
    if (!query) return true
    return (c.name||'').toLowerCase().includes(query.toLowerCase()) || (c.email||'').toLowerCase().includes(query.toLowerCase())
  }).slice().sort((a,b)=> (b.score||0) - (a.score||0))
  return (
    <div style={{display:'flex', gap:20}}>
      <Card style={{flex:'0 0 420px'}}>
        <Input placeholder="Search by name or email" value={query} onChange={e=>setQuery(e.target.value)} />
        <Table dataSource={filtered} rowKey="id" pagination={false} style={{marginTop:12}} onRow={(record)=>({ onClick: ()=> setSelected(record) })}>
          <Table.Column title="Name" dataIndex="name" key="name" />
          <Table.Column title="Email" dataIndex="email" key="email" />
          <Table.Column title="Score" dataIndex="score" key="score" />
        </Table>
      </Card>
      <div style={{flex:1}}>
        {selected ? <CandidateDetail candidate={selected} /> : <Card>Select a candidate to view details</Card>}
      </div>
    </div>
  )
}
