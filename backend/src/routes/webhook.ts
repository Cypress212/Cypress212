import express from 'express';
import crypto from 'crypto';
import db from '../db';

const router = express.Router();

// Example inbound webhook from mobile money provider
router.post('/mobile-money', async (req,res)=>{
  // verify HMAC signature if provided
  const signature = req.headers['x-signature'] as string || '';
  const payload = JSON.stringify(req.body);
  const secret = process.env.WEBHOOK_SECRET || 'webhook-secret';
  const expected = crypto.createHmac('sha256', secret).update(payload).digest('hex');
  if(signature && signature!==expected){
    return res.status(403).json({error:'invalid signature'});
  }
  // assume body: {to_phone, amount, currency, provider_ref, external_from}
  const {to_phone, amount, currency, provider_ref, external_from} = req.body;
  // find user by phone
  const userRes = await db.query('SELECT id FROM users WHERE phone=$1',[to_phone]);
  if(userRes.rowCount===0) return res.status(404).json({error:'user not found'});
  const userId = userRes.rows[0].id;
  const cur = (currency||'MWK').toUpperCase();
  // ensure wallet
  const w = await db.query('SELECT id FROM wallets WHERE user_id=$1 AND currency=$2',[userId,cur]);
  if(w.rowCount===0){
    await db.query('INSERT INTO wallets(user_id,currency,balance) VALUES($1,$2,$3)',[userId,cur,0]);
  }
  // credit amount
  const amt = Math.round(parseFloat(amount)*100);
  await db.query('UPDATE wallets SET balance = balance + $1 WHERE user_id=$2 AND currency=$3',[amt,userId,cur]);
  await db.query('INSERT INTO transactions(from_wallet_id,to_wallet_id,amount,currency,status,type, provider_ref) VALUES($1,$2,$3,$4,$5,$6,$7)',[null, null, amt, cur, 'COMPLETED', 'INBOUND', provider_ref]);
  res.json({ok:true});
});

export default router;
