
/* ================= GLOBAL STATE ================= */

let watchId = null;
let userLat = null;
let userLng = null;
let lastUpdateTime = 0;

let currentBikeIndex = 0;
let bikeInterval = null;

/* ================= ROUTE STOPS ================= */

const stops = [
{ name:"Bangalore", lat:12.9716, lng:77.5946, status:"pending" },
{ name:"Bidadi", lat:12.7964, lng:77.3849, status:"pending" },
{ name:"Ramanagara", lat:12.7200, lng:77.2813, status:"pending" },
{ name:"Channapatna", lat:12.6518, lng:77.2067, status:"pending" },
{ name:"Mandya", lat:12.5218, lng:76.8951, status:"pending" },
{ name:"Mysore", lat:12.2958, lng:76.6394, status:"pending" },
{ name:"Gundlupet", lat:11.8081, lng:76.6916, status:"pending" },
{ name:"Bandipur", lat:11.6545, lng:76.6288, status:"pending" },
{ name:"Muthanga", lat:11.6659, lng:76.3545, status:"pending" },
{ name:"Sulthan Bathery", lat:11.6623, lng:76.2586, status:"pending" }
];

/* ================= SCROLL ================= */

function scrollToApp(){
document.getElementById("app")
.scrollIntoView({behavior:"smooth"});
}

/* ================= DAYS ================= */

function setDay(day){

let view=document.getElementById("view");

if(day==1){
view.innerHTML=`
<h2>🌄 Day 1 - Nature Ride</h2>
<div class="card">Edakkal Caves</div>
<div class="card">Pookode Lake</div>
<div class="card">Lakkidi View Point</div>
`;
}

if(day==2){
view.innerHTML=`
<h2>🏔 Day 2 - Adventure</h2>
<div class="card">Chembra Peak</div>
<div class="card">Banasura Dam</div>
<div class="card">900 Kandi Glass Bridge</div>
`;
}

if(day==3){
view.innerHTML=`
<h2>🌲 Day 3 - Forest Ride</h2>
<div class="card">Kuruva Island</div>
<div class="card">Wildlife Safari</div>
<div class="card">Tea Estate Ride</div>
`;
}
}

/* ================= ROUTE PANEL ================= */

function openRoute(){
document.getElementById("sheet").style.bottom="0";
document.getElementById("overlay").style.display="block";
document.body.classList.add("noScroll");
renderRoute();
}

function closeRoute(){
document.getElementById("sheet").style.bottom="-100%";
document.getElementById("overlay").style.display="none";
document.body.classList.remove("noScroll");
}

/* ================= ROUTE RENDER ================= */

function renderRoute(){

let box=document.getElementById("routeTimeline");
if(!box) return;

box.innerHTML="";

stops.forEach((s,i)=>{

box.innerHTML += `
<div class="routeItem">
<div class="routeLine"></div>
<div class="routeDot"></div>
<div class="routeCard">
<strong>${i+1}. ${s.name}</strong>
<p>${s.status === "reached" ? "🟢 Reached" : "⚪ Pending"}</p>
</div>
</div>
`;
});
}

/* ================= START NAVIGATION ================= */

function startNavigation(){

closeRoute();

document.getElementById("view").innerHTML=`
<h2>🏍 Live Navigation Active</h2>
<div class="card">Tracking your ride...</div>
<div id="progressBox"></div>
`;

/* reset bike animation */
currentBikeIndex = 0;
clearInterval(bikeInterval);

/* GPS tracking */
if(watchId){
navigator.geolocation.clearWatch(watchId);
}

watchId = navigator.geolocation.watchPosition(
onLocationUpdate,
onGpsError,
{
enableHighAccuracy:true,
maximumAge:3000,
timeout:10000
}
);
}

/* ================= GPS UPDATE (THROTTLED) ================= */

function onLocationUpdate(position){

let now = Date.now();
if(now - lastUpdateTime < 3000) return;

lastUpdateTime = now;

userLat = position.coords.latitude;
userLng = position.coords.longitude;

checkReachedStops();
updateProgress();
}

/* ================= DISTANCE CALC ================= */

function getDistance(lat1, lon1, lat2, lon2){

const R = 6371;

const dLat = (lat2-lat1) * Math.PI/180;
const dLon = (lon2-lon1) * Math.PI/180;

const a =
Math.sin(dLat/2)**2 +
Math.cos(lat1*Math.PI/180) *
Math.cos(lat2*Math.PI/180) *
Math.sin(dLon/2)**2;

const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));

return R * c;
}

/* ================= AUTO STOP DETECTION ================= */

function checkReachedStops(){

stops.forEach(s=>{

if(s.status === "reached") return;

let d = getDistance(userLat, userLng, s.lat, s.lng);

if(d < 2){
s.status = "reached";
}

});

}

/* ================= PROGRESS UI ================= */

function updateProgress(){

let box=document.getElementById("progressBox");
if(!box) return;

let done = stops.filter(s=>s.status==="reached").length;
let percent = Math.round((done/stops.length)*100);

let html = `
<div class="card">
<h3>Trip Progress</h3>
<h1>${percent}%</h1>
</div>
`;

stops.forEach(s=>{
html += `
<div class="card">
<strong>${s.name}</strong>
<p>${s.status==="reached" ? "🟢 Reached" : "⚪ Pending"}</p>
</div>
`;
});

box.innerHTML = html;
}

/* ================= BIKE ANIMATION (SIMULATION) ================= */

function startBikeAnimation(){

let box=document.getElementById("progressBox");
if(!box) return;

bikeInterval = setInterval(()=>{

if(currentBikeIndex >= stops.length){
clearInterval(bikeInterval);
return;
}

stops[currentBikeIndex].status = "reached";
currentBikeIndex++;

updateProgress();

}, 2500);
}

/* ================= GPS ERROR ================= */

function onGpsError(err){
console.log("GPS Error:", err);
}

/* ================= FUEL ================= */

function calculateFuel(){

let mileage = document.getElementById("mileage").value || 40;

let distance = 300;

let fuel = distance / mileage;

let cost = fuel * 110;

document.getElementById("fuelResult").innerHTML =
`Fuel: ${fuel.toFixed(1)} L<br>₹${cost.toFixed(0)}`;
}

/* ================= JOURNAL ================= */

function saveJournal(){

localStorage.setItem(
"journal",
document.getElementById("journal").value
);

alert("Saved");
}

/* ================= MEMORIES ================= */

let memories = JSON.parse(localStorage.getItem("memories")) || [];

function openMemory(){
document.getElementById("memoryPanel").style.bottom="0";
}

function closeMemory(){
document.getElementById("memoryPanel").style.bottom="-100%";
}

function saveMemories(){

let files=document.getElementById("memoryInput").files;

for(let file of files){

let reader=new FileReader();

reader.onload=function(e){

memories.push({
type:file.type,
data:e.target.result
});

localStorage.setItem(
"memories",
JSON.stringify(memories)
);

};

reader.readAsDataURL(file);
}

closeMemory();
alert("Saved");
}

/* ================= GALLERY ================= */

function openGallery(){

document.getElementById("galleryPanel").style.bottom="0";

let box=document.getElementById("galleryBox");
box.innerHTML="";

memories.forEach(m=>{

if(m.type.includes("image")){
box.innerHTML+=`<div class="galleryCard"><img src="${m.data}"></div>`;
}else{
box.innerHTML+=`<div class="galleryCard"><video controls><source src="${m.data}"></video></div>`;
}

});
}

/* ================= VOICE ASSISTANT (FIXED) ================= */

window.speechSynthesis.onvoiceschanged = () => {
speechSynthesis.getVoices();
};

function voiceAssistant(){

speechSynthesis.cancel();

let msg = new SpeechSynthesisUtterance(
"Next stop is Wayanad. Drive safely and enjoy your trip"
);

msg.lang = "en-IN";
msg.rate = 1;
msg.pitch = 1;

setTimeout(()=>{
speechSynthesis.speak(msg);
},200);
}

if ("serviceWorker" in navigator) {
window.addEventListener("load", function() {
navigator.serviceWorker.register("./sw.js")
.then(res => console.log("SW registered"))
.catch(err => console.log("SW error", err));
});
}