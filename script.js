const $ = id => document.getElementById(id);
const weatherForm = $("weatherForm"), cityInput = $("cityInput"), message = $("message");
const weatherResult = $("weatherResult"), searchButton = $("searchButton"), cityChoices = $("cityChoices");
const unitToggle = $("unitToggle"), locationButton = $("locationButton"), themeToggle = $("themeToggle");
let isCelsius = true, latestWeather = null, latestLocation = null, latestAir = null, requestController = null;

const weatherCodes = {
  0:["Clear sky","☀️","clear"],1:["Mainly clear","🌤️","clear"],2:["Partly cloudy","⛅","cloud"],3:["Overcast","☁️","cloud"],
  45:["Fog","🌫️","cloud"],48:["Rime fog","🌫️","cloud"],51:["Light drizzle","🌦️","rain"],53:["Drizzle","🌦️","rain"],55:["Dense drizzle","🌧️","rain"],
  56:["Freezing drizzle","🌧️","rain"],57:["Freezing drizzle","🌧️","rain"],61:["Slight rain","🌦️","rain"],63:["Moderate rain","🌧️","rain"],65:["Heavy rain","🌧️","rain"],
  66:["Freezing rain","🌧️","rain"],67:["Heavy freezing rain","🌧️","rain"],71:["Slight snow","🌨️","snow"],73:["Snow","❄️","snow"],75:["Heavy snow","❄️","snow"],
  77:["Snow grains","❄️","snow"],80:["Rain showers","🌦️","rain"],81:["Rain showers","🌧️","rain"],82:["Heavy showers","⛈️","rain"],
  85:["Snow showers","🌨️","snow"],86:["Heavy snow showers","❄️","snow"],95:["Thunderstorm","⛈️","rain"],96:["Thunderstorm with hail","⛈️","rain"],99:["Thunderstorm with hail","⛈️","rain"]
};
function showMessage(text,error=false){message.textContent=text;message.classList.toggle("error",error)}
function toDisplayTemp(v){return Math.round(isCelsius?v:v*9/5+32)}
function formatTime(v){return v?v.slice(-5):"--"}
function info(code){return weatherCodes[code]||["Weather conditions","🌡️","cloud"]}
function setTheme(theme){document.body.classList.toggle("light-theme",theme==="light");themeToggle.textContent=theme==="light"?"☾":"☼";themeToggle.setAttribute("aria-label",theme==="light"?"Switch to dark mode":"Switch to light mode");localStorage.setItem("skycast-theme",theme);if(latestWeather)drawChart()}
function updateAnimations(code){document.body.classList.remove("weather-clear","weather-rain","weather-snow","weather-cloud");const kind=info(code)[2];document.body.classList.add("weather-"+kind)}
function renderWeather(){
  if(!latestWeather||!latestLocation)return;
  const c=latestWeather.current,d=latestWeather.daily,[desc,icon]=info(c.weather_code);
  $("cityName").textContent=latestLocation.name;$("countryName").textContent=[latestLocation.admin1,latestLocation.country].filter(Boolean).join(", ");
  $("temperature").textContent=toDisplayTemp(c.temperature_2m);$("temperatureUnit").textContent=isCelsius?"°C":"°F";
  $("condition").textContent=desc;$("weatherIcon").textContent=icon;$("feelsLike").textContent=`Feels like ${toDisplayTemp(c.apparent_temperature)}°${isCelsius?"C":"F"}`;
  $("humidity").textContent=c.relative_humidity_2m+"%";$("windSpeed").textContent=Math.round(c.wind_speed_10m)+" km/h";$("cloudCover").textContent=c.cloud_cover+"%";
  $("rainChance").textContent=(d.precipitation_probability_max[0]??0)+"%";$("sunrise").textContent=formatTime(d.sunrise[0]);$("sunset").textContent=formatTime(d.sunset[0]);
  $("updatedAt").textContent=`Local time · ${formatTime(c.time)} · Open-Meteo live data`;
  $("forecast").innerHTML=d.time.map((date,i)=>{const day=i===0?"Today":new Date(date+"T12:00:00").toLocaleDateString("en",{weekday:"short"});return `<div class="forecast-day"><p class="day">${day}</p><div class="icon">${info(d.weather_code[i])[1]}</div><p class="range">${toDisplayTemp(d.temperature_2m_max[i])}° <span style="color:var(--muted)">${toDisplayTemp(d.temperature_2m_min[i])}°</span></p><p class="rain">☂ ${d.precipitation_probability_max[i]??0}%</p></div>`}).join("");
  const rain=d.precipitation_probability_max[0]??0,temp=c.temperature_2m;let title="Enjoy your day",advice="Conditions look fairly comfortable. Have a great day out!";
  if(rain>=50){title="Keep an umbrella handy";advice=`There is a ${rain}% chance of precipitation today. Carry an umbrella if you're heading outside.`}
  else if(temp>=34){title="Stay cool and hydrated";advice="It is quite warm outside. Drink water regularly and avoid direct midday sunshine."}
  else if(temp<=10){title="Layer up before heading out";advice="It is chilly today. A warm jacket will make your time outdoors more comfortable."}
  else if(c.wind_speed_10m>=30){title="A breezy day ahead";advice="Winds are fairly strong. Secure light outdoor items and take care while cycling."}
  else if(c.weather_code===0||c.weather_code===1){title="Great time to get outside";advice="Clear skies are a lovely excuse for a walk or outdoor plans."}
  $("adviceTitle").textContent=title;$("weatherAdvice").textContent=advice;
  updateAnimations(c.weather_code);drawChart();renderAlerts();renderAssistantWelcome();
}
function drawChart(){
  if(!latestWeather)return;
  const canvas=$("temperatureChart"),wrap=canvas.parentElement,rect=wrap.getBoundingClientRect(),dpr=Math.min(window.devicePixelRatio||1,2);
  if(rect.width<40||rect.height<40){requestAnimationFrame(drawChart);return}
  const w=rect.width,h=rect.height;canvas.width=Math.round(w*dpr);canvas.height=Math.round(h*dpr);canvas.style.width=w+"px";canvas.style.height=h+"px";
  const ctx=canvas.getContext("2d");ctx.setTransform(dpr,0,0,dpr,0,0);ctx.clearRect(0,0,w,h);
  const times=latestWeather.hourly.time.slice(0,24),raw=latestWeather.hourly.temperature_2m.slice(0,24);
  if(!times.length||!raw.length){$("chartLegend").textContent="Hourly forecast is currently unavailable.";return}
  const values=raw.map(v=>isCelsius?v:v*9/5+32),unit=isCelsius?"°C":"°F";
  const min=Math.floor(Math.min(...values)-2),max=Math.ceil(Math.max(...values)+2),left=42,right=14,top=18,bottom=34;
  const x=i=>left+i*(w-left-right)/Math.max(1,values.length-1),y=v=>top+(max-v)*(h-top-bottom)/Math.max(1,max-min);
  const light=document.body.classList.contains("light-theme"),grid=light?"rgba(30,50,90,.13)":"rgba(210,225,255,.14)",label=light?"#64718d":"#9aa9c7";
  ctx.font="11px DM Sans";ctx.lineWidth=1;ctx.strokeStyle=grid;ctx.fillStyle=label;
  for(let i=0;i<5;i++){const val=min+(max-min)*i/4,yy=y(val);ctx.beginPath();ctx.moveTo(left,yy);ctx.lineTo(w-right,yy);ctx.stroke();ctx.fillText(Math.round(max-(max-min)*i/4)+unit,2,yy+4)}
  const grad=ctx.createLinearGradient(0,top,0,h-bottom);grad.addColorStop(0,"rgba(139,228,232,.3)");grad.addColorStop(1,"rgba(139,228,232,0)");
  ctx.beginPath();values.forEach((v,i)=>i?ctx.lineTo(x(i),y(v)):ctx.moveTo(x(i),y(v)));ctx.lineTo(x(values.length-1),h-bottom);ctx.lineTo(x(0),h-bottom);ctx.closePath();ctx.fillStyle=grad;ctx.fill();
  ctx.beginPath();values.forEach((v,i)=>i?ctx.lineTo(x(i),y(v)):ctx.moveTo(x(i),y(v)));ctx.strokeStyle="#8be4e8";ctx.lineWidth=3;ctx.lineJoin="round";ctx.stroke();
  values.forEach((v,i)=>{if(i%3===0||i===values.length-1){ctx.fillStyle="#8be4e8";ctx.beginPath();ctx.arc(x(i),y(v),3.5,0,Math.PI*2);ctx.fill();ctx.fillStyle=label;ctx.fillText(times[i].slice(11,16),x(i)-14,h-10)}});
  $("chartLegend").textContent="Move your pointer over the chart to inspect hourly temperatures · "+unit;
  canvas.onmousemove=e=>{const box=canvas.getBoundingClientRect(),px=e.clientX-box.left,index=Math.max(0,Math.min(values.length-1,Math.round((px-left)/(w-left-right)*(values.length-1))));$("chartLegend").textContent=times[index].replace("T"," ")+" · "+Math.round(values[index])+unit};
  canvas.onmouseleave=()=>{$("chartLegend").textContent="Move your pointer over the chart to inspect hourly temperatures · "+unit};
}
function aqiLabel(v){if(v<=20)return["Good","Air quality is good. Enjoy outdoor activities."];if(v<=40)return["Fair","Air quality is acceptable for most people."];if(v<=60)return["Moderate","Sensitive people may consider reducing prolonged outdoor exertion."];if(v<=80)return["Poor","Consider limiting prolonged outdoor activity, especially if sensitive."];if(v<=100)return["Very poor","Reduce outdoor exertion and follow local air-quality guidance."];return["Extremely poor","Avoid strenuous outdoor activity and follow local health guidance."]}
async function loadAirQuality(loc){
  $("aqiStatus").textContent="Loading";$("aqiValue").textContent="…";$("aqiAdvice").textContent="Fetching the latest air-quality readings for this location.";
  $("pm25").textContent="--";$("pm10").textContent="--";$("ozone").textContent="--";
  try{
    const url=new URL("https://air-quality-api.open-meteo.com/v1/air-quality");
    url.search=new URLSearchParams({latitude:loc.latitude,longitude:loc.longitude,hourly:"european_aqi,pm2_5,pm10,ozone",timezone:"auto",forecast_days:"1"});
    const res=await fetch(url);if(!res.ok)throw new Error("Air quality API returned "+res.status);
    const data=await res.json();if(!data.hourly?.time?.length)throw new Error("No hourly air-quality readings returned");
    const target=latestWeather?.current?.time||data.hourly.time[0];
    let index=data.hourly.time.findIndex(t=>t===target);
    if(index<0){const targetHour=target.slice(0,13);index=data.hourly.time.findIndex(t=>t.slice(0,13)===targetHour)}
    if(index<0)index=0;
    latestAir={aqi:data.hourly.european_aqi?.[index],pm25:data.hourly.pm2_5?.[index],pm10:data.hourly.pm10?.[index],ozone:data.hourly.ozone?.[index]};
    const aqi=latestAir.aqi;
    if(aqi==null)throw new Error("AQI reading is not available for this hour");
    const [label,advice]=aqiLabel(aqi);
    $("aqiValue").textContent=Math.round(aqi);$("aqiStatus").textContent=label;$("aqiAdvice").textContent=advice;
    $("pm25").textContent=latestAir.pm25==null?"--":Number(latestAir.pm25).toFixed(1)+" µg/m³";
    $("pm10").textContent=latestAir.pm10==null?"--":Number(latestAir.pm10).toFixed(1)+" µg/m³";
    $("ozone").textContent=latestAir.ozone==null?"--":Number(latestAir.ozone).toFixed(1)+" µg/m³";
  }catch(e){
    latestAir=null;$("aqiStatus").textContent="Unavailable";$("aqiValue").textContent="N/A";
    $("aqiAdvice").textContent="Air-quality readings could not be loaded right now. Weather forecasts are still available. "+e.message;
  }
}
function renderAlerts(){
  const c=latestWeather.current,d=latestWeather.daily,alerts=[],rain=d.precipitation_probability_max[0]??0,wind=c.wind_speed_10m;
  if([95,96,99].includes(c.weather_code)||d.weather_code.some(v=>[95,96,99].includes(v)))alerts.push(["⛈️","Thunderstorm in forecast","Thunderstorm conditions appear in the forecast. Check local updates and take shelter if storms develop.","warning"]);
  if(rain>=60)alerts.push(["🌧️","High chance of rain",`Today's precipitation probability reaches ${rain}%. Consider carrying rain protection.`,"warning"]);
  if(wind>=40)alerts.push(["💨","Strong winds",`Current wind speed is ${Math.round(wind)} km/h. Be cautious around loose outdoor objects.`,"warning"]);
  if(c.temperature_2m>=38)alerts.push(["🌡️","High temperature",`Current temperature is ${Math.round(c.temperature_2m)}°C. Stay hydrated and limit heat exposure.`,"warning"]);
  if(c.temperature_2m<=2)alerts.push(["🥶","Very low temperature","Dress warmly and take care in cold conditions.","warning"]);
  if(!alerts.length)alerts.push(["✓","No notable weather flags","No high-threshold conditions were detected in the currently loaded forecast.","info"]);
  $("alertList").innerHTML=alerts.map(a=>`<div class="alert-item ${a[3]}"><span class="alert-icon">${a[0]}</span><div><strong>${a[1]}</strong><p>${a[2]}</p></div></div>`).join("");
}
function renderAssistantWelcome(){if($("assistantAnswer").dataset.answered!=="true")$("assistantAnswer").textContent=`I have the latest forecast for ${latestLocation.name}. Ask whether it may rain, how warm it is, or what to wear.`}
function answerQuestion(question){
  const q=question.toLowerCase(),c=latestWeather.current,d=latestWeather.daily,rain=d.precipitation_probability_max[0]??0,temp=c.temperature_2m,wind=c.wind_speed_10m;
  if(/rain|umbrella|wet/.test(q))return rain>=40?`There is a ${rain}% chance of rain today. Carrying an umbrella would be a sensible choice.`:`The rain chance today is ${rain}%, so rain is less likely based on this forecast.`;
  if(/temperature|hot|cold|warm|weather|outside/.test(q))return `It is currently ${Math.round(temp)}°C and ${info(c.weather_code)[0].toLowerCase()}. It feels like ${Math.round(c.apparent_temperature)}°C, with wind around ${Math.round(wind)} km/h.`;
  if(/wear|clothes|dress|jacket/.test(q))return temp>=30?"Choose light, breathable clothing and stay hydrated.":temp<=12?"A warm layer or jacket would be useful today.":"Light comfortable clothing should work; consider an extra layer if you will be out late.";
  if(/wind/.test(q))return `Wind speed is around ${Math.round(wind)} km/h. ${wind>=30?"It may feel quite breezy.":"Winds look relatively calm."}`;
  if(/air|aqi|pollution/.test(q))return latestAir?`The current displayed European AQI is ${Math.round(latestAir.aqi)} (${ $("aqiStatus").textContent }). PM2.5 is ${latestAir.pm25??"unavailable"} µg/m³.`:"Air quality data is not available yet.";
  if(/tomorrow/.test(q))return `Tomorrow's forecast: ${info(d.weather_code[1])[0]}, with a high of ${Math.round(d.temperature_2m_max[1])}°C and low of ${Math.round(d.temperature_2m_min[1])}°C. Rain chance: ${d.precipitation_probability_max[1]??0}%.`;
  return `For ${latestLocation.name}, it is ${Math.round(temp)}°C with ${info(c.weather_code)[0].toLowerCase()}. Today's rain chance is ${rain}% and wind speed is ${Math.round(wind)} km/h. Try asking about rain, tomorrow, air quality or what to wear.`;
}
$("assistantForm").addEventListener("submit",e=>{e.preventDefault();if(!latestWeather)return;$("assistantAnswer").textContent=answerQuestion($("assistantInput").value.trim());$("assistantAnswer").dataset.answered="true";$("assistantInput").value=""});
async function loadWeather(location){
  if(requestController)requestController.abort();requestController=new AbortController();const signal=requestController.signal;
  searchButton.disabled=true;locationButton.disabled=true;cityChoices.classList.add("hidden");weatherResult.classList.add("hidden");showMessage("Fetching live weather...");
  try{
    const url=new URL("https://api.open-meteo.com/v1/forecast");url.search=new URLSearchParams({latitude:location.latitude,longitude:location.longitude,current:"temperature_2m,relative_humidity_2m,apparent_temperature,weather_code,cloud_cover,wind_speed_10m",hourly:"temperature_2m",daily:"weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max,sunrise,sunset",timezone:"auto",forecast_days:"5"});
    const res=await fetch(url,{signal});if(!res.ok)throw new Error("Weather service is unavailable. Please try again.");
    latestWeather=await res.json();latestLocation=location;weatherResult.classList.remove("hidden");renderWeather();requestAnimationFrame(drawChart);showMessage("Weather updated successfully.");
    loadAirQuality(location);
  }catch(err){if(err.name!=="AbortError")showMessage(err.message||"Something went wrong. Please try again.",true)}
  finally{searchButton.disabled=false;locationButton.disabled=false}
}
async function searchCity(city){
  if(!city)return;if(requestController)requestController.abort();showMessage("Finding your city...");cityChoices.classList.add("hidden");
  try{const res=await fetch(`https://geocoding-api.open-meteo.com/v1/search?${new URLSearchParams({name:city,count:5,language:"en",format:"json"})}`);if(!res.ok)throw new Error("City search is unavailable. Try again.");
    const data=await res.json();if(!data.results?.length)throw new Error("City not found. Check the spelling and try again.");
    if(data.results.length>1){cityChoices.innerHTML="";data.results.forEach(place=>{const b=document.createElement("button");b.type="button";b.textContent=[place.name,place.admin1,place.country].filter(Boolean).join(", ");b.addEventListener("click",()=>loadWeather(place));cityChoices.appendChild(b)});cityChoices.classList.remove("hidden");showMessage("We found a few matches. Choose the correct city.")}else loadWeather(data.results[0]);
  }catch(err){showMessage(err.message||"Unable to search for this city.",true)}
}
weatherForm.addEventListener("submit",e=>{e.preventDefault();searchCity(cityInput.value.trim())});
unitToggle.addEventListener("click",()=>{isCelsius=!isCelsius;unitToggle.innerHTML=isCelsius?"°C <span>/</span> °F":"°F <span>/</span> °C";renderWeather()});
themeToggle.addEventListener("click",()=>setTheme(document.body.classList.contains("light-theme")?"dark":"light"));
locationButton.addEventListener("click",()=>{
  if(!navigator.geolocation){showMessage("Geolocation is not supported by this browser.",true);return}
  showMessage("Getting your location...");navigator.geolocation.getCurrentPosition(pos=>{const {latitude,longitude}=pos.coords;loadWeather({name:"Your location",latitude,longitude,country:"Current location"})},()=>showMessage("Location access was denied. You can search for a city instead.",true),{timeout:10000});
});
window.addEventListener("resize",()=>{if(latestWeather)drawChart()});
setTheme(localStorage.getItem("skycast-theme")||"dark");
