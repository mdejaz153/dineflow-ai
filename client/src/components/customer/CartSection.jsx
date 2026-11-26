function CartSection({
  cart,
  placingOrder,
  onIncrease,
  onDecrease,
  onRemove,
  onClear,
  onPlaceOrder,
}) {
  // ========================================
  // CART TOTALS
  // Display only.
  // Backend calculates secure final total.
  // ========================================

  const cartTotal = cart.reduce(
    (total, item) =>
      total +
      Number(item.price) * item.quantity,
    0
  );

  const cartItemCount = cart.reduce(
    (total, item) =>
      total + item.quantity,
    0
  );

  // ========================================
  // EMPTY CART
  // ========================================

  if (cart.length === 0) {
    return (
      <section className="cart-component">
        <div className="cart-empty">
          <span>YOUR CART</span>

          <h3>
            Your table is waiting.
          </h3>

          <p>
            Add a few dishes from the menu
            and they will appear here.
          </p>
        </div>
      </section>
    );
  }

  // ========================================
  // UI
  // ========================================

  return (
    <section className="cart-component">
      {/* CART HEADER */}

      <div className="cart-topline">
        <div>
          <span className="cart-kicker">
            YOUR SELECTION
          </span>

          <h3>
            {cartItemCount}{" "}
            {cartItemCount === 1
              ? "item"
              : "items"}
          </h3>
        </div>

        <button
          type="button"
          className="cart-clear-button"
          onClick={onClear}
          disabled={placingOrder}
        >
          Clear cart
        </button>
      </div>

      {/* CART ITEMS */}

      <div className="cart-items">
        {cart.map((item) => {
          const subtotal =
            Number(item.price) *
            item.quantity;

          return (
            <article
              className="cart-item"
              key={item.id}
            >
              {/* Decorative dish marker */}

              <div className="cart-item-art">
                <span>
                  {item.name
                    ?.charAt(0)
                    ?.toUpperCase()}
                </span>
              </div>

              {/* Item information */}

              <div className="cart-item-info">
                <h3>
                  {item.name}
                </h3>

                <p>
                  ₹
                  {Number(
                    item.price
                  ).toFixed(2)}
                  {" each"}
                </p>

                <button
                  type="button"
                  className="cart-remove-button"
                  onClick={() =>
                    onRemove(item.id)
                  }
                  disabled={placingOrder}
                >
                  Remove
                </button>
              </div>

              {/* Quantity stepper */}

              <div className="cart-item-controls">
                <div className="cart-stepper">
                  <button
                    type="button"
                    aria-label={`Decrease ${item.name} quantity`}
                    onClick={() =>
                      onDecrease(item.id)
                    }
                    disabled={placingOrder}
                  >
                    −
                  </button>

                  <span>
                    {item.quantity}
                  </span>

                  <button
                    type="button"
                    aria-label={`Increase ${item.name} quantity`}
                    onClick={() =>
                      onIncrease(item.id)
                    }
                    disabled={placingOrder}
                  >
                    +
                  </button>
                </div>

                <strong>
                  ₹{subtotal.toFixed(2)}
                </strong>
              </div>
            </article>
          );
        })}
      </div>

      {/* CART SUMMARY */}

      <div className="cart-summary">
        <div className="cart-summary-row">
          <span>
            Items
          </span>

          <strong>
            {cartItemCount}
          </strong>
        </div>

        <div className="cart-summary-row">
          <span>
            Subtotal
          </span>

          <strong>
            ₹{cartTotal.toFixed(2)}
          </strong>
        </div>

        <p className="cart-secure-note">
          Final order total is verified
          securely by DineFlow before the
          order is created.
        </p>

        <div className="cart-total-row">
          <span>
            Total
          </span>

          <strong>
            ₹{cartTotal.toFixed(2)}
          </strong>
        </div>

        <button
          type="button"
          className="cart-place-button"
          onClick={onPlaceOrder}
          disabled={placingOrder}
        >
          {placingOrder
            ? "Placing your order..."
            : "Place Order"}
        </button>
      </div>
    </section>
  );
}

export default CartSection;