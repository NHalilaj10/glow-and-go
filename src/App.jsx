import React from 'react'
import { Route, Routes } from 'react-router-dom'
import Home from './pages/Home'
import Docs from './pages/Docs'
import Login from './pages/Login'
import About from './pages/About'
import Contact from './pages/Contact'
import MyProfile from './pages/MyProfile'
import MyAppoinment from './pages/MyAppoinments'
import Appointment from './pages/Appointment'
import Menu from './components/menu'


const App = () => {
  return (
    <div className='mx-4 sm:mx-[10%]'>
      <Menu />

    <Routes>
      <Route path= '/' element={<Home />}/>
      <Route path= '/nurses' element={<Docs />}/>
      <Route path= '/login' element={<Login />}/>
      <Route path= '/about' element={<About />}/>
      <Route path= '/contact' element={<Contact />}/>
      <Route path= '/my-profile' element={<MyProfile />}/>
      <Route path= '/my-appointments' element={<MyAppoinment />}/>
      <Route path= '/my-appointments/:docId' element={<Appointment />}/>
    </Routes>
    </div>
  )
}

export default App
