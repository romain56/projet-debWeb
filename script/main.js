import {
    getMeteoAirQuality
  } from "./api.js";

let formCities;
let selectCities;
let divMeteos;
let btnMeteo;


function init(evt) {
    formCities = document.querySelector("#formCities");
    formCities.addEventListener("submit", displayMeteo);
    selectCities = document.querySelector("#cities");
    btnMeteo = this.querySelector("#btnMeteo")
    divMeteos = document.querySelector("#meteos");
}


function displayMeteo(evt) {
    evt.preventDefault();
    divMeteos.innerHTML = ""; /* on supprime les éléments de la divMeteos */
    getMeteoAirQuality("Paris","FR").then(dataMeteo=>console.log(dataMeteo))

}



/** Création dans le DOM d'un wiget météo. 
* @param {Object} meteo : objet disposant des propriétés suivantes
*             name : nom de la ville
*             country: pays
*             icon : icon du temps actuel
*             description : description textuelle du temps actuel
*             aqi : alerte pollution 
*      
*/
function createWidgetMeteo({ name, country, icon, description, aqi } = {}) {
    let classAqi = aqi < 50 ? "good" : aqi < 100 ? "medium" : "bad"
    const meteoHtml = `
        <div class="meteoJour">
        <p class="ville">${name}, ${country}</p>
        <img src="http://openweathermap.org/img/w/${icon}.png" alt="${description}" title="${description}" />
        <p class="pollution ${classAqi}">pollution:${aqi}</p>
        </div >
        `;
    divMeteos.insertAdjacentHTML("beforeend", meteoHtml);
}

document.addEventListener("DOMContentLoaded", init);
