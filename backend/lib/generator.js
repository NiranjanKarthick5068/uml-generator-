// Deterministic UML generator that outputs Umbrello-style JSON structures
// Input: parseResult from parser.parseRequirements

function makeClass(name, attributes = [], methods = [], notes = '') {
  return { name, attributes, methods, notes };
}

function generateClassDiagram(parseResult) {
  // Base classes commonly used for e-commerce flows
  const classes = [];
  const relationships = [];

  // Always include basic Customer if detected or default
  if (parseResult.entities.includes('Customer') || parseResult.entities.length === 0) {
     // No specific class needed for Actor in Class Diagram usually, but we can add User if Auth is present
  }

  // Auth Context
  if (parseResult.patternsDetected.includes('authentication')) {
    classes.push(makeClass('AuthService', [], ['+authenticate(credentials)', '+authorize(user, action)'], 'Handles user identity'));
    classes.push(makeClass('User', ['+id: string', '+username: string', '+email: string'], ['+login()', '+logout()'], 'Registered user'));
    relationships.push({ type: 'association', from: 'AuthService', to: 'Database', label: 'validates' });
  }

  // Browse/Catalog Context
  if (parseResult.patternsDetected.includes('browse')) {
    classes.push(makeClass('Product', ['+id: string', '+name: string', '+price: number'], ['+getPrice()'], 'Represents sellable item'));
    classes.push(makeClass('CatalogService', [], ['+listProducts()', '+getProduct(id)'], 'Provides product catalog'));
    relationships.push({ type: 'association', from: 'CatalogService', to: 'Product', label: 'manages' });
    relationships.push({ type: 'association', from: 'CatalogService', to: 'Database', label: 'queries' });
  }

  // Cart Context
  if (parseResult.patternsDetected.includes('cart')) {
    // Ensure Product is present if not already (e.g. if browse wasn't explicitly mentioned but cart was)
    if (!classes.find(c => c.name === 'Product')) {
        classes.push(makeClass('Product', ['+id: string', '+name: string', '+price: number'], ['+getPrice()'], 'Represents sellable item'));
    }
    classes.push(makeClass('CartItem', ['+quantity: number'], ['+getSubtotal()'], 'Links Product and Cart'));
    classes.push(makeClass('Cart', ['+id: string', '+items: List<CartItem>'], ['+addItem(productId, qty)', '+removeItem(productId)', '+getTotal()'], 'User shopping cart'));
    classes.push(makeClass('CartService', [], ['+addToCart(userId, productId, qty)', '+getCart(userId)'], ''));
    
    relationships.push({ type: 'association', from: 'Cart', to: 'CartItem', label: 'contains', multiplicity: '1..*' });
    relationships.push({ type: 'association', from: 'CartItem', to: 'Product', label: 'references', multiplicity: '1' });
    relationships.push({ type: 'association', from: 'CartService', to: 'Database', label: 'persists' });
  }

  // Payment/Order Context
  if (parseResult.patternsDetected.includes('payment')) {
    classes.push(makeClass('Order', ['+id: string', '+total: number', '+tax: number', '+status: string'], ['+placeOrder()', '+calculateTotal()'], ''));
    classes.push(makeClass('PaymentService', [], ['+initiatePayment(orderId, paymentDetails)'], 'Orchestrates payments'));
    classes.push(makeClass('PaymentGateway', [], ['+process(paymentPayload)'], 'External gateway interface'));
    
    relationships.push({ type: 'association', from: 'Order', to: 'Cart', label: 'placedFrom' });
    relationships.push({ type: 'association', from: 'PaymentService', to: 'PaymentGateway', label: 'uses' });
  }

  // Tax Context
  if (parseResult.patternsDetected.includes('tax')) {
     classes.push(makeClass('TaxService', [], ['+calculateTax(address, items)'], 'Tax calculation and validation'));
     relationships.push({ type: 'association', from: 'TaxService', to: 'Database', label: 'taxRules' });
  }

  // Database (infrastructure) - include if any service needs it
  if (classes.some(c => c.name.includes('Service'))) {
    classes.push(makeClass('Database', [], ['+query(sql)', '+save(entity)'], ''));
  }

  return { classes, relationships };
}

function generateUseCaseDiagram(parseResult) {
  const actors = [];
  const useCases = [];
  const associations = [];

  // Actor detection
  if (parseResult.entities.includes('Customer')) {
    actors.push({ id: 'actor_customer', name: 'Customer', type: 'actor' });
  } else {
     // Default actor
     actors.push({ id: 'actor_user', name: 'User', type: 'actor' });
  }
  const mainActorId = actors[0].id;

  // Use cases based on patterns
  if (parseResult.patternsDetected.includes('browse')) {
      useCases.push({ id: 'uc_browse', name: 'Browse Products' });
      associations.push({ actor: mainActorId, useCase: 'uc_browse' });
  }

  if (parseResult.patternsDetected.includes('cart')) {
    useCases.push({ id: 'uc_add_cart', name: 'Add Product to Cart' });
    associations.push({ actor: mainActorId, useCase: 'uc_add_cart' });
  }

  if (parseResult.patternsDetected.includes('payment')) {
    useCases.push({ id: 'uc_checkout', name: 'Checkout / Make Payment' });
    associations.push({ actor: mainActorId, useCase: 'uc_checkout' });
    if (parseResult.patternsDetected.includes('tax')) {
      useCases.push({ id: 'uc_calculate_tax', name: 'Calculate Tax' });
      associations.push({ useCase: 'uc_checkout', relation: 'include', target: 'uc_calculate_tax' });
    }
  }

  if (parseResult.patternsDetected.includes('authentication')) {
    useCases.push({ id: 'uc_login', name: 'Log In' });
    associations.push({ actor: mainActorId, useCase: 'uc_login' });
  }

  const systemBoundary = { id: 'system_ecommerce', name: 'System Scope' };

  return { actors, useCases, associations, systemBoundary };
}

function generateSequenceDiagram(parseResult) {
  // Participants
  const participants = [];
  // Always include primary actor
  participants.push({ id: 'p_actor', name: 'User', type: 'actor' });
  participants.push({ id: 'p_ui', name: 'UI', type: 'component' });

  // Add participants based on patterns
  if (parseResult.patternsDetected.includes('browse')) {
      participants.push({ id: 'p_catalog', name: 'CatalogService', type: 'component' });
  }
  if (parseResult.patternsDetected.includes('cart')) {
      participants.push({ id: 'p_cart', name: 'CartService', type: 'component' });
  }
  if (parseResult.patternsDetected.includes('tax')) {
      participants.push({ id: 'p_tax', name: 'TaxService', type: 'component' });
  }
  if (parseResult.patternsDetected.includes('payment')) {
      participants.push({ id: 'p_payment', name: 'PaymentService', type: 'component' });
      participants.push({ id: 'p_gateway', name: 'PaymentGateway', type: 'external' });
  }
  if (parseResult.patternsDetected.includes('authentication')) {
      participants.push({ id: 'p_auth', name: 'AuthService', type: 'component' });
  }


  const messages = [];

  // Auth flow
  if (parseResult.patternsDetected.includes('authentication')) {
      messages.push({ from: 'p_actor', to: 'p_ui', message: 'Enter credentials', type: 'call' });
      messages.push({ from: 'p_ui', to: 'p_auth', message: 'authenticate(user, pass)', type: 'call' });
      messages.push({ from: 'p_auth', to: 'p_ui', message: 'token / success', type: 'return' });
      messages.push({ from: 'p_ui', to: 'p_actor', message: 'Show dashboard', type: 'return' });
  }

  // Browse flow
  if (parseResult.patternsDetected.includes('browse')) {
    messages.push({ from: 'p_actor', to: 'p_ui', message: 'Browse products', type: 'call' });
    messages.push({ from: 'p_ui', to: 'p_catalog', message: 'listProducts()', type: 'call' });
    messages.push({ from: 'p_catalog', to: 'p_ui', message: 'productList', type: 'return' });
    messages.push({ from: 'p_ui', to: 'p_actor', message: 'render product list', type: 'return' });
  }

  // Add to cart
  if (parseResult.patternsDetected.includes('cart')) {
    messages.push({ from: 'p_actor', to: 'p_ui', message: 'Add product to cart', type: 'call' });
    messages.push({ from: 'p_ui', to: 'p_cart', message: 'addToCart(productId, qty)', type: 'call' });
    messages.push({ from: 'p_cart', to: 'p_ui', message: 'cartUpdated', type: 'return' });
  }

  // Checkout sequence
  if (parseResult.patternsDetected.includes('payment')) {
    messages.push({ from: 'p_actor', to: 'p_ui', message: 'Checkout', type: 'call' });
    if (parseResult.patternsDetected.includes('cart')) {
         messages.push({ from: 'p_ui', to: 'p_cart', message: 'getCart(userId)', type: 'call' });
         messages.push({ from: 'p_cart', to: 'p_ui', message: 'cartDetails', type: 'return' });
    }

    if (parseResult.patternsDetected.includes('tax')) {
      messages.push({ from: 'p_ui', to: 'p_tax', message: 'calculateTax(address, items)', type: 'call' });
      messages.push({ from: 'p_tax', to: 'p_ui', message: 'taxAmount', type: 'return' });
    }

    messages.push({ from: 'p_ui', to: 'p_payment', message: 'initiatePayment(order, paymentInfo)', type: 'call' });
    messages.push({ from: 'p_payment', to: 'p_gateway', message: 'process(paymentPayload)', type: 'call' });
    messages.push({ from: 'p_gateway', to: 'p_payment', message: 'gatewayResponse', type: 'return' });
    messages.push({ from: 'p_payment', to: 'p_ui', message: 'paymentResult', type: 'return' });
    messages.push({ from: 'p_ui', to: 'p_actor', message: 'show confirmation', type: 'return' });
  }

  return { participants, messages };
}

function generateUML(parseResult) {
  const classDiagram = generateClassDiagram(parseResult);
  const useCaseDiagram = generateUseCaseDiagram(parseResult);
  const sequenceDiagram = generateSequenceDiagram(parseResult);

  const meta = {
    patternsDetected: parseResult.patternsDetected,
    inferredPatternsCount: parseResult.patternsDetected.length
  };

  return { classDiagram, useCaseDiagram, sequenceDiagram, meta };
}

module.exports = { generateUML };
