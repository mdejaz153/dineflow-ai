function ReservationBookingForm({
  guestCount,
  reservationDate,
  reservationHour,
  reservationMinute,
  reservationPeriod,
  specialRequest,
  checkingAvailability,
  onGuestCountChange,
  onDateChange,
  onHourChange,
  onMinuteChange,
  onPeriodChange,
  onSpecialRequestChange,
  onSubmit,
}) {
  const hours = Array.from(
    { length: 12 },
    (_, index) => index + 1
  );

  return (
    <section className="reservation-booking">
      <div className="reservation-booking-head">
        <div>
          <span>RESERVATIONS</span>

          <h3>Find your table.</h3>
        </div>

        <p>
          Choose your party size, date and
          preferred dining time.
        </p>
      </div>

      <form
        className="reservation-form"
        onSubmit={onSubmit}
      >
        <div className="reservation-field">
          <label htmlFor="reservation-guests">
            Guests
          </label>

          <input
            id="reservation-guests"
            type="number"
            min="1"
            max="20"
            value={guestCount}
            onChange={(e) =>
              onGuestCountChange(
                e.target.value
              )
            }
            placeholder="4"
            required
          />

          <small>
            Up to 20 guests
          </small>
        </div>

        <div className="reservation-field">
          <label htmlFor="reservation-date">
            Date
          </label>

          <input
            id="reservation-date"
            type="date"
            value={reservationDate}
            onChange={(e) =>
              onDateChange(
                e.target.value
              )
            }
            required
          />

          <small>
            Select your preferred day
          </small>
        </div>

        <div className="reservation-field reservation-time-field">
          <label>
            Time
          </label>

          <div className="reservation-time">
            <select
              aria-label="Reservation hour"
              value={reservationHour}
              onChange={(e) =>
                onHourChange(
                  e.target.value
                )
              }
              required
            >
              <option value="">
                Hour
              </option>

              {hours.map((hour) => (
                <option
                  key={hour}
                  value={hour}
                >
                  {hour}
                </option>
              ))}
            </select>

            <span>:</span>

            <select
              aria-label="Reservation minute"
              value={reservationMinute}
              onChange={(e) =>
                onMinuteChange(
                  e.target.value
                )
              }
            >
              <option value="00">
                00
              </option>

              <option value="15">
                15
              </option>

              <option value="30">
                30
              </option>

              <option value="45">
                45
              </option>
            </select>

            <select
              aria-label="AM or PM"
              value={reservationPeriod}
              onChange={(e) =>
                onPeriodChange(
                  e.target.value
                )
              }
            >
              <option value="AM">
                AM
              </option>

              <option value="PM">
                PM
              </option>
            </select>
          </div>

          <small>
            15-minute intervals
          </small>
        </div>

        <div className="reservation-field reservation-request-field">
          <label htmlFor="reservation-request">
            Special request
          </label>

          <textarea
            id="reservation-request"
            value={specialRequest}
            onChange={(e) =>
              onSpecialRequestChange(
                e.target.value
              )
            }
            placeholder="Window side, birthday setup, accessibility needs..."
            rows="3"
          />

          <small>
            Optional
          </small>
        </div>

        <div className="reservation-submit">
          <div>
            <span>
              READY WHEN YOU ARE
            </span>

            <p>
              We'll show tables that fit
              your party and selected time.
            </p>
          </div>

          <button
            type="submit"
            className="reservation-check-button"
            disabled={
              checkingAvailability
            }
          >
            {checkingAvailability
              ? "Checking..."
              : "Check availability"}
          </button>
        </div>
      </form>
    </section>
  );
}

export default ReservationBookingForm;