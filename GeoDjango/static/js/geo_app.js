var map = L.map("map").setView([51.505, -0.09], 13); // Default to London coordinates

// Initialize tile layer
L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
  attribution: "&copy; OpenStreetMap contributors",
}).addTo(map);

// Add a marker to the map(default to London coordinates)
var marker = L.marker([51.505, -0.09], {
  draggable: true,
}).addTo(map);

// Function to update latitude and longitude input based on marker position
function updateMarker(lat, lng) {
  marker.setLatLng([lat, lng]);
  document.getElementById("latitude").value = lat.toFixed(6);
  document.getElementById("longitude").value = lng.toFixed(6);
}

// Handle click event on the map
map.on("click", function (e) {
  updateMarker(e.latlng.lat, e.latlng.lng);
});

// 從隱藏欄位讀取 CSRF Token
var csrfToken = document.querySelector('[name=csrfmiddlewaretoken]').value;

// Handle form submission
document.getElementById("locationForm").addEventListener("submit", function (e) {
  e.preventDefault();
  var latitude = document.getElementById("latitude").value;
  var longitude = document.getElementById("longitude").value;
  var formData = new FormData();
  formData.append("latitude", latitude);
  formData.append("longitude", longitude);
  fetch("/submit_location/", {
    method: "POST",
    body: formData,
    // headers: { "X-CSRFTOKEN": csrfToken }
  })
    .then(function (response) {
      if (!response.ok) {
        alert(response.status + "!! Location submitted FAILED!");
      } else {
        alert("Location submitted successfully!");
      }
    })
    .catch(function (error) {
      console.error("Error submitted location:", error);
    });
});

// Function to perform seatch using OpenStreetMap Nominatim API
function performSearch(query) {
  fetch("https://nominatim.openstreetmap.org/search?format=json&q=" + query)
    .then(function (response) {
      return response.json();
    })
    .then(function (data) {
      console.log(data);
      if (data && data.length > 0) {
        var result = data[0];
        var lat = parseFloat(result.lat);
        var lng = parseFloat(result.lon);

        // Set map view to the searched location
        map.setView([lat, lng], 13);
        updateMarker(lat, lng); // update marker position
      } else {
        console.error("Location not found");
      }
    })
    .catch(function (error) {
      console.error("Error search location:", error);
    });
}

// Hook up the search button clcick event
document.getElementById("searchButton").addEventListener("click", function () {
  var query = document.getElementById("searchInput").value;
  performSearch(query);
});

// Attempt to get user's current location using geolocation API
if (navigator.geolocation) {
  navigator.geolocation.getCurrentPosition(
    function (position) {
      var userLatLng = [position.coords.latitude, position.coords.longitude];

      // Set map view to user's current location
      map.setView(userLatLng, 13);
      updateMarker(userLatLng[0], userLatLng[1]);
    },
    function (error) {
      console.error("Error getting user locaiton: ", error);
    }
  );
} else {
  console.error("Geolocation is not supported by this bowser!");
}
