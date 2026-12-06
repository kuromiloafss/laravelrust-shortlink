use laravel::auth::Auth;
use laravel::hash::Password;
use laravel::inertia::{self, Page, props};
use laravel::model::create;
use laravel::prelude::*;

use crate::http::handlers::dashboard;
use crate::models::User;

#[laravel::input]
#[validate(anyone)]
pub struct Register {
    #[validate(
        required.message("Nama wajib diisi."),
        max_length(255).message("Nama maksimal :max karakter."),
    )]
    name: String,
    #[transform(lowercase)]
    #[validate(
        bail,
        required.message("Email wajib diisi."),
        email.message("Format email tidak valid."),
        max_length(255).message("Email maksimal :max karakter."),
        unique(User::email).message("Email ini sudah terdaftar."),
    )]
    email: String,
    #[validate(
        required.message("Kata sandi wajib diisi."),
        password.message("Kata sandi minimal 8 karakter."),
        confirmed.message("Konfirmasi kata sandi tidak cocok."),
    )]
    password: Password,
}

pub async fn create() -> Page {
    inertia::render("Auth/Register", props! {})
}

pub async fn store(auth: Auth<User>, Valid(form): Valid<Register>) -> laravel::Result<Redirect> {
    let user = create!(User {
        name: &form.name,
        email: &form.email,
        password: &form.password,
    })
    .await?;

    auth.login(&user).await?;

    inertia::flash("success", "Akun berhasil dibuat. Selamat datang!")?;

    Ok(redirect!(dashboard::show))
}
