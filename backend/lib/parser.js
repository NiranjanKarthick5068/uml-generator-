// Rule-based requirement parser
// Detects behavior patterns and extracts simple entities and actions.

function normalize(text) {
  return text.replace(/\s+/g, ' ').trim().toLowerCase();
}

function parseRequirements(requirements) {
  const raw = String(requirements || '');
  const text = normalize(raw);

  const patterns = [];
  const entities = new Set();
  const actions = new Set();

  // Pattern detection
  if (/login|log in|logs in|sign in|authenticate|sign-in|logging in/.test(text)) {
    patterns.push('authentication');
    actions.add('login');
    entities.add('AuthService');
  }
  if (/browse|search|view products|catalog|list products|find item|looking for/.test(text)) {
    patterns.push('browse');
    actions.add('browse');
    entities.add('CatalogService');
    entities.add('Product');
  }
  if (/add to cart|add item|add to basket|cart|basket|bag|buy/.test(text)) {
    patterns.push('cart');
    actions.add('addToCart');
    entities.add('CartService');
    entities.add('Cart');
    entities.add('CartItem');
  }
  if (/checkout|pay|payment|gateway|credit card|paypal|buying|purchase/.test(text)) {
    patterns.push('payment');
    actions.add('checkout');
    entities.add('PaymentService');
    entities.add('PaymentGateway');
  }
  if (/tax|calculate tax|vat|sales tax|taxation/.test(text)) {
    patterns.push('tax');
    actions.add('calculateTax');
    entities.add('TaxService');
  }

  // Always include primary actor if customers/users mentioned
  if (/customer|user|buyer|shopper/.test(text)) {
    entities.add('Customer');
  }

  // Fallbacks
  if (entities.size === 0) {
    entities.add('Customer');
    entities.add('System');
  }

  return {
    raw,
    text,
    patternsDetected: patterns,
    entities: Array.from(entities),
    actions: Array.from(actions)
  };
}

module.exports = { parseRequirements };
