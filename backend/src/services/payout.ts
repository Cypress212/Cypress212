// Mock payout adapter — simulate outbound payout to mobile money or bank
export async function sendPayout(to:string, amountMinor:number, currency:string){
  // In a real adapter, call provider API and return provider_ref, status
  const provider_ref = `MOCK-${Date.now()}`;
  return {provider_ref, status:'SUBMITTED'};
}
