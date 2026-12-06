use laravel::auth::{Authenticate, RedirectIfAuthenticated};
use laravel::http::middleware::{PreventRequestForgery, Throttle};
use laravel::prelude::*;
use laravel::routing::{Action, resource};

use crate::http::handlers::{dashboard, links, redirects, registrations, sessions, welcome, whatsapp_links};

pub fn routes(route: &mut Router) {
    route.get("/", welcome::show);

    route.middleware(RedirectIfAuthenticated).group(|route| {
        route.get("/register", registrations::create);
        route
            .post("/register", registrations::store)
            .middleware(Throttle::per_minute(10).bucket("register"));
        route.get("/login", sessions::create);
        route.post("/login", sessions::store);
    });

    route.middleware(Authenticate).group(|route| {
        route.post("/logout", sessions::destroy);
        route.get("/dashboard", dashboard::show);

        resource!(links::{index, store, edit, update, destroy})
            .middleware_for([Action::Store], Throttle::per_minute(30).bucket("links"));

        resource!(whatsapp_links::{index, store, show, edit, update, destroy})
            .middleware_for([Action::Store], Throttle::per_minute(30).bucket("whatsapp-links"));
    });

    route.get("/{code}", redirects::show);

    route
        .fallback(async || laravel::abort(404))
        .without_middleware::<PreventRequestForgery>();
}
