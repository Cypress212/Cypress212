import express from 'express';
import db from '../db';
import {authMiddleware, getUserId} from '../utils/auth';
import fx from '../services/fx';

const router = express.Router();
router.use(authMiddleware);

router.get('/', async (req,res)=>{
  const userId = getUserId(req);
  const r = await db.query('SELECT id,currency,balance FROM wallets WHERE user_id=$1',[userId]);
  res.json(r.rows);
});

router.post('/create/:currency', async (req,res)=>{
  const userId = getUserId(req);
  const currency = (req.params.currency||'MWK').toUpperCase();
  await db.query('INSERT INTO wallets(user_id,currency,balance) VALUES($1,$2,$3) ON CONFLICT DO NOTHING',[userId,currency,0]);
  res.json({ok:true});
});

// P2P send: body {to_email, to_phone, to_user_id, amount, currency, convert:false}
router.post('/send', async (req,res)=>{
  const userId = getUserId(req);
  const {to_user_id, amount, currency, convert} = req.body;
  const fromCurrency = currency || 'MWK';
  const amt = Math.round(parseFloat(amount)*100); // minor units
  if(!to_user_id) return res.status(400).json({error:'to_user_id required'});
  // load wallets
  const fromWalletQ = await db.query('SELECT id,balance,currency FROM wallets WHERE user_id=$1 AND currency=$2',[userId,fromCurrency]);
  if(fromWalletQ.rowCount===0) return res.status(400).json({error:'no wallet'});
  const fromWallet = fromWalletQ.rows[0];
  if(fromWallet.balance < amt) return res.status(400).json({error:'insufficient'});
  // ensure recipient wallet exists
  const toWalletQ = await db.query('SELECT id,currency,balance FROM wallets WHERE user_id=$1 AND currency=$2',[to_user_id, fromCurrency]);
  if(toWalletQ.rowCount===0){
    await db.query('INSERT INTO wallets(user_id,currency,balance) VALUES($1,$2,$3)',[to_user_id, fromCurrency, 0]);
  }
  // debit from, credit to within same currency for MVP
  await db.query('BEGIN');
  try{
    await db.query('UPDATE wallets SET balance = balance - $1 WHERE id=$2',[amt, fromWallet.id]);
    const toW = await db.query('SELECT id FROM wallets WHERE user_id=$1 AND currency=$2',[to_user_id, fromCurrency]);
    await db.query('UPDATE wallets SET balance = balance + $1 WHERE id=$2',[amt, toW.rows[0].id]);
    // create transaction record
    await db.query('INSERT INTO transactions(from_wallet_id,to_wallet_id,amount,currency,status,type) VALUES($1,$2,$3,$4,$5,$6)',[fromWallet.id, toW.rows[0].id, amt, fromCurrency, 'COMPLETED', 'P2P']);
    await db.query('COMMIT');
    res.json({ok:true});
  }catch(e){
    await db.query('ROLLBACK');
    console.error(e);
    res.status(500).json({error:'failed'});
  }
});

export default router;
