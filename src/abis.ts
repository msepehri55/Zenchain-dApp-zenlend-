export const ERC20_ABI = [
  { "type":"function","name":"balanceOf","stateMutability":"view","inputs":[{"name":"owner","type":"address"}],"outputs":[{"type":"uint256"}] },
  { "type":"function","name":"allowance","stateMutability":"view","inputs":[{"name":"owner","type":"address"},{"name":"spender","type":"address"}],"outputs":[{"type":"uint256"}] },
  { "type":"function","name":"approve","stateMutability":"nonpayable","inputs":[{"name":"spender","type":"address"},{"name":"value","type":"uint256"}],"outputs":[{"type":"bool"}] },
  { "type":"function","name":"decimals","stateMutability":"view","inputs":[],"outputs":[{"type":"uint8"}] },
  { "type":"function","name":"symbol","stateMutability":"view","inputs":[],"outputs":[{"type":"string"}] },
  { "type":"function","name":"name","stateMutability":"view","inputs":[],"outputs":[{"type":"string"}] }
] as const

export const WZTC_ABI = [
  { "type":"function","name":"deposit","stateMutability":"payable","inputs":[],"outputs":[] },
  { "type":"function","name":"withdraw","stateMutability":"nonpayable","inputs":[{"name":"wad","type":"uint256"}],"outputs":[] },
  { "type":"function","name":"balanceOf","stateMutability":"view","inputs":[{"name":"owner","type":"address"}],"outputs":[{"type":"uint256"}] },
  { "type":"function","name":"allowance","stateMutability":"view","inputs":[{"name":"owner","type":"address"},{"name":"spender","type":"address"}],"outputs":[{"type":"uint256"}] },
  { "type":"function","name":"approve","stateMutability":"nonpayable","inputs":[{"name":"spender","type":"address"},{"name":"value","type":"uint256"}],"outputs":[{"type":"bool"}] },
  { "type":"function","name":"decimals","stateMutability":"view","inputs":[],"outputs":[{"type":"uint8"}] },
  { "type":"function","name":"symbol","stateMutability":"view","inputs":[],"outputs":[{"type":"string"}] },
  { "type":"function","name":"name","stateMutability":"view","inputs":[],"outputs":[{"type":"string"}] }
] as const

export const ORACLE_ABI = [
  { "type":"function","name":"getPriceE8","stateMutability":"view","inputs":[{"name":"token","type":"address"}],"outputs":[{"type":"uint256"}] }
] as const

export const MARKET_ABI = [
  { "type":"function","name":"cash","stateMutability":"view","inputs":[],"outputs":[{"type":"uint256"}]},
  { "type":"function","name":"totalBorrows","stateMutability":"view","inputs":[],"outputs":[{"type":"uint256"}]},
  { "type":"function","name":"totalReserves","stateMutability":"view","inputs":[],"outputs":[{"type":"uint256"}]},
  { "type":"function","name":"exchangeRate","stateMutability":"view","inputs":[],"outputs":[{"type":"uint256"}]},
  { "type":"function","name":"shares","stateMutability":"view","inputs":[{"name":"user","type":"address"}],"outputs":[{"type":"uint256"}]},
  { "type":"function","name":"totalShares","stateMutability":"view","inputs":[],"outputs":[{"type":"uint256"}]},
  { "type":"function","name":"collateralBalance","stateMutability":"view","inputs":[{"name":"user","type":"address"}],"outputs":[{"type":"uint256"}]},
  { "type":"function","name":"borrowBalanceOf","stateMutability":"view","inputs":[{"name":"user","type":"address"}],"outputs":[{"type":"uint256"}]},
  { "type":"function","name":"healthFactorOf","stateMutability":"view","inputs":[{"name":"user","type":"address"}],"outputs":[{"type":"uint256"}]},

  { "type":"function","name":"supply","stateMutability":"nonpayable","inputs":[{"name":"amount","type":"uint256"}],"outputs":[] },
  { "type":"function","name":"withdrawUnderlying","stateMutability":"nonpayable","inputs":[{"name":"amount","type":"uint256"}],"outputs":[] },
  { "type":"function","name":"depositCollateral","stateMutability":"nonpayable","inputs":[{"name":"amount","type":"uint256"}],"outputs":[] },
  { "type":"function","name":"withdrawCollateral","stateMutability":"nonpayable","inputs":[{"name":"amount","type":"uint256"}],"outputs":[] },
  { "type":"function","name":"borrow","stateMutability":"nonpayable","inputs":[{"name":"amount","type":"uint256"}],"outputs":[] },
  { "type":"function","name":"repay","stateMutability":"nonpayable","inputs":[{"name":"amount","type":"uint256"}],"outputs":[] },
  { "type":"function","name":"liquidate","stateMutability":"nonpayable","inputs":[{"name":"borrower","type":"address"},{"name":"repayAmount","type":"uint256"}],"outputs":[] },

  // Risk/interest constants (read for UI)
  { "type":"function","name":"LTV","stateMutability":"view","inputs":[],"outputs":[{"type":"uint256"}]},
  { "type":"function","name":"LT","stateMutability":"view","inputs":[],"outputs":[{"type":"uint256"}]},
  { "type":"function","name":"BONUS","stateMutability":"view","inputs":[],"outputs":[{"type":"uint256"}]},
  { "type":"function","name":"CLOSE","stateMutability":"view","inputs":[],"outputs":[{"type":"uint256"}]},
  { "type":"function","name":"RES","stateMutability":"view","inputs":[],"outputs":[{"type":"uint256"}]},
  { "type":"function","name":"BASE","stateMutability":"view","inputs":[],"outputs":[{"type":"uint256"}]},
  { "type":"function","name":"SLOPE1","stateMutability":"view","inputs":[],"outputs":[{"type":"uint256"}]},
  { "type":"function","name":"SLOPE2","stateMutability":"view","inputs":[],"outputs":[{"type":"uint256"}]},
  { "type":"function","name":"KINK","stateMutability":"view","inputs":[],"outputs":[{"type":"uint256"}]},
  { "type":"function","name":"YEAR","stateMutability":"view","inputs":[],"outputs":[{"type":"uint256"}]}
] as const