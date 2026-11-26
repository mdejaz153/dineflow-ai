import {
  MapContainer,
  TileLayer,
  Marker,
  Popup,
} from "react-leaflet";

import "leaflet/dist/leaflet.css";

import L from "leaflet";

import markerIcon2x from
  "leaflet/dist/images/marker-icon-2x.png";

import markerIcon from
  "leaflet/dist/images/marker-icon.png";

import markerShadow from
  "leaflet/dist/images/marker-shadow.png";

// ========================================
// LEAFLET MARKER FIX FOR VITE
// ========================================

delete L.Icon.Default.prototype._getIconUrl;

L.Icon.Default.mergeOptions({
  iconRetinaUrl: markerIcon2x,
  iconUrl: markerIcon,
  shadowUrl: markerShadow,
});

// ========================================
// RESTAURANT
// ========================================

const RESTAURANT = {
  name: "DineFlow Restaurant",

  latitude: 30.3165,
  longitude: 78.0322,

  address:
    "Dehradun, Uttarakhand, India",
};

function RestaurantLocation() {
  const position = [
    RESTAURANT.latitude,
    RESTAURANT.longitude,
  ];

  // ========================================
  // DIRECTIONS
  // ========================================

  const handleDirections = () => {
    const destination =
      `${RESTAURANT.latitude},${RESTAURANT.longitude}`;

    const url =
      `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(
        destination
      )}`;

    window.open(
      url,
      "_blank",
      "noopener,noreferrer"
    );
  };

  return (
    <section className="location-component">
      {/* INFORMATION */}

      <div className="location-information">
        <span className="location-kicker">
          VISIT US
        </span>

        <h3>
          Find your way to
          <br />
          DineFlow.
        </h3>

        <p className="location-description">
          Join us for your next meal.
          Open directions instantly and
          let Maps guide you to the
          restaurant.
        </p>

        <div className="location-detail">
          <span>RESTAURANT</span>

          <strong>
            {RESTAURANT.name}
          </strong>
        </div>

        <div className="location-detail">
          <span>LOCATION</span>

          <strong>
            {RESTAURANT.address}
          </strong>
        </div>

        <button
          type="button"
          className="directions-button"
          onClick={handleDirections}
        >
          Get Directions
          <span aria-hidden="true">
            ↗
          </span>
        </button>

        <small className="map-credit">
          Map data © OpenStreetMap
          contributors
        </small>
      </div>

      {/* MAP */}

      <div className="location-map-shell">
        <div className="location-map-label">
          <span>
            DINEFLOW
          </span>

          <small>
            DEHRADUN
          </small>
        </div>

        <MapContainer
          center={position}
          zoom={14}
          scrollWheelZoom={false}
          className="dineflow-map"
        >
          <TileLayer
            attribution="&copy; OpenStreetMap contributors"
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          />

          <Marker position={position}>
            <Popup>
              <strong>
                {RESTAURANT.name}
              </strong>

              <br />

              {RESTAURANT.address}
            </Popup>
          </Marker>
        </MapContainer>
      </div>
    </section>
  );
}

export default RestaurantLocation;