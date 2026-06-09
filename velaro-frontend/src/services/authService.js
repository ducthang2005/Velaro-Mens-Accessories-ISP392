import axios from 'axios'

const API = axios.create({
  baseURL: '/api'
})

export const login = async (email, password) => {
  const response = await API.post('/auth/login', { email, password })
  return response.data
}
