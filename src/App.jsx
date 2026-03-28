import React, { useEffect, useRef, useState } from "react";

const initialForm = {
  tripType: "round-trip",
  from: "",
  to: "",
  departureDate: "",
  returnDate: "",
  passengers: {
    adults: 0,
    children: 0,
  },
  cabinClass: "Economy",
};

const featuredDestinations = [
  {
    city: "Grindelwald",
    note: "Swiss Alps, waterfalls, and alpine meadows.",
    action: "Fly to Zurich",
    tone: "tone-alpine",
  },
  {
    city: "Amalfi Coast",
    note: "Cliffside villages, seaside trains, and long lunches.",
    action: "Fly to Naples",
    tone: "tone-coast",
  },
  {
    city: "Taiwan",
    note: "Night markets, mountain rail, and city-to-coast range.",
    action: "Fly to Taipei",
    tone: "tone-forest",
  },
  {
    city: "New York",
    note: "Broadway, Central Park, and midnight food runs.",
    action: "Fly to New York",
    tone: "tone-city",
  },
  {
    city: "Texas",
    note: "Live music, road miles, and low winter fares.",
    action: "Fly to Dallas",
    tone: "tone-desert",
  },
  {
    city: "Santorini",
    note: "Whitewashed stays, ferry hops, and late sunsets.",
    action: "Fly to Athens",
    tone: "tone-island",
  },
];

const trendingCities = [
  {
    city: "Paris",
    image: "/assets/cities/paris.jpg",
    note: "Weekend galleries and late dinners",
  },
  {
    city: "Cancun",
    image: "/assets/cities/cancun.jpg",
    note: "Beach stays and warm short-haul escapes",
  },
  {
    city: "Tokyo",
    image: "/assets/cities/tokyo.jpg",
    note: "City nights, rail passes, and food districts",
  },
  {
    city: "Hawaii",
    image: "/assets/cities/hawaii.jpg",
    note: "Open water, island hops, and long weekends",
  },
  {
    city: "London",
    image: "/assets/cities/london.jpg",
    note: "Museums, markets, and direct overnight routes",
  },
];

const airlineLogos = [
  { name: "Delta", image: "/assets/logos/delta.svg" },
  { name: "Emirates", image: "/assets/logos/emirates.svg" },
  { name: "British Airways", image: "/assets/logos/british-airways.svg" },
  { name: "Air France", image: "/assets/logos/air-france.svg" },
  { name: "Lufthansa", image: "/assets/logos/lufthansa.svg" },
];

const highlightStats = [
  { value: "100+", label: "Airlines" },
  { value: "2M+", label: "Flights searched" },
  { value: "4.8", label: "Trustpilot rating" },
];

function formatDate(value) {
  if (!value) {
    return "Not selected";
  }

  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  }).format(new Date(`${value}T00:00:00`));
}

function parseDate(value) {
  if (!value) {
    return null;
  }

  const [year, month, day] = value.split("-").map(Number);
  return new Date(year, month - 1, day);
}

function formatDateKey(date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function startOfMonth(date) {
  return new Date(date.getFullYear(), date.getMonth(), 1);
}

function addMonths(date, count) {
  return new Date(date.getFullYear(), date.getMonth() + count, 1);
}

function sameDay(a, b) {
  return (
    a.getFullYear() === b.getFullYear() &&
    a.getMonth() === b.getMonth() &&
    a.getDate() === b.getDate()
  );
}

function isBetween(date, start, end) {
  return date > start && date < end;
}

function getCalendarDays(monthDate) {
  const monthStart = startOfMonth(monthDate);
  const gridStart = new Date(monthStart);
  gridStart.setDate(monthStart.getDate() - monthStart.getDay());

  return Array.from({ length: 42 }, (_, index) => {
    const day = new Date(gridStart);
    day.setDate(gridStart.getDate() + index);
    return day;
  });
}

function CalendarMonth({
  monthDate,
  departureDate,
  returnDate,
  tripType,
  onSelectDate,
}) {
  const monthLabel = new Intl.DateTimeFormat("en-US", {
    month: "long",
    year: "numeric",
  }).format(monthDate);

  const departure = parseDate(departureDate);
  const returning = parseDate(returnDate);
  const days = getCalendarDays(monthDate);

  return (
    <div className="calendar-month">
      <div className="calendar-month-title">{monthLabel}</div>
      <div className="calendar-weekdays">
        {["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"].map((day) => (
          <span key={day}>{day}</span>
        ))}
      </div>
      <div className="calendar-grid">
        {days.map((day) => {
          const isOutsideMonth = day.getMonth() !== monthDate.getMonth();
          const isDeparture = departure ? sameDay(day, departure) : false;
          const isReturn = returning ? sameDay(day, returning) : false;
          const inRange =
            tripType === "round-trip" && departure && returning
              ? isBetween(day, departure, returning)
              : false;

          const className = [
            "calendar-day",
            isOutsideMonth ? "is-muted" : "",
            isDeparture ? "is-departure" : "",
            isReturn ? "is-return" : "",
            inRange ? "is-range" : "",
          ]
            .filter(Boolean)
            .join(" ");

          return (
            <button
              key={formatDateKey(day)}
              type="button"
              className={className}
              onClick={() => onSelectDate(day)}
            >
              {day.getDate()}
            </button>
          );
        })}
      </div>
    </div>
  );
}

function BookingSection() {
  const [form, setForm] = useState(initialForm);
  const [errors, setErrors] = useState({});
  const [submittedTrip, setSubmittedTrip] = useState(null);
  const [isPassengerOpen, setIsPassengerOpen] = useState(false);
  const [isDateOpen, setIsDateOpen] = useState(false);
  const [isCabinOpen, setIsCabinOpen] = useState(false);
  const [calendarMonth, setCalendarMonth] = useState(() =>
    startOfMonth(new Date()),
  );
  const passengerPickerRef = useRef(null);
  const datePickerRef = useRef(null);
  const cabinPickerRef = useRef(null);

  useEffect(() => {
    function handleDocumentClick(event) {
      if (
        passengerPickerRef.current &&
        !passengerPickerRef.current.contains(event.target)
      ) {
        setIsPassengerOpen(false);
      }

      if (
        datePickerRef.current &&
        !datePickerRef.current.contains(event.target)
      ) {
        setIsDateOpen(false);
      }

      if (
        cabinPickerRef.current &&
        !cabinPickerRef.current.contains(event.target)
      ) {
        setIsCabinOpen(false);
      }
    }

    document.addEventListener("mousedown", handleDocumentClick);
    return () => document.removeEventListener("mousedown", handleDocumentClick);
  }, []);

  function handleChange(event) {
    const { name, value } = event.target;

    setForm((currentForm) => {
      if (name === "tripType" && value === "one-way") {
        return {
          ...currentForm,
          tripType: value,
          returnDate: "",
        };
      }

      return {
        ...currentForm,
        [name]: value,
      };
    });

    setErrors((currentErrors) => ({
      ...currentErrors,
      [name]: "",
    }));
  }

  function handleTripTypeSelect(nextTripType) {
    setForm((currentForm) => {
      if (nextTripType === "one-way") {
        return {
          ...currentForm,
          tripType: nextTripType,
          returnDate: "",
        };
      }

      return {
        ...currentForm,
        tripType: nextTripType,
      };
    });

    setErrors((currentErrors) => ({
      ...currentErrors,
      returnDate: "",
    }));
  }

  function adjustPassengerCount(type, delta) {
    setForm((currentForm) => ({
      ...currentForm,
      passengers: {
        ...currentForm.passengers,
        [type]: Math.max(0, currentForm.passengers[type] + delta),
      },
    }));
  }

  function swapRoute() {
    setForm((currentForm) => ({
      ...currentForm,
      from: currentForm.to,
      to: currentForm.from,
    }));
  }

  function handleCalendarSelect(day) {
    const selectedKey = formatDateKey(day);

    setForm((currentForm) => {
      if (currentForm.tripType === "one-way") {
        return {
          ...currentForm,
          departureDate: selectedKey,
        };
      }

      if (
        !currentForm.departureDate ||
        (currentForm.departureDate && currentForm.returnDate)
      ) {
        return {
          ...currentForm,
          departureDate: selectedKey,
          returnDate: "",
        };
      }

      if (selectedKey < currentForm.departureDate) {
        return {
          ...currentForm,
          departureDate: selectedKey,
          returnDate: "",
        };
      }

      return {
        ...currentForm,
        returnDate: selectedKey,
      };
    });

    setErrors((currentErrors) => ({
      ...currentErrors,
      departureDate: "",
      returnDate: "",
    }));
  }

  function validateForm() {
    const nextErrors = {};

    if (!form.from.trim()) {
      nextErrors.from = "Enter a departure city.";
    }

    if (!form.to.trim()) {
      nextErrors.to = "Enter an arrival city.";
    }

    if (
      form.from.trim() &&
      form.to.trim() &&
      form.from.trim().toLowerCase() === form.to.trim().toLowerCase()
    ) {
      nextErrors.to = "Choose a different destination.";
    }

    if (!form.departureDate) {
      nextErrors.departureDate = "Select a departure date.";
    }

    if (form.tripType === "round-trip" && !form.returnDate) {
      nextErrors.returnDate = "Select a return date.";
    }

    if (
      form.tripType === "round-trip" &&
      form.departureDate &&
      form.returnDate &&
      form.returnDate < form.departureDate
    ) {
      nextErrors.returnDate = "Return date must be after departure.";
    }

    return nextErrors;
  }

  function handleSubmit(event) {
    event.preventDefault();

    const nextErrors = validateForm();

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      return;
    }

    setErrors({});
    setSubmittedTrip({
      ...form,
      passengers: { ...form.passengers },
      from: form.from.trim(),
      to: form.to.trim(),
    });
    setIsPassengerOpen(false);
    setIsDateOpen(false);
    setIsCabinOpen(false);
  }

  const totalPassengers = form.passengers.adults + form.passengers.children;

  return (
    <section className="section booking-section" id="booking">
      <div className="section-heading">
        <h2>Book your trip</h2>
        <p>
          Enter the route and travel details. We&apos;ll summarize the trip
          before any next step.
        </p>
      </div>
      <div className="booking-card">
        {submittedTrip ? (
          <div className="confirmation">
            <h3>Trip summary</h3>
            <dl className="summary-grid">
              <div>
                <dt>Trip type</dt>
                <dd>{submittedTrip.tripType === "round-trip" ? "Round-trip" : "One-way"}</dd>
              </div>
              <div>
                <dt>Route</dt>
                <dd>
                  {submittedTrip.from} to {submittedTrip.to}
                </dd>
              </div>
              <div>
                <dt>Departure</dt>
                <dd>{formatDate(submittedTrip.departureDate)}</dd>
              </div>
              <div>
                <dt>Return</dt>
                <dd>
                  {submittedTrip.tripType === "round-trip"
                    ? formatDate(submittedTrip.returnDate)
                    : "No return selected"}
                </dd>
              </div>
              <div>
                <dt>Passengers</dt>
                <dd>
                  {submittedTrip.passengers.adults + submittedTrip.passengers.children}
                  {" "}total ({submittedTrip.passengers.adults} adults,{" "}
                  {submittedTrip.passengers.children} children)
                </dd>
              </div>
              <div>
                <dt>Cabin class</dt>
                <dd>{submittedTrip.cabinClass}</dd>
              </div>
            </dl>
            <div className="confirmation-actions">
              <button
                type="button"
                className="secondary-button"
                onClick={() => setSubmittedTrip(null)}
              >
                Edit details
              </button>
              <button
                type="button"
                className="primary-button"
                onClick={() => {
                  setForm(initialForm);
                  setErrors({});
                  setSubmittedTrip(null);
                  setIsPassengerOpen(false);
                  setIsDateOpen(false);
                }}
              >
                New search
              </button>
            </div>
          </div>
        ) : (
          <form className="booking-form" onSubmit={handleSubmit} noValidate>
            <div className="trip-toggle">
              <div
                className="trip-segment"
                role="radiogroup"
                aria-label="Trip type"
                data-trip-type={form.tripType}
              >
                <button
                  type="button"
                  role="radio"
                  aria-checked={form.tripType === "round-trip"}
                  className={form.tripType === "round-trip" ? "is-active" : ""}
                  onClick={() => handleTripTypeSelect("round-trip")}
                >
                  Round trip
                </button>
                <button
                  type="button"
                  role="radio"
                  aria-checked={form.tripType === "one-way"}
                  className={form.tripType === "one-way" ? "is-active" : ""}
                  onClick={() => handleTripTypeSelect("one-way")}
                >
                  One-way
                </button>
              </div>
            </div>

            <div className="search-row">
              <div className="field route-field">
                <label htmlFor="from">From</label>
                <div className="input-shell">
                  <input
                    id="from"
                    name="from"
                    type="text"
                    placeholder="Leaving from"
                    value={form.from}
                    onChange={handleChange}
                  />
                </div>
                {errors.from ? <p className="field-error">{errors.from}</p> : null}
              </div>

              <div className="swap-cell">
                <button
                  type="button"
                  className="swap-button"
                  aria-label="Swap origin and destination"
                  onClick={swapRoute}
                >
                  Swap
                </button>
              </div>

              <div className="field route-field">
                <label htmlFor="to">To</label>
                <div className="input-shell">
                  <input
                    id="to"
                    name="to"
                    type="text"
                    placeholder="Going to"
                    value={form.to}
                    onChange={handleChange}
                  />
                </div>
                {errors.to ? <p className="field-error">{errors.to}</p> : null}
              </div>

              <div className="field compact-field">
                <label htmlFor="passengerCount">Travelers</label>
                <div className="passenger-picker" ref={passengerPickerRef}>
                  <button
                    type="button"
                    id="passengerCount"
                    className="passenger-trigger"
                    onClick={() => setIsPassengerOpen((current) => !current)}
                    aria-expanded={isPassengerOpen}
                    aria-haspopup="dialog"
                  >
                    <span>
                      {form.passengers.adults} adult{form.passengers.adults === 1 ? "" : "s"},{" "}
                      {form.passengers.children} child{form.passengers.children === 1 ? "" : "ren"}
                    </span>
                  </button>
                  {isPassengerOpen ? (
                    <div className="passenger-panel" role="dialog" aria-label="Select travelers">
                      <div className="passenger-row">
                        <p>Adults</p>
                        <div className="count-controls">
                          <button
                            type="button"
                            className="count-button"
                            aria-label="Decrease adults"
                            onClick={() => adjustPassengerCount("adults", -1)}
                            disabled={form.passengers.adults === 0}
                          >
                            -
                          </button>
                          <output aria-live="polite" className="count-value">
                            {form.passengers.adults}
                          </output>
                          <button
                            type="button"
                            className="count-button"
                            aria-label="Increase adults"
                            onClick={() => adjustPassengerCount("adults", 1)}
                          >
                            +
                          </button>
                        </div>
                      </div>
                      <div className="passenger-row">
                        <p>Children</p>
                        <div className="count-controls">
                          <button
                            type="button"
                            className="count-button"
                            aria-label="Decrease children"
                            onClick={() => adjustPassengerCount("children", -1)}
                            disabled={form.passengers.children === 0}
                          >
                            -
                          </button>
                          <output aria-live="polite" className="count-value">
                            {form.passengers.children}
                          </output>
                          <button
                            type="button"
                            className="count-button"
                            aria-label="Increase children"
                            onClick={() => adjustPassengerCount("children", 1)}
                          >
                            +
                          </button>
                        </div>
                      </div>
                    </div>
                  ) : null}
                </div>
              </div>

              <div className="field compact-field">
                <label htmlFor="cabinClass">Cabin class</label>
                <div className="cabin-picker" ref={cabinPickerRef}>
                  <button
                    type="button"
                    id="cabinClass"
                    className="cabin-trigger"
                    onClick={() => setIsCabinOpen((current) => !current)}
                    aria-expanded={isCabinOpen}
                    aria-haspopup="listbox"
                  >
                    <span>{form.cabinClass}</span>
                  </button>
                  {isCabinOpen ? (
                    <div className="cabin-panel" role="listbox" aria-label="Select cabin class">
                      {["Economy", "Premium Economy", "Business", "First"].map((option) => (
                        <button
                          key={option}
                          type="button"
                          className={
                            form.cabinClass === option
                              ? "cabin-option is-selected"
                              : "cabin-option"
                          }
                          onClick={() => {
                            setForm((currentForm) => ({
                              ...currentForm,
                              cabinClass: option,
                            }));
                            setIsCabinOpen(false);
                          }}
                        >
                          {option}
                        </button>
                      ))}
                    </div>
                  ) : null}
                </div>
              </div>

              <div className="field compact-field">
                <label htmlFor="dateTrigger">Dates</label>
                <div className="date-picker" ref={datePickerRef}>
                  <button
                    type="button"
                    id="dateTrigger"
                    className="date-trigger"
                    onClick={() => setIsDateOpen((current) => !current)}
                    aria-expanded={isDateOpen}
                    aria-haspopup="dialog"
                  >
                    {form.departureDate
                      ? `${formatDate(form.departureDate)}${
                          form.tripType === "round-trip" && form.returnDate
                            ? ` - ${formatDate(form.returnDate)}`
                            : ""
                        }`
                      : "Select dates"}
                  </button>
                  {isDateOpen ? (
                    <div className="date-panel" role="dialog" aria-label="Select travel dates">
                      <div className="date-summary">
                        <div>
                          <span>Departure</span>
                          <strong>{form.departureDate ? formatDate(form.departureDate) : "Select"}</strong>
                        </div>
                        <div>
                          <span>Return</span>
                          <strong>
                            {form.tripType === "one-way"
                              ? "One-way"
                              : form.returnDate
                                ? formatDate(form.returnDate)
                                : "Select"}
                          </strong>
                        </div>
                      </div>
                      <div className="calendar-header">
                        <button
                          type="button"
                          className="calendar-nav"
                          aria-label="Previous month"
                          onClick={() => setCalendarMonth((current) => addMonths(current, -1))}
                        >
                          Prev
                        </button>
                        <button
                          type="button"
                          className="calendar-nav"
                          aria-label="Next month"
                          onClick={() => setCalendarMonth((current) => addMonths(current, 1))}
                        >
                          Next
                        </button>
                      </div>
                      <CalendarMonth
                        monthDate={calendarMonth}
                        departureDate={form.departureDate}
                        returnDate={form.returnDate}
                        tripType={form.tripType}
                        onSelectDate={handleCalendarSelect}
                      />
                    </div>
                  ) : null}
                </div>
                {errors.departureDate ? (
                  <p className="field-error">{errors.departureDate}</p>
                ) : null}
                {errors.returnDate ? (
                  <p className="field-error">{errors.returnDate}</p>
                ) : null}
              </div>
            </div>

            <div className="form-actions">
              <button type="submit" className="primary-button">
                Search
              </button>
            </div>
          </form>
        )}
      </div>
    </section>
  );
}

function DiscoverySection() {
  return (
    <>
      <section className="section editorial-flow" id="destinations">
        <div className="showcase-layout">
          <div className="story-section">
            <div className="story-copy">
              <p className="section-kicker">Discover Amazing Destinations</p>
              <h2>
                You already know where <span>you want to go.</span>
              </h2>
              <p>
                Northbound checks routes, timing, and cabin choices in one place so
                you can search, compare, and move quickly without visual clutter.
              </p>
            </div>
            <div className="story-stats">
              {highlightStats.map((stat) => (
                <div key={stat.label} className="story-stat">
                  <strong>{stat.value}</strong>
                  <span>{stat.label}</span>
                </div>
              ))}
            </div>
          </div>
          <div className="destination-grid">
            {featuredDestinations.map((destination) => (
              <article
                key={destination.city}
                className={`destination-card ${destination.tone}`}
              >
                <div className="destination-media" />
                <div className="destination-body">
                  <h3>Explore {destination.city}</h3>
                  <p>{destination.note}</p>
                  <button type="button" className="destination-link">
                    {destination.action}
                  </button>
                </div>
              </article>
            ))}
          </div>
        </div>

        <div className="trending-section" id="trending">
          <div className="discovery-header">
            <p className="section-kicker">Trending now</p>
          </div>
          <div className="trending-strip">
            {trendingCities.map((item) => (
              <article
                key={item.city}
                className="trending-card"
                style={{ backgroundImage: `url(${item.image})` }}
              >
                <div className="trending-card-content">
                  <p>{item.city}</p>
                  <span>{item.note}</span>
                  <strong>Explore destination</strong>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="section airline-section">
        <div className="airline-wall" aria-label="Airlines we compare">
          <div className="airline-track">
            {[...airlineLogos, ...airlineLogos].map((airline, index) => (
              <div
                key={`${airline.name}-${index}`}
                className="airline-logo-card"
                aria-hidden={index >= airlineLogos.length}
              >
                <img src={airline.image} alt={airline.name} className="airline-logo" />
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="section utility-band" id="planning">
        <div className="utility-section">
          <div className="utility-card">
            <div>
              <p className="utility-label">New</p>
              <h3>Ask Northbound anything about your trip</h3>
              <p>
                Use the planner to check route timing, compare return windows, and
                pressure-test itineraries before you book.
              </p>
            </div>
            <button type="button" className="secondary-button">
              Open travel guide
            </button>
          </div>
          <div className="utility-card">
            <div>
              <p className="utility-label">Promotion</p>
              <h3>Get 1,000 off your first flight</h3>
              <p>
                Create an account later and apply the welcome offer when you move
                from planning into booking.
              </p>
            </div>
            <button type="button" className="secondary-button">
              Claim offer
            </button>
          </div>
        </div>
        <div className="trivia-section">
          <p>
            <strong>Northbound trivia:</strong> nonstop schedules often look
            pricier at first glance, but the full journey cost usually drops once
            overnight layovers and airport transfers disappear.
          </p>
        </div>
      </section>
    </>
  );
}

export default function App() {
  const [theme, setTheme] = useState("light");

  useEffect(() => {
    document.documentElement.setAttribute("data-theme", theme);
    document.body.setAttribute("data-theme", theme);
    return () => {
      document.documentElement.removeAttribute("data-theme");
      document.body.removeAttribute("data-theme");
    };
  }, [theme]);

  return (
    <div className="page-shell" data-theme={theme}>
      <header className="site-header">
        <div className="brand">Northbound Air</div>
        <nav className="site-nav" aria-label="Main navigation">
          <a href="#destinations">Destinations</a>
          <a href="#trending">Trending</a>
          <a href="#planning">Planning</a>
          <a href="#support">Support</a>
        </nav>
        <div className="header-actions">
          <button
            type="button"
            className="theme-switch"
            onClick={() =>
              setTheme((currentTheme) =>
                currentTheme === "light" ? "dark" : "light",
              )
            }
            aria-label={`Switch to ${theme === "light" ? "dark" : "light"} mode`}
            aria-pressed={theme === "dark"}
          >
            <span className="theme-switch-track">
              <span className="theme-switch-icon theme-switch-sun" aria-hidden="true">
                <svg viewBox="0 0 24 24" focusable="false">
                  <circle cx="12" cy="12" r="4" />
                  <path d="M12 2v3" />
                  <path d="M12 19v3" />
                  <path d="M4.93 4.93l2.12 2.12" />
                  <path d="M16.95 16.95l2.12 2.12" />
                  <path d="M2 12h3" />
                  <path d="M19 12h3" />
                  <path d="M4.93 19.07l2.12-2.12" />
                  <path d="M16.95 7.05l2.12-2.12" />
                </svg>
              </span>
              <span className="theme-switch-icon theme-switch-moon" aria-hidden="true">
                <svg viewBox="0 0 24 24" focusable="false">
                  <path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8Z" />
                </svg>
              </span>
              <span className="theme-switch-thumb" aria-hidden="true" />
            </span>
          </button>
          <a href="#booking" className="primary-button">
            Book flight
          </a>
        </div>
      </header>

      <main>
        <section className="hero">
          <div className="hero-copy">
            <p className="section-kicker">International and regional flights</p>
            <h1>Choose a route, set your dates, and review your trip in one place.</h1>
            <p className="hero-text">
              Northbound Air keeps booking simple: clear route entry, one-way or
              round-trip planning, and practical fare options without the usual
              clutter.
            </p>
            <div className="hero-actions">
              <a href="#booking" className="primary-button">
                Start booking
              </a>
              <a className="text-link" href="#planning">
                View travel planning
              </a>
            </div>
          </div>

          <div className="hero-panel">
            <div className="hero-panel-row">
              <span>Popular route</span>
              <strong>New York to Lisbon</strong>
            </div>
            <div className="hero-panel-row">
              <span>Cabin options</span>
              <strong>Economy to First</strong>
            </div>
            <div className="hero-panel-row">
              <span>Trip setup</span>
              <strong>One-way or round-trip</strong>
            </div>
          </div>
        </section>

        <BookingSection />
        <DiscoverySection />
      </main>

      <footer className="site-footer" id="support">
        <p>Northbound Air</p>
        <p>Support for booking changes, route questions, and travel planning.</p>
      </footer>
    </div>
  );
}
