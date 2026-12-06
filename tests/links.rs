use app::models::{Link, User};
use laravel::model::create;
use laravel::testing::prelude::*;
use laravel::time::ToSpan;

async fn link_for(user: &User, code: &str) -> laravel::Result<Link> {
    create!(Link {
        user_id: user.id,
        code,
        url: "https://example.com/asli",
    })
    .await
}

#[laravel::test]
async fn users_only_see_their_own_links(app: Application) -> laravel::Result<()> {
    let owner = User::factory().create().await?;
    let other = User::factory().create().await?;
    link_for(&owner, "punyaku").await?;
    link_for(&other, "punyamu").await?;

    app.get("/links")
        .acting_as(&owner)
        .await
        .assert_inertia()
        .component("Links/Index")
        .has_count("links.data", 1)
        .equals("links.data.0.code", "punyaku")
        .equals("links.data.0.status", "active");

    Ok(())
}

#[laravel::test]
async fn users_can_shorten_a_url_with_a_random_code(app: Application) -> laravel::Result<()> {
    let user = User::factory().create().await?;

    app.post("/links")
        .acting_as(&user)
        .form([("url", "https://example.com/halaman-panjang")])
        .await
        .assert_redirect_to("/links");

    let link = Link::first_where(Link::url.eq("https://example.com/halaman-panjang"))
        .await?
        .expect("link dibuat");

    assert_eq!(link.user_id, Some(user.id));
    assert_eq!(link.code.len(), 6);
    assert!(link.is_active);
    assert!(link.expires_at.is_none());

    Ok(())
}

#[laravel::test]
async fn users_can_choose_an_alias_and_an_expiry(app: Application) -> laravel::Result<()> {
    let user = User::factory().create().await?;
    let expires_at = laravel::now().plus(3.days()).timestamp();

    app.post("/links")
        .acting_as(&user)
        .form([
            ("url", "https://example.com/promo"),
            ("code", "promo-desember"),
            ("expires_at", expires_at.to_string().as_str()),
        ])
        .await
        .assert_redirect_to("/links");

    let link = Link::first_where(Link::code.eq("promo-desember"))
        .await?
        .expect("link dibuat");

    assert_eq!(link.user_id, Some(user.id));
    assert!(link.expires_at.is_some());

    Ok(())
}

#[laravel::test]
async fn aliases_must_be_unique_across_all_users(app: Application) -> laravel::Result<()> {
    let other = User::factory().create().await?;
    let user = User::factory().create().await?;
    link_for(&other, "promo").await?;

    app.post("/links")
        .acting_as(&user)
        .from("/links")
        .form([("url", "https://example.com"), ("code", "PROMO")])
        .await
        .assert_redirect_back_with_errors(&["code"]);

    app.assert_database_count("links", 1).await;

    Ok(())
}

#[laravel::test]
async fn invalid_links_are_rejected(app: Application) -> laravel::Result<()> {
    let user = User::factory().create().await?;
    let yesterday = laravel::now().minus(1.day()).timestamp().to_string();

    let cases: [(&[(&str, &str)], &str); 6] = [
        (&[("url", "javascript:alert(1)")], "url"),
        (&[("url", "ftp://example.com")], "url"),
        (&[("url", "https://example.com"), ("code", "login")], "code"),
        (&[("url", "https://example.com"), ("code", "ada spasi")], "code"),
        (
            &[("url", "https://example.com"), ("expires_at", yesterday.as_str())],
            "expires_at",
        ),
        (
            &[
                ("url", "https://example.com"),
                ("expires_at", "2099-12-31T10:00:00.000Z"),
            ],
            "expires_at",
        ),
    ];

    for (form, field) in cases {
        app.post("/links")
            .acting_as(&user)
            .from("/links")
            .form(form)
            .await
            .assert_redirect_back_with_errors(&[field]);
    }

    app.assert_database_empty("links").await;

    Ok(())
}

#[laravel::test]
async fn owners_can_edit_their_link(app: Application) -> laravel::Result<()> {
    let user = User::factory().create().await?;
    let link = link_for(&user, "ubahaku").await?;

    app.get(format!("/links/{}/edit", link.id))
        .acting_as(&user)
        .await
        .assert_inertia()
        .component("Links/Edit")
        .equals("link.code", "ubahaku");

    app.put(format!("/links/{}", link.id))
        .acting_as(&user)
        .from(format!("/links/{}/edit", link.id).as_str())
        .form([
            ("url", "https://example.com/baru"),
            ("is_active", "1"),
            ("expires_at", ""),
        ])
        .await
        .assert_redirect_back_without_errors();

    let link = Link::find_or_fail(link.id).await?;

    assert_eq!(link.url, "https://example.com/baru");
    assert_eq!(link.code, "ubahaku");

    Ok(())
}

#[laravel::test]
async fn toggling_a_link_leaves_its_other_fields_alone(app: Application) -> laravel::Result<()> {
    let user = User::factory().create().await?;
    let link = link_for(&user, "toggle").await?;

    app.patch(format!("/links/{}", link.id))
        .acting_as(&user)
        .from("/links")
        .form([("is_active", "0")])
        .await
        .assert_redirect_back_without_errors();

    let link = Link::find_or_fail(link.id).await?;

    assert!(!link.is_active);
    assert_eq!(link.url, "https://example.com/asli");

    Ok(())
}

#[laravel::test]
async fn owners_can_delete_their_link(app: Application) -> laravel::Result<()> {
    let user = User::factory().create().await?;
    let link = link_for(&user, "hapusaku").await?;

    app.delete(format!("/links/{}", link.id))
        .acting_as(&user)
        .await
        .assert_redirect_to("/links");

    app.assert_model_missing(&link).await;

    Ok(())
}

#[laravel::test]
async fn users_cannot_touch_someone_elses_link(app: Application) -> laravel::Result<()> {
    let owner = User::factory().create().await?;
    let intruder = User::factory().create().await?;
    let link = link_for(&owner, "rahasia").await?;

    app.get(format!("/links/{}/edit", link.id))
        .acting_as(&intruder)
        .await
        .assert_not_found();

    app.put(format!("/links/{}", link.id))
        .acting_as(&intruder)
        .form([("url", "https://evil.example.com")])
        .await
        .assert_not_found();

    app.patch(format!("/links/{}", link.id))
        .acting_as(&intruder)
        .form([("is_active", "0")])
        .await
        .assert_not_found();

    app.delete(format!("/links/{}", link.id))
        .acting_as(&intruder)
        .await
        .assert_not_found();

    let link = Link::find_or_fail(link.id).await?;

    assert_eq!(link.url, "https://example.com/asli");
    assert!(link.is_active);

    Ok(())
}

#[laravel::test]
async fn the_dashboard_summarises_the_users_links(app: Application) -> laravel::Result<()> {
    let user = User::factory().create().await?;
    let other = User::factory().create().await?;
    create!(Link {
        user_id: user.id,
        code: "satu",
        url: "https://example.com",
        clicks: 4
    })
    .await?;
    create!(Link {
        user_id: user.id,
        code: "dua",
        url: "https://example.com",
        is_active: false,
        clicks: 1
    })
    .await?;
    create!(Link {
        user_id: other.id,
        code: "tiga",
        url: "https://example.com",
        clicks: 100
    })
    .await?;

    app.get("/dashboard")
        .acting_as(&user)
        .await
        .assert_inertia()
        .component("Dashboard")
        .equals("stats.total_links", 2)
        .equals("stats.active_links", 1)
        .equals("stats.total_clicks", 5)
        .has_count("recent", 2);

    Ok(())
}

#[laravel::test]
async fn the_frontend_payload_formats_are_accepted(app: Application) -> laravel::Result<()> {
    let user = User::factory().create().await?;

    app.post("/links")
        .acting_as(&user)
        .header("x-inertia", "true")
        .json(json!({ "url": "https://example.com", "code": "dari-browser", "expires_at": "2027-06-30T10:00:00.000Z" }))
        .await
        .assert_redirect_to("/links");

    let link = Link::first_where(Link::code.eq("dari-browser"))
        .await?
        .expect("link dibuat");

    assert!(link.expires_at.is_some(), "expires_at tersimpan saat dibuat");

    app.patch(format!("/links/{}", link.id))
        .acting_as(&user)
        .header("x-inertia", "true")
        .json(json!({ "is_active": false }))
        .await
        .assert_redirect();

    let link = Link::find_or_fail(link.id).await?;

    assert!(!link.is_active);
    assert!(link.expires_at.is_some());

    Ok(())
}
