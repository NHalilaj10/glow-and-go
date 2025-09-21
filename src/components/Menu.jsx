import React from 'react'
import {assets} from '../assets/assets';
import { NavLink, useNavigate } from 'react-router-dom';

const menu = () => {

  const navigate = useNavigate();
  return (
    <div className="flex items-center justify-between text-bg py-2 mb-2 ">
      <img className='cursor-pointer' src={assets.logo} alt="" />
      <div className="flex-1 flex justify-center border-b border-gray-400 pb-4">
      <ul className='hidden md:flex items-start gap-15 front-medium'>
        <NavLink to={'/'}>
          <li  className='py-1'>HOME</li>
          <hr className='border-none outline-none h-0.5 bg-orange-300 w-3/5 m-auto hidden'/>
        </NavLink >
        <NavLink to={'/nurses'}>
          <li className='py-1'>NURSES</li>
          <hr className='border-none outline-none h-0.5 bg-orange-300 w-3/5 m-auto hidden '/>
        </NavLink>
                <NavLink to={'/about'}>
          <li className='py-1'>ABOUT</li>
          <hr className='border-none outline-none h-0.5 bg-orange-300 w-3/5 m-auto hidden '/>
        </NavLink>
                <NavLink to={'/contact'}>
          <li className='py-1'>CONTACT</li>
          <hr className='border-none outline-none h-0.5 bg-orange-300 w-3/5 m-auto hidden '/>
        </NavLink>
          <div>
        <button className='rounded-full bg-orange-600 px-2 py-2 text-white font-bold shadow-lg hover:bg-orange-700'>Create Account</button>
      </div>
      <div>
        <button onClick={()=> navigate('/login')} className= 'rounded-full bg-orange-600 px-2 py-2 text-white font-bold shadow-lg hover:bg-orange-700'>Log In</button>
      </div>
      </ul>
      </div>
     
    </div>
  )
}

export default menu

