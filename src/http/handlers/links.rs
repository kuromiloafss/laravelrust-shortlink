use laravel::db;
use laravel::inertia::{self, Page, props};
use laravel::model::{create, update};
use laravel::prelude::*;
use laravel::time::{Timestamp, ToSpan};
use laravel::validation::{InvalidInput, Sometimes, invalid};
use serde::Serialize;

use crate::http::handlers::whatsapp_links;
use crate::models::{Link, LinkPolicy, LinkStatus, User, WhatsappLink};

const MAX_LIFETIME_YEARS: i64 = 5;

const TIMESTAMP_LIMIT: Timestamp = Timestamp::constant(2_147_483_648, 0);

#[laravel::input]
#[validate(authenticated)]
pub struct StoreLink {
    #[validate(
        required.message("URL tujuan wajib diisi."),
        url.message("URL tujuan harus berupa alamat http:// atau https:// yang valid."),
        max_length(2048).message("URL tujuan maksimal :max karakter."),
    )]
    url: String,
    #[validate(
        bail,
        min_length(3).message("Alias minimal :min karakter."),
        max_length(30).message("Alias maksimal :max karakter."),
        alpha_dash.message("Alias hanya boleh berisi huruf, angka, tanda - dan _."),
        ascii.message("Alias hanya boleh berisi huruf, angka, tanda - dan _."),
        unique(Link::code).message("Alias sudah dipakai, pilih alias lain."),
    )]
    code: Option<String>,
    #[validate(invalid = "Tanggal kedaluwarsa tidak valid.")]
    expires_at: Option<Timestamp>,
}

#[laravel::input(fills = Link)]
#[validate(authorize(LinkPolicy::update, route("link")))]
pub struct UpdateLink {
    #[validate(
        required.message("URL tujuan wajib diisi."),
        url.message("URL tujuan harus berupa alamat http:// atau https:// yang valid."),
        max_length(2048).message("URL tujuan maksimal :max karakter."),
    )]
    url: Sometimes<String>,
    is_active: Sometimes<bool>,
    #[validate(invalid = "Tanggal kedaluwarsa tidak valid.")]
    expires_at: Sometimes<Option<Timestamp>>,
}

/// Link beserta status yang dihitung server, supaya UI tidak bergantung pada jam perangkat.
#[derive(Serialize)]
pub struct LinkRow {
    #[serde(flatten)]
    link: Link,
    status: LinkStatus,
}

impl From<Link> for LinkRow {
    fn from(link: Link) -> Self {
        let status = link.status();

        Self { link, status }
    }
}

pub async fn index(Authenticated(user): Authenticated<User>) -> laravel::Result<Page> {
    let links = Link::query()
        .filter(Link::user_id.eq(user.id))
        .with(Link::whatsapp_link)
        .order_by(Link::id.desc())
        .paginate(20)
        .await?
        .map(LinkRow::from);

    Ok(inertia::render("Links/Index", props! { links }))
}

pub async fn store(
    Authenticated(user): Authenticated<User>,
    Valid(form): Valid<StoreLink>,
) -> laravel::Result<Redirect> {
    ensure_valid_expiry(form.expires_at)?;

    let code = Link::claim_code(form.code).await?;

    create!(Link {
        user_id: user.id,
        code: &code,
        url: &form.url,
        expires_at: form.expires_at,
    })
    .await
    .map_err(reject_taken_alias)?;

    inertia::flash("success", "Shortlink berhasil dibuat.")?;

    Ok(redirect!(index))
}

pub async fn edit(Authenticated(user): Authenticated<User>, link: Link) -> laravel::Result<Response> {
    user.authorize(LinkPolicy::update, &link).await?;

    if let Some(whatsapp_link) = generator_of(&link).await? {
        return Ok(redirect!(whatsapp_links::edit, &whatsapp_link).into_response());
    }

    Ok(inertia::render("Links/Edit", props! { link => LinkRow::from(link) }).into_response())
}

pub async fn update(mut link: Link, Valid(input): Valid<UpdateLink>) -> laravel::Result<Redirect> {
    if input.url.present().is_some() && generator_of(&link).await?.is_some() {
        invalid!(url => "Tujuan link WhatsApp diubah lewat halaman WhatsApp Generator.");
    }

    if let Some(expires_at) = input.expires_at.present() {
        ensure_valid_expiry(*expires_at)?;
    }

    update!(link { ..input }).await?;

    inertia::flash("success", "Shortlink berhasil diperbarui.")?;

    Ok(Redirect::back())
}

pub async fn destroy(Authenticated(user): Authenticated<User>, link: Link) -> laravel::Result<Redirect> {
    user.authorize(LinkPolicy::delete, &link).await?;

    link.delete().await?;

    inertia::flash("success", "Shortlink berhasil dihapus.")?;

    Ok(redirect!(index))
}

fn ensure_valid_expiry(expires_at: Option<Timestamp>) -> laravel::Result<()> {
    let Some(expires_at) = expires_at else {
        return Ok(());
    };

    if !expires_at.is_future() {
        invalid!(expires_at => "Tanggal kedaluwarsa harus di masa depan.");
    }

    // MariaDB binds timestamp parameters with TIMESTAMP's range and silently stores NULL past 2038...
    let limit = laravel::now()
        .plus(MAX_LIFETIME_YEARS.years())
        .timestamp()
        .min(TIMESTAMP_LIMIT);

    if expires_at >= limit {
        invalid!(expires_at => format!("Tanggal kedaluwarsa maksimal {MAX_LIFETIME_YEARS} tahun dari sekarang."));
    }

    Ok(())
}

/// Dua request bisa lolos aturan `unique` bersamaan; constraint database yang memutuskan.
pub fn reject_taken_alias(error: laravel::Error) -> laravel::Error {
    if !db::is_unique_violation(&error) {
        return error;
    }

    let mut errors = InvalidInput::new();
    errors.add("code", "Alias sudah dipakai, pilih alias lain.");

    errors.into()
}

async fn generator_of(link: &Link) -> laravel::Result<Option<WhatsappLink>> {
    WhatsappLink::first_where(WhatsappLink::link_id.eq(link.id)).await
}
