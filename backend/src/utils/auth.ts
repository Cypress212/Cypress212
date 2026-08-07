import jwt from 'jsonwebtoken';
import { Request, Response, NextFunction } from 'express';

export function authMiddleware(req: Request & {userId?:number}, res: Response, next: NextFunction){
  const h = req.headers.authorization as string;
  if(!h) return res.status(401).json({error:'missing token'});
  const parts = h.split(' ');
  if(parts.length!==2) return res.status(401).json({error:'invalid token'});
  const token = parts[1];
  try{
    const payload: any = jwt.verify(token, process.env.JWT_SECRET||'secret');
    req.userId = payload.userId;
    next();
  }catch(e){
    res.status(401).json({error:'invalid token'});
  }
}

export function getUserId(req: Request & {userId?:number}){
  return (req.userId as number);
}
