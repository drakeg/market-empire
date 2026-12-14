const STARTING_CAPITAL = 100000;
const ASSETS = {
  solar: { name: 'Solar Cooperative', price: 100, risk: 0.2 },
  freight: { name: 'Freight Network', price: 250, risk: 0.45 },
  software: { name: 'Software Studio', price: 500, risk: 0.7 }
};
const DEFAULT_RISK_LIMIT = 0.5;
const DEFAULT_TRADE_FRACTION = 0.2;

function createCompany(name, id = `company-${Date.now()}`) {
  if (!name || !name.trim()) throw new Error('Company name is required');
  return { id, name: name.trim(), day: 1, cash: STARTING_CAPITAL, holdings: {}, ledger: [] };
}

function quote(asset, day) {
  const definition = ASSETS[asset];
  if (!definition) throw new Error('Unknown asset');
  const cycle = 1 + Math.sin(day / 3 + asset.length) * definition.risk * 0.25;
  return Math.max(1, Math.round(definition.price * cycle * 100) / 100);
}

function transact(company, asset, quantity) {
  if (!ASSETS[asset]) throw new Error('Unknown asset');
  if (!Number.isInteger(quantity) || quantity === 0) throw new Error('Quantity must be a non-zero integer');
  const price = quote(asset, company.day);
  const total = price * quantity;
  if (quantity > 0 && total > company.cash) throw new Error('Insufficient cash');
  const current = company.holdings[asset] || 0;
  if (quantity < 0 && current < -quantity) throw new Error('Cannot sell more than held');
  company.cash -= total;
  company.holdings[asset] = current + quantity;
  company.ledger.push({ day: company.day, asset, quantity, price, total });
  return company;
}

function advance(company, days = 1) {
  if (!Number.isInteger(days) || days < 1 || days > 365) throw new Error('Days must be an integer from 1 to 365');
  company.day += days;
  return company;
}

function summary(company) {
  const positions = Object.entries(company.holdings).map(([asset, quantity]) => ({ asset, quantity, value: quantity * quote(asset, company.day), risk: ASSETS[asset].risk }));
  const assetsValue = positions.reduce((sum, position) => sum + position.value, 0);
  const value = company.cash + assetsValue;
  return { ...company, positions, assetsValue, value, pnl: value - STARTING_CAPITAL, risk: positions.length ? positions.reduce((sum, p) => sum + p.value * p.risk, 0) / Math.max(1, assetsValue) : 0 };
}
function marketFixture(day = 1) { return Object.fromEntries(Object.keys(ASSETS).map(asset => [asset, quote(asset, day)])); }
function createTraderPolicy({ riskLimit = DEFAULT_RISK_LIMIT, tradeFraction = DEFAULT_TRADE_FRACTION } = {}) {
  if (!Number.isFinite(riskLimit) || riskLimit < 0 || riskLimit > 1) throw new Error('Risk limit must be between 0 and 1');
  if (!Number.isFinite(tradeFraction) || tradeFraction <= 0 || tradeFraction > 1) throw new Error('Trade fraction must be between 0 and 1');
  return { riskLimit, tradeFraction, decide({ company, market }) { const current = summary(company); const asset = Object.keys(market).filter(key => ASSETS[key].risk <= riskLimit).sort((a, b) => ASSETS[a].risk - ASSETS[b].risk)[0]; if (!asset) return { asset: null, quantity: 0, reason: 'risk-limit' }; const quantity = Math.floor(current.cash * tradeFraction / market[asset]); return quantity ? { asset, quantity, reason: 'buy-within-limit' } : { asset: null, quantity: 0, reason: 'insufficient-cycle-cash' }; } };
}
function runDecisionCycle(company, policy = createTraderPolicy()) {
  if (!policy || typeof policy.decide !== 'function') throw new Error('Policy must provide decide');
  createTraderPolicy({ riskLimit: policy.riskLimit, tradeFraction: policy.tradeFraction });
  const before = summary(company); const market = marketFixture(company.day); const decision = policy.decide({ company, market });
  if (!decision || !Number.isInteger(decision.quantity)) throw new Error('Policy returned an invalid decision');
  if (decision.quantity !== 0) { if (!ASSETS[decision.asset] || ASSETS[decision.asset].risk > policy.riskLimit) throw new Error('Policy exceeded risk limit'); if (decision.quantity * market[decision.asset] > before.cash * (policy.tradeFraction ?? DEFAULT_TRADE_FRACTION)) throw new Error('Policy exceeded trade limit'); transact(company, decision.asset, decision.quantity); }
  const after = summary(company); return { day: company.day, market, decision, before, after, pnlImpact: after.pnl - before.pnl, riskImpact: after.risk - before.risk };
}

module.exports = { ASSETS, STARTING_CAPITAL, DEFAULT_RISK_LIMIT, createCompany, quote, marketFixture, createTraderPolicy, runDecisionCycle, transact, advance, summary };
