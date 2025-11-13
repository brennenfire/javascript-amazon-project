import {cart, removeFromCart, calculateQuantity, updateQuantity, updateDeliveryOption} from '../data/cart.js';
import {products, getProduct} from '../data/products.js';
import {formatCurrency} from './utils/money.js';
import {deliveryOptions, getDeliveryOption} from '../data/delivery.js';
import dayjs from 'https://unpkg.com/supersimpledev@8.5.0/dayjs/esm/index.js';
import {hello} from 'https://unpkg.com/supersimpledev@1.0.1/hello.esm.js';

//hello();

function renderOrderSummary()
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
          Delivery date: ${dayjs().add(deliveryOption.deliveryDays, 'days').format('dddd, MMMM D')}
        </div>

        <div class="cart-item-details-grid">
          <img class="product-image"
            src="${matchingProduct.image}">

          <div class="cart-item-details">
            <div class="product-name">
              ${matchingProduct.name}
            </div>
            <div class="product-price">
              $${formatCurrency(matchingProduct.priceCents)}
            </div>
            <div class="product-quantity">
              <span>
                Quantity: <span class="quantity-label js-quantity-label">${cartItem.quantity}</span>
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
              ${dayjs().add(deliveryOption.deliveryDays, 'days').format('dddd, MMMM D')}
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

  document.querySelector('.js-return-to-home-link').innerHTML = calculateQuantity();

  document.querySelector('.js-order-summary').innerHTML = cartSummaryHTML;

  document.querySelectorAll('.js-delivery-option').forEach((element) => 
  {
    element.addEventListener('click', () => 
    {
      const {productId, deliveryOptionId} = element.dataset;
      updateDeliveryOption(productId, deliveryOptionId);
      renderOrderSummary();
    });
  })

//console.log(cartSummaryHTML);

  document.querySelectorAll('.js-delete-link').forEach((link) => 
  {
    link.addEventListener('click', () => 
      {
        const productId =  link.dataset.productId;
        removeFromCart(productId);
        document.querySelector(`.js-cart-item-container-${productId}`).remove();
        document.querySelector('.js-return-to-home-link').innerHTML = calculateQuantity();
      });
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
          document.querySelector('.js-return-to-home-link').innerHTML = calculateQuantity();
          document.querySelector('.js-quantity-label').innerHTML = newQuantity;
        }
        
        document.querySelector(`.js-cart-item-container-${productId}`).classList.remove('is-editing-quantity');
        //document.querySelector('.js-return-to-home-link').innerHTML = calculateQuantity();
      });
  })
}

function renderPaymentSummary()
{
  let productPriceCents = 0;
  let shippingPriceCents = 0;

  cart.forEach((cartItem) => 
  {
    let product = getProduct(cartItem.productId);
    let option = getDeliveryOption(cartItem.deliveryOptionId);

    productPriceCents += product.priceCents * cartItem.quantity;
    shippingPriceCents += option.priceCents;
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
      <div>Items (3):</div>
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

    <button class="place-order-button button-primary">
      Place your order
    </button>
  `

  console.log(paymentSummaryHTML);

  document.querySelector('.js-payment-summary').innerHTML = paymentSummaryHTML;

}

renderOrderSummary();
renderPaymentSummary();


//hello();