const STARTING_CAPITAL = 100000;
const ASSETS = {
  solar: { name: 'Solar Cooperative', price: 100, risk: 0.2 },
  freight: { name: 'Freight Network', price: 250, risk: 0.45 },
  software: { name: 'Software Studio', price: 500, risk: 0.7 }
};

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

module.exports = { ASSETS, STARTING_CAPITAL, createCompany, quote, transact, advance, summary };
