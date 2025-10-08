import { createSlice, nanoid } from '@reduxjs/toolkit'
import { sampleQuestions } from '../utils/questions'

const initialState = {
  list: []
}

const candidatesSlice = createSlice({
  name: 'candidates',
  initialState,
  reducers: {
    createCandidate: {
      reducer(state, action) {
        state.list.push(action.payload)
      },
      prepare(payload) {
        return { payload: { id: nanoid(), status: 'ready', score: null, progress: 0, ...payload } }
      }
    },
    updateCandidate(state, action) {
      const { id, changes } = action.payload
      const c = state.list.find(x => x.id === id)
      if (c) Object.assign(c, changes)
    },
    addMessage(state, action) {
      const { id, message } = action.payload
      const c = state.list.find(x => x.id === id)
      if (c) {
        c.messages = c.messages || []
        c.messages.push(message)
      }
    },
    resetAll(state) {
      state.list = []
    }
  }
})

export const { createCandidate, updateCandidate, addMessage, resetAll } = candidatesSlice.actions
export default candidatesSlice.reducer
