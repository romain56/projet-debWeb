const cleApi = "a7abb796760315ca027f3cac51d2ee1b";
const jetonBearer = "eyJhbGciOiJIUzI1NiJ9.eyJhdWQiOiJhN2FiYjc5Njc2MDMxNWNhMDI3ZjNjYWM1MWQyZWUxYiIsIm5iZiI6MTc5NTc4NzQ4OS44NDgsInN1YiI6IjZiMDk4YWUxZDU5YzYwZjFkMTc1ODhhOCIsInNjb3BlcyI6WyJhcGlfcmVhZCJdLCJ2ZXJzaW9uIjoxfQ.Ci1-Sc8-5Zjh_61m5LwpvhtmBJsvGt8srJdHRT7vwU8";

const baseApiTmdb = "https://api.themoviedb.org/3";
const baseImageTmdb = "https://image.tmdb.org/t/p/";
const baseSiteTmdb = "https://www.themoviedb.org/movie/";

function getRequeteTmdb(chemin, parametresPlus = {}) {
    //change langue par fr par défault dans un objet param
    const parametres = new URLSearchParams({ language: "fr-FR", ...parametresPlus });
    const options = {};

    if (jetonBearer) {
        options.headers = { Authorization: `Bearer ${jetonBearer}` };
    } else {
        parametres.set("api_key", cleApi);
    }

    //fetch retourne une promesse
    return fetch(`${baseApiTmdb}${chemin}?${parametres}`, options)
        .then(response => {
            if (!response.ok) {
                throw new Error(`Erreur TMDB : ${response.status}`);
            }
            return response.json();
        });
}

function getUrlImage(cheminImage, taille = "w342") {
    return cheminImage ? `${baseImageTmdb}${taille}${cheminImage}` : null;
}

// su budget charge pas
function getStatutFilm(budget) {
    if (budget == 0) {
        return "inconnu";
    } return budget;
}

function getFicheFilm(idFilm) {
    //avoir réalisateur
    const parametresDetails = { append_to_response: "credits" };

    return getRequeteTmdb(`/movie/${idFilm}`, parametresDetails)
        .then(({ id, title, release_date, runtime, genres, overview, poster_path, budget, vote_average, credits }) => {
            const realisateur = credits.crew.find(personne => personne.job == "Director");
            return {
                id,
                titre: title,
                annee: release_date ? release_date.slice(0, 4) : "Date inconnue",
                duree: runtime,
                genres: genres.map(genre => genre.name),
                resume: overview,
                affiche: getUrlImage(poster_path),
                budget,
                noteTmdb: vote_average,
                realisateur: realisateur ? realisateur.name : null,
                statut: getStatutFilm(budget),
                lienTmdb: `${baseSiteTmdb}${id}`,
            };
        });
}

let idMotCleInde = null;

function getIdMotCleInde() {
    if (idMotCleInde) {
        return Promise.resolve(idMotCleInde);
    }

    return getRequeteTmdb("/search/keyword", { query: nomMotCleInde })
        .then(({ results }) => {
            // on accepte pas les autres mots clé
            const motCle = results.find(resultat => resultat.name == nomMotCleInde);
            if (!motCle) {
                throw new Error(`Mot-clé "${nomMotCleInde}" introuvable`);
            }
            idMotCleInde = motCle.id;
            return idMotCleInde;
        });
}

// tri populaire
function getPageFilmsInde(page = 1) {
    return getIdMotCleInde()
        .then(idMotCle => {
            const parametresInde = {
                with_keywords: idMotCle,
                sort_by: "popularity.desc",
                page,
            };
            return getRequeteTmdb("/discover/movie", parametresInde);
        })
        .then(({ results }) => results);
}

//classement des 10 films inde 
function getClassInde() {
    return getPageFilmsInde(1)
        .then(films => {
            return films.slice(0, 10).map((film, index) => {
                return {
                    rang: index + 1,
                    id: film.id,
                    titre: film.title,
                    annee: film.release_date ? film.release_date.slice(0, 4) : "Date inconnue",
                    affiche: getUrlImage(film.poster_path),
                    noteTmdb: film.vote_average,
                    lienTmdb: `${baseSiteTmdb}${film.id}`,
                };
            });
        });
}

function getRandomfilmInde() {
    const pageRandom = Math.floor(Math.random() * nombrePagesMax) + 1;

    return getPageFilmsInde(pageRandom)
        .then(films => {
            if (films.length == 0) {
                throw new Error("Aucun film indépendant trouvé");
            }
            const filmRandom = films[Math.floor(Math.random() * films.length)];
            // envoie l'id pour récupérer la fiche avec getFicheFilm
            return getFicheFilm(filmRandom.id);
        });
}

export {
    getFicheFilm,
    getClassInde,
    getRandomfilmInde,
};