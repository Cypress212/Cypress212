// Mock FX service
const rates: Record<string, number> = {
  'MWK:USD': 0.0012,
  'USD:MWK': 830,
  'MWK:GBP': 0.00095,
  'GBP:MWK': 1050,
  'MWK:ZMW': 0.043,
  'ZMW:MWK': 23,
  'USD:GBP': 0.78,
  'GBP:USD': 1.28,
  'INR:USD': 0.012,
  'USD:INR': 83
};

export default {
  getRate: (from:string,to:string)=>{
    if(from===to) return 1;
    const key = `${from}:${to}`;
    return rates[key] || null;
  },
  convert: (amountMinor:number, from:string, to:string)=>{
    const rate = module.exports.getRate(from,to);
    if(!rate) throw new Error('rate not available');
    const converted = Math.round(amountMinor * rate);
    return {amountMinor: converted, rate};
  }
};
