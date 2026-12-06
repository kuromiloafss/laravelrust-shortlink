use laravel::auth::Auth;
use laravel::hash::Password;
use laravel::inertia::{self, Inertia, Page, props};
use laravel::prelude::*;
use laravel::rate_limit::{self, Limit};
use laravel::validation::{ValidRequest, invalid};

use crate::http::handlers::dashboard;
use crate::models::User;

#[laravel::input]
#[validate(anyone)]
pub struct Login {
    #[transform(lowercase)]
    #[validate(
        required.message("Email wajib diisi."),
        email.message("Format email tidak valid."),
    )]
    email: String,
    #[validate(required.message("Kata sandi wajib diisi."))]
    password: Password,
    #[serde(default)]
    remember: bool,
}

#[laravel::auth::page(login)]
pub async fn create() -> Page {
    inertia::render("Auth/Login", props! {})
}

pub async fn store(auth: Auth<User>, login: ValidRequest<Login>) -> laravel::Result<Redirect> {
    let limit = Limit::per_minute(5);
    let key = format!("login:{}|{}", login.email, login.request().ip());

    if rate_limit::check(&key, limit).await?.is_err() {
        invalid!(email => "Terlalu banyak percobaan login. Coba lagi dalam satu menit.");
    }

    let Some(user) = auth.validate(&login.email, &login.password).await? else {
        rate_limit::hit(&key, limit).await?;

        invalid!(email => "Email atau kata sandi salah.");
    };

    rate_limit::clear(&key).await?;

    auth.login(&user).remember(login.remember).await?;

    Ok(Redirect::intended(dashboard::show, ()))
}

pub async fn destroy(auth: Auth<User>, inertia: Inertia) -> laravel::Result<Redirect> {
    auth.logout().await?;

    inertia.clear_history();

    Ok(redirect!(create))
}
