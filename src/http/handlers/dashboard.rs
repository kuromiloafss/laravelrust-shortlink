use laravel::inertia::{self, Page, props};
use laravel::prelude::*;
use serde_json::json;

use crate::http::handlers::links::LinkRow;
use crate::models::{Link, User};

#[laravel::auth::page(home)]
pub async fn show(Authenticated(user): Authenticated<User>) -> laravel::Result<Page> {
    let owned = || Link::query().filter(Link::user_id.eq(user.id));

    let total = owned().count().await?;
    let active = owned()
        .filter(Link::is_active.eq(true))
        .filter(Link::expires_at.is_null() | Link::expires_at.is_future())
        .count()
        .await?;
    let clicks: Option<i64> = owned().sum(Link::clicks).await?;

    let recent: Vec<LinkRow> = owned()
        .with(Link::whatsapp_link)
        .order_by(Link::id.desc())
        .limit(5)
        .get()
        .await?
        .into_iter()
        .map(LinkRow::from)
        .collect();

    let stats = json!({
        "total_links": total,
        "active_links": active,
        "total_clicks": clicks.unwrap_or(0),
    });

    Ok(inertia::render("Dashboard", props! { stats, recent }))
}
