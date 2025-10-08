import React, { useState } from 'react'
import { Layout, Menu, Typography } from 'antd'
import Interviewee from './Interviewee'
import Interviewer from './Interviewer'
const { Header, Content } = Layout
export default function App() {
  const [tab, setTab] = useState('interviewee')
  return (
    <Layout style={{minHeight: '100vh'}}>
      <Header style={{display:'flex', alignItems:'center'}}>
        <div style={{color:'#fff', fontWeight:700, marginRight:20}}>Swipe — Interview Assistant</div>
        <Menu theme="dark" mode="horizontal" selectedKeys={[tab]} onClick={(e)=>setTab(e.key)}>
          <Menu.Item key="interviewee">Interviewee</Menu.Item>
          <Menu.Item key="interviewer">Interviewer</Menu.Item>
        </Menu>
      </Header>
      <Content style={{padding:20}}>
        {tab === 'interviewee' ? <Interviewee /> : <Interviewer />}
      </Content>
    </Layout>
  )
}
