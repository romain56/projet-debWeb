const cle_api = "a7abb796760315ca027f3cac51d2ee1b";
const jt_bearer = "eyJhbGciOiJIUzI1NiJ9.eyJhdWQiOiJhN2FiYjc5Njc2MDMxNWNhMDI3ZjNjYWM1MWQyZWUxYiIsIm5iZiI6MTc5NTc4NzQ4OS44NDgsInN1YiI6IjZiMDk4YWUxZDU5YzYwZjFkMTc1ODhhOCIsInNjb3BlcyI6WyJhcGlfcmVhZCJdLCJ2ZXJzaW9uIjoxfQ.Ci1-Sc8-5Zjh_61m5LwpvhtmBJsvGt8srJdHRT7vwU8";

const base_api_tmdb = "https://api.themoviedb.org/3";
const base_image_tmdb = "https://image.tmdb.org/t/p/";
const base_site_tmdb = "https://www.themoviedb.org/movie/";

const nb_pages_max = 5;

function get_requete_tmdb(chemin, param_plus = {}) {
    //change langue par fr par défault dans un objet param
    const parametres = new URLSearchParams({ language: "fr-FR", ...param_plus });
    const options = {};

    if (jt_bearer) {
        options.headers = { Authorization: `Bearer ${jt_bearer}` };
    } else {
        parametres.set("api_key", cle_api);
    }

    //fetch retourne une promesse
    return fetch(`${base_api_tmdb}${chemin}?${parametres}`, options)
        .then(response => {
            if (!response.ok) {
                throw new Error(`Erreur TMDB : ${response.status}`);
            }
            return response.json();
        });
}

function get_url_image(chemin_image, taille = "w342") {
    return chemin_image ? `${base_image_tmdb}${taille}${chemin_image}` : null;
}

function get_fiche_film(idFilm) {
    //avoir réalisateur
    const param_details = { append_to_response: "credits" };

    return get_requete_tmdb(`/movie/${idFilm}`, param_details)
        .then(({ id, title, release_date, runtime, genres, overview, poster_path, budget, vote_average, credits }) => {
            const realisateur = credits.crew.find(personne => personne.job == "Director");
            return {
                id,
                titre: title,
                annee: release_date ? release_date.slice(0, 4) : "Date inconnue",
                duree: runtime,
                genres: genres.map(genre => genre.name),
                resume: overview,
                affiche: get_url_image(poster_path),
                budget,
                noteTmdb: vote_average,
                realisateur: realisateur ? realisateur.name : null,
                lienTmdb: `${base_site_tmdb}${id}`,
            };
        });
}

let id_inde = null;

function get_id_inde() {
    if (id_inde) {
        return Promise.resolve(id_inde);
    }

    return get_requete_tmdb("/search/keyword", { query: "independent film" })
        .then(({ results }) => {
            // on accepte pas les autres mots clé
            const mot_cle = results.find(resultat => resultat.name == "independent film");
            if (!mot_cle) {
                throw new Error(`Mot-clé "${"independent film"}" introuvable`);
            }
            id_inde = mot_cle.id;
            return id_inde;
        });
}

// tri populaire
function get_page_films_inde(page = 1) {
    return get_id_inde()
        .then(idmot_cle => {
            const parametresInde = {
                with_keywords: idmot_cle,
                sort_by: "popularity.desc",
                page,
            };
            return get_requete_tmdb("/discover/movie", parametresInde);
        })
        .then(({ results }) => results);
}

//classement des 10 films inde 
function get_class_inde() {
    return get_page_films_inde(1)
        .then(films => {
            return films.slice(0, 10).map((film, index) => {
                return {
                    rang: index + 1,
                    id: film.id,
                    titre: film.title,
                    annee: film.release_date ? film.release_date.slice(0, 4) : "Date inconnue",
                    affiche: get_url_image(film.poster_path),
                    noteTmdb: film.vote_average,
                    lienTmdb: `${base_site_tmdb}${film.id}`,
                };
            });
        });
}

function get_random_film_inde() {
    const pageRandom = Math.floor(Math.random() * nb_pages_max) + 1;

    return get_page_films_inde(pageRandom)
        .then(films => {
            if (films.length == 0) {
                throw new Error("Aucun film indépendant trouvé");
            }
            const film_random = films[Math.floor(Math.random() * films.length)];
            // envoie l'id pour récupérer la fiche avec get_fiche_film
            return get_fiche_film(film_random.id);
        });
}

export {
    get_fiche_film,
    get_class_inde,
    get_random_film_inde,
};