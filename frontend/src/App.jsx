import React, {useState, useEffect} from 'react';
import axios from 'axios';

function App(){
  const [token,setToken] = useState(localStorage.getItem('token'));
  const [wallets,setWallets] = useState([]);
  const [me,setMe] = useState(null);

  useEffect(()=>{
    if(token){
      axios.get('/api/wallets',{headers:{Authorization:`Bearer ${token}`}}).then(r=>setWallets(r.data)).catch(()=>{});
    }
  },[token]);

  const login = async ()=>{
    const r = await axios.post('/api/auth/login',{email:'demo@example.com', password:'password'});
    setToken(r.data.token); localStorage.setItem('token', r.data.token);
  };

  const register = async ()=>{
    const r = await axios.post('/api/auth/register',{name:'Demo', email:'demo@example.com', password:'password', phone:'+265999', preferred_currency:'MWK'});
    setToken(r.data.token); localStorage.setItem('token', r.data.token);
  };

  return (<div style={{padding:20}}>
    <h2>Payments MVP (P2P)</h2>
    {!token ? (<div>
      <button onClick={register}>Register (demo)</button>
      <button onClick={login}>Login (demo)</button>
    </div>) : (
      <div>
        <h3>Your Wallets</h3>
        <ul>{wallets.map(w=>(<li key={w.id}>{w.currency}: {(w.balance/100).toFixed(2)}</li>))}</ul>
      </div>
    )}
  </div>);
}

export default App;
