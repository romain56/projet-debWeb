import {
    getFicheFilm
  } from './api.js';

let divFilmContainer;
let divFilmDetails;

function init() {
  divFilmContainer = document.querySelector("#film-container");
  divFilmDetails = document.querySelector("#film-details");
  afficher_film(27205);
}


function afficher_film(id) {

    getFicheFilm(id).then(data => {
      console.log(data);//affiche la data pour debugger plus facilement.
      creer_fiche_film(data);
    })
    .catch(err => { //pour prevenir les erreurs et bug.
      console.error("Erreur API TMDB :", err);
      divFilmContainer.innerHTML = "<p>Impossible de charger le film.</p>";
    });

}

/**
 * Injection du film dans le DOM
 * Adapte les noms des propriétés (title, backdrop_path, budget, etc.)
 * selon ce que renvoie exactement ta fonction getRequeteTmbd()
 */
function creer_fiche_film( { titre, annee, duree, genres, resume, affiche, budget, noteTmdb, realisateur, statut, lienTmdb } = {} ) {
    divFilmContainer.innerHTML = `<img src="${affiche}" alt="Affiche de ${titre}">`;

    divFilmDetails.innerHTML = `
        <h2 id="infos_titre">${titre} (${annee})</h2>
        <p><strong>Réalisateur :</strong> ${realisateur ?? "Inconnu"}</p>
        <p><strong>Durée :</strong> ${duree} min | <strong>Genres :</strong> ${genres.join(", ")}</p>
        <p><strong>Statut :</strong> ${statut} | <strong>Note TMDB :</strong> ${noteTmdb.toFixed(1)}/10</p>
        <p><strong>Budget :</strong> ${budget ? budget.toLocaleString("fr-FR") + " $" : "Non renseigné"}</p>
        <p><strong>Synopsis :</strong> ${resume}</p>
        <p><a href="${lienTmdb}" target="_blank" rel="noopener">Voir la fiche sur TMDB</a></p>
    `;
}

document.addEventListener("DOMContentLoaded", init);