// console.log(mapToken);

console.log("coordinates:", coordinates);
console.log(typeof coordinates);
console.log(Array.isArray(coordinates));
maptilersdk.config.apiKey = mapToken;

const map = new maptilersdk.Map({
    container: 'map', // container's id or the HTML element in which the SDK will render the map
    style: maptilersdk.MapStyle.STREETS,
    center: coordinates, // starting position [lng, lat]
    zoom: 9 // starting zoom
    
});

// console.log(coordinates);
const marker = new maptilersdk.Marker({color: "red"})
  .setLngLat(coordinates)
  .addTo(map);