"use strict";

function renderPayment() {
  $("chkb").innerHTML = `
    <h2>Payment Checkout</h2>
    ${checkoutSteps(2)}

    <div class="pm">
      <b>UNeeds Payment Simulation</b>
      <div><small>Demo checkout — not connected to PayMongo</small></div>
    </div>

    <div class="pay-summary">
      <div class="row">
        <span>Payment Amount</span>
        <b>${money(checkout.total)}</b>
      </div>
      <div class="row">
        <span>Order Method</span>
        <span>${escapeHTML(checkout.fulfillment)}</span>
      </div>
    </div>

    <h3>Choose Payment Method</h3>

    <div class="pay-methods">
      <label class="pay-option">
        <input type="radio" name="payment" value="GCash"
          ${checkout.payment === "GCash" ? "checked" : ""}>
        <div>
          <strong>GCash</strong>
          <small>Simulated e-wallet payment</small>
        </div>
      </label>

      <label class="pay-option">
        <input type="radio" name="payment" value="Maya"
          ${checkout.payment === "Maya" ? "checked" : ""}>
        <div>
          <strong>Maya</strong>
          <small>Simulated e-wallet payment</small>
        </div>
      </label>

      <label class="pay-option">
        <input type="radio" name="payment" value="Card"
          ${checkout.payment === "Card" ? "checked" : ""}>
        <div>
          <strong>Credit / Debit Card</strong>
          <small>Simulated card payment</small>
        </div>
      </label>
    </div>

    <div class="pay-field" id="walletFields">
      <label for="walletNumber">Demo Mobile Number</label>
      <input id="walletNumber" type="tel"
        placeholder="09XXXXXXXXX" maxlength="11">
    </div>

    <div id="cardFields" hidden>
      <p class="note">
        Demo only. Never enter real card information.
      </p>
      <div class="pay-field">
        <label for="cardName">Demo Cardholder Name</label>
        <input id="cardName" placeholder="Demo Student">
      </div>
      <div class="pay-field">
        <label for="cardNumber">Dummy Card Number</label>
        <input id="cardNumber" placeholder="1111222233334444"
          maxlength="16" inputmode="numeric">
      </div>
    </div>

    <p id="paymentError" class="pay-error"></p>

    <div class="pay-actions">
      <button class="btn g" id="backCheckout" type="button">Back</button>
      <button class="btn" id="payNow" type="button">
        Simulate Payment ${money(checkout.total)}
      </button>
    </div>

    <p class="pay-demo">
      No real money will be transferred.
      Do not enter actual financial credentials.
    </p>
  `;

  function togglePayment() {
    const method = $("chkb").querySelector(
      'input[name="payment"]:checked'
    ).value;

    checkout.payment = method;
    $("walletFields").hidden = method === "Card";
    $("cardFields").hidden = method !== "Card";
    $("paymentError").textContent = "";
  }

  $("chkb").querySelectorAll('input[name="payment"]').forEach(radio => {
    radio.addEventListener("change", togglePayment);
  });

  togglePayment();

  $("backCheckout").onclick = () => {
    checkout.step = 1;
    renderCheckout();
  };

  $("payNow").onclick = processPayment;
}

function processPayment() {
  const method = checkout.payment;

  if (method === "Card") {
    const name = $("cardName").value.trim();
    const number = $("cardNumber").value.trim();

    if (!name || !/^\d{16}$/.test(number)) {
      $("paymentError").textContent =
        "Enter a demo name and 16-digit dummy card number.";
      return;
    }
  } else {
    const number = $("walletNumber").value.trim();

    if (!/^09\d{9}$/.test(number)) {
      $("paymentError").textContent =
        "Enter a valid 11-digit demo mobile number.";
      return;
    }
  }

  $("chkb").innerHTML = `
    <div class="pay-processing">
      <div class="pay-spinner"></div>
      <h2>Processing Demo Payment...</h2>
      <p class="note">Please wait a moment.</p>
    </div>
  `;

  setTimeout(() => {
    const validStock = cart.every(item => {
      const product = productById(item.id);
      return product && item.qty <= availableStock(product);
    });

    if (!validStock) {
      $("chkb").innerHTML = `
        <h3>Checkout could not be completed</h3>
        <p>Some products are no longer available.</p>
        <button class="btn" id="returnShop" type="button">
          Return to Shop
        </button>
      `;
      $("returnShop").onclick = () => $("chk").close();
      return;
    }

    const order = {
      id: "UN-" + Date.now(),
      student: student.number,
      department: student.dept,
      items: cart.map(item => {
        const product = productById(item.id);

        return {
          id: item.id,
          name: product.name,
          price: product.price,
          qty: item.qty
        };
      }),
      total: checkout.total,
      fulfillment: checkout.fulfillment,
      address: checkout.address,
      payment: method,
      status: "Pending",
      paymentStatus: "Paid (Demo)",
      date: new Date().toLocaleString("en-PH")
    };

    orders.unshift(order);
    cart = [];
    checkout.order = order;
    checkout.step = 3;

    save();
    updateCartButton();
    renderProducts();
    renderCheckout();
  }, 1800);
}