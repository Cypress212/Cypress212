import express from 'express';
import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import db from '../db';

const router = express.Router();

router.post('/register', async (req,res)=>{
  const {name, email, phone, password, preferred_currency} = req.body;
  if(!email || !password) return res.status(400).json({error:'email and password required'});
  const hashed = await bcrypt.hash(password, 10);
  const result = await db.query(
    'INSERT INTO users(name,email,phone,password_hash,preferred_currency) VALUES($1,$2,$3,$4,$5) RETURNING id, name, email, preferred_currency',
    [name,email,phone,hashed, preferred_currency || 'MWK']
  );
  const user = result.rows[0];
  // create default MWK wallet
  await db.query('INSERT INTO wallets(user_id,currency,balance) VALUES($1,$2,$3) ON CONFLICT DO NOTHING', [user.id,'MWK',0]);
  const token = jwt.sign({userId: user.id}, process.env.JWT_SECRET||'secret');
  res.json({user, token});
});

router.post('/login', async (req,res)=>{
  const {email,password} = req.body;
  const r = await db.query('SELECT id,name,email,password_hash,preferred_currency FROM users WHERE email=$1',[email]);
  const user = r.rows[0];
  if(!user) return res.status(401).json({error:'invalid'});
  const ok = await bcrypt.compare(password, user.password_hash);
  if(!ok) return res.status(401).json({error:'invalid'});
  const token = jwt.sign({userId: user.id}, process.env.JWT_SECRET||'secret');
  res.json({user:{id:user.id,name:user.name,email:user.email,preferred_currency:user.preferred_currency}, token});
});

export default router;
