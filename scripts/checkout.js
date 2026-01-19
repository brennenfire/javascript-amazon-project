import {cart, removeFromCart, calculateQuantity, updateQuantity, updateDeliveryOption, loadCart} from '../data/cart.js';
import {products, getProduct, loadProducts, loadProductsFetch} from '../data/products.js';
import {formatCurrency} from './utils/money.js';
import {deliveryOptions, getDeliveryOption, calculateDeliveryDate} from '../data/delivery.js';
import { addOrder } from '../data/orders.js';
import dayjs from 'https://unpkg.com/supersimpledev@8.5.0/dayjs/esm/index.js';
//import '../data/cart-class.js'
//import '../data/backend-practice.js';
//import {loadCartTest} from '../data/cart.js';


async function loadPage()
{
  try 
  {
    //throw 'error';

    await loadProductsFetch();

    await new Promise((resolve, reject) =>
    {
      //throw 'error2';
      loadCart(() => 
      {
        //reject('error3');
        resolve();
      });
    });
  }
  catch(error)
  {
    console.log('unexpected error');
  }

  renderOrderSummary();
  renderPaymentSummary();
  renderCheckoutHeader();
}

loadPage();

/*
Promise.all([
  loadProductsFetch(),
  new Promise((resolve) =>
  {
    loadCartTest(() => 
    {
      resolve();
    });
  })
]).then((values) => 
  {
    console.log(values);
    renderOrderSummary(),
    renderPaymentSummary(),
    renderCheckoutHeader();
  });
*/

/*
new Promise((resolve) => 
{
  loadProducts(() => 
  {
    resolve('value1');
  });

}).then((value) => 
{
  console.log(value);

  new Promise((resolve) =>
  {
    loadCart(() => 
    {
      resolve();
    });
  });
}).then(() =>
{
  renderOrderSummary();
  renderPaymentSummary();
  renderCheckoutHeader();
});
*/

/*
loadProducts(renderCheckout);

function renderCheckout()
{
  renderOrderSummary();
  renderPaymentSummary();
  renderCheckoutHeader();
}
*/

export function renderOrderSummary()
{
  let cartSummaryHTML = '';

  cart.forEach((cartItem) => 
  {
    let matchingProduct = getProduct(cartItem.productId);
    let deliveryOption = getDeliveryOption(cartItem.deliveryOptionId);

    cartSummaryHTML += 
    `
      <div class="cart-item-container js-cart-item-container-${matchingProduct.id}">
        <div class="delivery-date">
          Delivery date: ${calculateDeliveryDate(deliveryOption)}
        </div>

        <div class="cart-item-details-grid">
          <img class="product-image"
            src="${matchingProduct.image}">

          <div class="cart-item-details">
            <div class="product-name">
              ${matchingProduct.name}
            </div>
            <div class="product-price">
              ${matchingProduct.getPrice()}
            </div>
            <div class="product-quantity">
              <span>
                Quantity: <span class="quantity-label js-quantity-label-${matchingProduct.id}">${cartItem.quantity}</span>
              </span>
              <span class="update-quantity-link link-primary js-update-link" data-product-id="${matchingProduct.id}">
                Update
              </span>
              <input class="quantity-input js-quantity-input-${matchingProduct.id}">
              <span class="save-quantity-link link-primary js-save-link" data-product-id="${matchingProduct.id}">
                Save
              </span>

              <span class="delete-quantity-link link-primary js-delete-link" data-product-id="${matchingProduct.id}">
                Delete
              </span>
            </div>
          </div>

          <div class="delivery-options">
            <div class="delivery-options-title">
              Choose a delivery option:
            ${deliveryOptionsHTML(matchingProduct, cartItem)}
          </div>
        </div>
      </div>
    `;

    // console.log(cartSummaryHTML);
  })

  function deliveryOptionsHTML(matchingProduct, cartItem)
  {
    let html = '';

    deliveryOptions.forEach((deliveryOption) => 
    {
      html +=
      `
        <div class="delivery-option js-delivery-option"
        data-product-id = "${matchingProduct.id}"
        data-delivery-option-id = "${deliveryOption.id}">
          <input type="radio"
            ${deliveryOption.id === cartItem.deliveryOptionId ? 'checked' : ''}
            class="delivery-option-input"
            name="delivery-option-${matchingProduct.id}">
          <div>
            <div class="delivery-option-date">
              ${calculateDeliveryDate(deliveryOption)}
            </div>
            <div class="delivery-option-price">
              ${deliveryOption.priceCents === 0 ? 'FREE' : `$${formatCurrency(deliveryOption.priceCents)}`} - Shipping
            </div>
          </div>
        </div>
      `
    })

    return html;
  }

  //console.log(today.add(7, 'days').format('dddd, MMMM D'));

  //document.querySelector('.js-return-to-home-link').innerHTML = calculateQuantity(); // tu

  document.querySelector('.js-order-summary').innerHTML = cartSummaryHTML;

  document.querySelectorAll('.js-delivery-option').forEach((element) => 
  {
    element.addEventListener('click', () => 
    {
      const {productId, deliveryOptionId} = element.dataset;
      updateDeliveryOption(productId, deliveryOptionId);
      renderOrderSummary();
      renderPaymentSummary();
      renderCheckoutHeader();
    });
  })

//console.log(cartSummaryHTML);

  document.querySelectorAll('.js-delete-link').forEach((link) => 
  {
    link.addEventListener('click', () => 
      {
        const productId =  link.dataset.productId;
        removeFromCart(productId);
        renderOrderSummary();
        renderPaymentSummary();
        renderCheckoutHeader();
        //document.querySelector(`.js-cart-item-container-${productId}`).remove();
        //document.querySelector('.js-return-to-home-link').innerHTML = calculateQuantity();
      });

    renderPaymentSummary();
  })

  document.querySelectorAll('.js-update-link').forEach((link) => 
  {
    link.addEventListener('click', () => 
      {
        const productId =  link.dataset.productId;
        document.querySelector(`.js-cart-item-container-${productId}`).classList.add('is-editing-quantity');
        //document.querySelector('.js-return-to-home-link').innerHTML = calculateQuantity();
      });
  })

  document.querySelectorAll('.js-save-link').forEach((link) => 
  {
    link.addEventListener('click', () => 
      {
        const productId =  link.dataset.productId;
        const newQuantity = Number(document.querySelector(`.js-quantity-input-${productId}`).value);
        
        if(newQuantity >= 0 && newQuantity < 1000)
        {
          updateQuantity(productId ,newQuantity);
          renderOrderSummary();
          renderPaymentSummary();
          renderCheckoutHeader();
          document.querySelector('.js-return-to-home-link').innerHTML = calculateQuantity();
          document.querySelector(`.js-quantity-label-${productId}`).innerHTML = newQuantity;
        }
        
        document.querySelector(`.js-cart-item-container-${productId}`).classList.remove('is-editing-quantity');
        //document.querySelector('.js-return-to-home-link').innerHTML = calculateQuantity();
      });
  })
}

export function renderPaymentSummary()
{
  let productPriceCents = 0;
  let shippingPriceCents = 0;
  let cartQuantity = 0;

  cart.forEach((cartItem) => 
  {
    let product = getProduct(cartItem.productId);
    let option = getDeliveryOption(cartItem.deliveryOptionId);

    productPriceCents += product.priceCents * cartItem.quantity;
    shippingPriceCents += option.priceCents;
    cartQuantity += cartItem.quantity;
  })

  const totalBeforeTaxCents = productPriceCents + shippingPriceCents;
  const taxCents = totalBeforeTaxCents * 0.1;

  const totalCents = totalBeforeTaxCents + taxCents;

  const paymentSummaryHTML = 
  `
    <div class="payment-summary-title">
      Order Summary
    </div>

    <div class="payment-summary-row">
      <div>Items (${cartQuantity}):</div>
      <div class="payment-summary-money">$${formatCurrency(productPriceCents)}</div>
    </div>

    <div class="payment-summary-row">
      <div>Shipping &amp; handling:</div>
      <div class="payment-summary-money">$${formatCurrency(shippingPriceCents)}</div>
    </div>

    <div class="payment-summary-row subtotal-row">
      <div>Total before tax:</div>
      <div class="payment-summary-money">$${formatCurrency(totalBeforeTaxCents)}</div>
    </div>

    <div class="payment-summary-row">
      <div>Estimated tax (10%):</div>
      <div class="payment-summary-money">$${formatCurrency(taxCents)}</div>
    </div>

    <div class="payment-summary-row total-row">
      <div>Order total:</div>
      <div class="payment-summary-money">$${formatCurrency(totalCents)}</div>
    </div>

    <button class="place-order-button button-primary js-place-order">
      Place your order
    </button>
  `

  document.querySelector('.js-payment-summary').innerHTML = paymentSummaryHTML;

  
  document.querySelector('.js-place-order').addEventListener('click', async () => 
  {
    try
    {
      const response = await fetch('https://supersimplebackend.dev/orders', 
      {
        method: 'POST', 
        headers: {'Content-Type': 'application/json'},
        body: JSON.stringify({cart: cart})
      });

      const order = await response.json();
      addOrder(order);
    }
    catch(error)
    {
      console.log('error placing order');
    }

    window.location.href = 'orders.html';
  });
}

export function renderCheckoutHeader()
{
  const headerHTML =
  `
    <div class="checkout-header-left-section">
      <a href="amazon.html">
        <img class="amazon-logo" src="images/amazon-logo.png">
        <img class="amazon-mobile-logo" src="images/amazon-mobile-logo.png">
      </a>
    </div>

    <div class="checkout-header-middle-section">
      Checkout (<a class="return-to-home-link js-return-to-home-link"
        href="amazon.html">${calculateQuantity()}</a>)
    </div>

    <div class="checkout-header-right-section">
      <img src="images/icons/checkout-lock-icon.png">
    </div>
  `
  
  document.querySelector('.js-header-content').innerHTML = headerHTML;
}

renderOrderSummary();
renderPaymentSummary();
renderCheckoutHeader();