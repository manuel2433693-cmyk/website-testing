"use strict";

$("co").addEventListener("click", () => {
  if (!student) {
    $("cartD").close();
    $("login").showModal();
    return;
  }

  if (!cart.length) return;

  for (const item of cart) {
    const product = productById(item.id);

    if (!product || item.qty > availableStock(product)) {
      alert("Some items are no longer available. Please update your cart.");
      return;
    }
  }

  checkout = {
    step: 1,
    fulfillment: "Pickup",
    pickupLocation: "",
    delivery: {
      street: "",
      barangay: "",
      municipality: "",
      province: ""
    },
    address: "",
    payment: "GCash",
    total: cartTotal()
  };

  $("cartD").close();
  renderCheckout();
  $("chk").showModal();
});

function checkoutSteps(step) {
  return `
    <div class="steps">
      ${[1, 2, 3].map(number =>
        `<div class="st ${number <= step ? "d" : ""}"></div>`
      ).join("")}
    </div>
    <p class="note">Step ${step} of 3</p>
  `;
}

function renderCheckout() {
  if (!checkout) return;

  if (checkout.step === 1) renderFulfillment();
  if (checkout.step === 2) renderPayment();
  if (checkout.step === 3) renderConfirmation();
}

function renderFulfillment() {
  const isPickup = checkout.fulfillment === "Pickup";
  const delivery = checkout.delivery;

  $("chkb").innerHTML = `
    <h2>Checkout</h2>
    ${checkoutSteps(1)}
    <h3>Delivery or Pickup</h3>

    <label class="opt">
      <input type="radio" name="fulfillment" value="Pickup"
        ${isPickup ? "checked" : ""}>
      Pickup at Campus
    </label>

    <label class="opt" style="margin-top:8px">
      <input type="radio" name="fulfillment" value="Delivery"
        ${isPickup ? "" : "checked"}>
      Local Delivery
    </label>

    <div id="pickupFields" style="margin-top:12px"
      ${isPickup ? "" : "hidden"}>
      <div class="f">
        <label for="pickupLocation">
          Please put either Gate 1, 3, 4 or where in campus you want to meet.
        </label>
        <input id="pickupLocation" type="text" placeholder="e.g. Gate 1"
          value="${escapeHTML(checkout.pickupLocation)}">
      </div>
    </div>

    <div id="deliveryFields" style="margin-top:12px"
      ${isPickup ? "hidden" : ""}>
      <div class="f">
        <label for="street">House no., and Street</label>
        <input id="street" type="text"
          value="${escapeHTML(delivery.street)}">

        <label for="barangay">Barangay</label>
        <input id="barangay" type="text"
          value="${escapeHTML(delivery.barangay)}">

        <label for="municipality">Municipality</label>
        <input id="municipality" type="text"
          value="${escapeHTML(delivery.municipality)}">

        <label for="province">Province</label>
        <input id="province" type="text"
          value="${escapeHTML(delivery.province)}">
      </div>
    </div>

    <div class="row">
      <b>Order Total</b>
      <b>${money(checkout.total)}</b>
    </div>

    <div class="pay-actions">
      <button class="btn g" id="cancelCheckout" type="button">Cancel</button>
      <button class="btn" id="nextCheckout" type="button">Continue</button>
    </div>
  `;

  $("chkb").querySelectorAll('input[name="fulfillment"]').forEach(radio => {
    radio.addEventListener("change", () => {
      checkout.fulfillment = radio.value;
      $("pickupFields").hidden = radio.value !== "Pickup";
      $("deliveryFields").hidden = radio.value !== "Delivery";
    });
  });

  $("cancelCheckout").onclick = () => $("chk").close();

  $("nextCheckout").onclick = () => {
    checkout.pickupLocation = $("pickupLocation").value.trim();
    checkout.delivery = {
      street: $("street").value.trim(),
      barangay: $("barangay").value.trim(),
      municipality: $("municipality").value.trim(),
      province: $("province").value.trim()
    };

    if (checkout.fulfillment === "Pickup") {
      if (!checkout.pickupLocation) {
        alert("Please enter your campus meeting spot.");
        $("pickupLocation").focus();
        return;
      }

      checkout.address = checkout.pickupLocation;
    } else {
      const missingField = Object.keys(checkout.delivery).find(
        field => !checkout.delivery[field]
      );

      if (missingField) {
        alert("Please complete all four delivery address fields.");
        $(missingField).focus();
        return;
      }

      checkout.address = Object.values(checkout.delivery).join(", ");
    }

    checkout.step = 2;
    renderCheckout();
  };
}