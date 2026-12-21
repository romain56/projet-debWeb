import { get_class_inde } from './api.js';

function init() {
    liste_classement = document.querySelector("#classement-inde");
    afficher_classement();
}

let liste_classement;

function afficher_classement() {
    get_class_inde().then(films => {
        console.log(films);//affiche les films pour debugger plus facilement.
        creer_classement(films);
    })
        .catch(err => { //pour erreurs et bug.
            console.error("Erreur API TMDB :", err);
            liste_classement.innerHTML = "<li>Impossible de charger le classement.</li>";
        });
}

// ajoute dans le DOM
function creer_classement(films) {
    let lignes = "";

    for (let i = 0; i < films.length; i++) {
        const { rang, titre, annee, affiche, lienTmdb } = films[i];

        // certains films n'ont pas d'affiche : on garde la case vide pour ne pas décaler la grille
        const image = affiche
            ? `<img class="film_affiche" src="${affiche}" alt="" width="40" height="60" loading="lazy">`
            : `<span class="film_affiche"></span>`;

        lignes += `
        <li class="film_classement">
          <span class="film_rang">${String(rang).padStart(2, "0")}</span>
          ${image}
          <a class="film_titre" href="${lienTmdb}">${titre}</a>
          <span class="film_annee">${annee}</span>
        </li>
    `;
    }

    liste_classement.innerHTML = lignes;
}

document.addEventListener("DOMContentLoaded", init);