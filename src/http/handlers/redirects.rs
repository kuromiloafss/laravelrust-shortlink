use laravel::inertia::{self, props};
use laravel::model::update;
use laravel::prelude::*;

use crate::models::Link;

/// GET /{code}: arahkan pengunjung ke URL tujuan dan catat kliknya.
pub async fn show(Params(code): Params<String>) -> laravel::Result<Response> {
    let Some(mut link) = Link::first_where(Link::code.eq(code)).await? else {
        return Ok(unavailable(
            404,
            "Shortlink tidak ditemukan",
            "Periksa kembali alamat yang Anda buka.",
        ));
    };

    if link.is_expired() {
        return Ok(unavailable(
            410,
            "Shortlink sudah kedaluwarsa",
            "Masa berlaku link ini telah berakhir.",
        ));
    }

    if !link.is_active {
        return Ok(unavailable(
            404,
            "Shortlink tidak aktif",
            "Pemilik link sedang menonaktifkan link ini.",
        ));
    }

    update!(link { clicks += 1 }).await?;

    Ok(Redirect::to(link.url).into_response())
}

fn unavailable(status: u16, title: &str, message: &str) -> Response {
    inertia::render("Links/Unavailable", props! { title, message })
        .with_status(status)
        .into_response()
}
