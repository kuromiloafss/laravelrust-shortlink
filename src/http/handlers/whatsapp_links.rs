use laravel::db;
use laravel::inertia::{self, Page, props};
use laravel::model::{create, update};
use laravel::prelude::*;
use laravel::time::Timestamp;
use laravel::validation::invalid;
use serde::Serialize;

use crate::http::handlers::links::{LinkRow, reject_taken_alias};
use crate::models::{Link, User, WhatsappLink, WhatsappLinkPolicy};

#[laravel::input]
#[validate(authenticated)]
pub struct StoreWhatsappLink {
    #[validate(max_length(100).message("Nama maksimal :max karakter."))]
    name: Option<String>,
    #[validate(
        required.message("Kode negara wajib diisi."),
        regex(r"\A[1-9][0-9]{0,3}\z").message("Kode negara berupa 1–4 angka tanpa tanda +, misalnya 62."),
    )]
    country_code: String,
    #[validate(
        required.message("Nomor WhatsApp wajib diisi."),
        max_length(30).message("Nomor WhatsApp terlalu panjang."),
    )]
    phone: String,
    #[validate(max_length(1000).message("Pesan maksimal :max karakter."))]
    message: Option<String>,
    #[validate(
        bail,
        min_length(3).message("Alias minimal :min karakter."),
        max_length(30).message("Alias maksimal :max karakter."),
        alpha_dash.message("Alias hanya boleh berisi huruf, angka, tanda - dan _."),
        ascii.message("Alias hanya boleh berisi huruf, angka, tanda - dan _."),
        unique(Link::code).message("Alias sudah dipakai, pilih alias lain."),
    )]
    code: Option<String>,
}

#[laravel::input]
#[validate(authorize(WhatsappLinkPolicy::update, route("whatsapp_link")))]
pub struct UpdateWhatsappLink {
    #[validate(max_length(100).message("Nama maksimal :max karakter."))]
    name: Option<String>,
    #[validate(
        required.message("Kode negara wajib diisi."),
        regex(r"\A[1-9][0-9]{0,3}\z").message("Kode negara berupa 1–4 angka tanpa tanda +, misalnya 62."),
    )]
    country_code: String,
    #[validate(
        required.message("Nomor WhatsApp wajib diisi."),
        max_length(30).message("Nomor WhatsApp terlalu panjang."),
    )]
    phone: String,
    #[validate(max_length(1000).message("Pesan maksimal :max karakter."))]
    message: Option<String>,
}

/// Generator beserta shortlink-nya dan URL wa.me yang dihitung server.
#[derive(Serialize)]
pub struct WhatsappRow {
    id: i64,
    name: Option<String>,
    country_code: String,
    phone: String,
    local_phone: String,
    message: Option<String>,
    whatsapp_url: String,
    created_at: Timestamp,
    link: LinkRow,
}

impl From<WhatsappLink> for WhatsappRow {
    fn from(whatsapp_link: WhatsappLink) -> Self {
        Self {
            id: whatsapp_link.id,
            whatsapp_url: whatsapp_link.url(),
            local_phone: whatsapp_link.local_phone().to_owned(),
            link: LinkRow::from((*whatsapp_link.link).clone()),
            name: whatsapp_link.name,
            country_code: whatsapp_link.country_code,
            phone: whatsapp_link.phone,
            message: whatsapp_link.message,
            created_at: whatsapp_link.created_at,
        }
    }
}

pub async fn index(Authenticated(user): Authenticated<User>) -> laravel::Result<Page> {
    let whatsapp_links = WhatsappLink::query()
        .filter(WhatsappLink::user_id.eq(user.id))
        .with(WhatsappLink::link)
        .order_by(WhatsappLink::id.desc())
        .paginate(20)
        .await?
        .map(WhatsappRow::from);

    Ok(inertia::render("WhatsappLinks/Index", props! { whatsapp_links }))
}

pub async fn store(
    Authenticated(user): Authenticated<User>,
    Valid(form): Valid<StoreWhatsappLink>,
) -> laravel::Result<Redirect> {
    let phone = normalized_phone(&form.country_code, &form.phone)?;
    let code = Link::claim_code(form.code).await?;
    let url = WhatsappLink::whatsapp_url(&phone, form.message.as_deref());

    let whatsapp_link = db::transaction(async |_| {
        let link = create!(Link {
            user_id: user.id,
            code: &code,
            url: &url,
        })
        .await
        .map_err(reject_taken_alias)?;

        create!(WhatsappLink {
            user_id: user.id,
            link_id: link.id,
            name: form.name.as_deref(),
            country_code: &form.country_code,
            phone: &phone,
            message: form.message.as_deref(),
        })
        .await
    })
    .await?;

    inertia::flash("success", "Link WhatsApp berhasil dibuat.")?;

    Ok(redirect!(show, &whatsapp_link))
}

pub async fn show(Authenticated(user): Authenticated<User>, mut whatsapp_link: WhatsappLink) -> laravel::Result<Page> {
    user.authorize(WhatsappLinkPolicy::view, &whatsapp_link).await?;

    whatsapp_link.load(WhatsappLink::link).await?;

    Ok(inertia::render(
        "WhatsappLinks/Show",
        props! { whatsapp_link => WhatsappRow::from(whatsapp_link) },
    ))
}

pub async fn edit(Authenticated(user): Authenticated<User>, mut whatsapp_link: WhatsappLink) -> laravel::Result<Page> {
    user.authorize(WhatsappLinkPolicy::update, &whatsapp_link).await?;

    whatsapp_link.load(WhatsappLink::link).await?;

    Ok(inertia::render(
        "WhatsappLinks/Edit",
        props! { whatsapp_link => WhatsappRow::from(whatsapp_link) },
    ))
}

pub async fn update(
    mut whatsapp_link: WhatsappLink,
    Valid(form): Valid<UpdateWhatsappLink>,
) -> laravel::Result<Redirect> {
    let phone = normalized_phone(&form.country_code, &form.phone)?;
    let url = WhatsappLink::whatsapp_url(&phone, form.message.as_deref());
    let link_id = whatsapp_link.link_id;

    db::transaction(async |_| {
        update!(whatsapp_link {
            name: form.name.as_deref(),
            country_code: &form.country_code,
            phone: &phone,
            message: form.message.as_deref(),
        })
        .await?;

        update!(Link::query().filter(Link::id.eq(link_id)) { url: &url }).await?;

        Ok(())
    })
    .await?;

    inertia::flash("success", "Link WhatsApp berhasil diperbarui.")?;

    Ok(redirect!(show, &whatsapp_link))
}

pub async fn destroy(
    Authenticated(user): Authenticated<User>,
    whatsapp_link: WhatsappLink,
) -> laravel::Result<Redirect> {
    user.authorize(WhatsappLinkPolicy::delete, &whatsapp_link).await?;

    // Generator ikut terhapus lewat foreign key cascade.
    Link::query()
        .filter(Link::id.eq(whatsapp_link.link_id))
        .delete()
        .await?;

    inertia::flash("success", "Link WhatsApp berhasil dihapus.")?;

    Ok(redirect!(index))
}

fn normalized_phone(country_code: &str, phone: &str) -> laravel::Result<String> {
    match WhatsappLink::normalize_phone(country_code, phone) {
        Some(phone) => Ok(phone),
        None => invalid!(
            phone => "Nomor WhatsApp tidak valid. Contoh: 0812-3456-7890 atau 812 3456 7890."
        ),
    }
}
