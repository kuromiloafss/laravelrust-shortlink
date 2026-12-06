use app::models::{Link, User, WhatsappLink};
use laravel::testing::prelude::*;

async fn generator_for(app: &Application, user: &User, code: &str) -> laravel::Result<WhatsappLink> {
    app.post("/whatsapp-links")
        .acting_as(user)
        .form([
            ("country_code", "62"),
            ("phone", "0812-3456-7890"),
            ("message", "Halo kak"),
            ("code", code),
        ])
        .await
        .assert_redirect();

    let link = Link::first_where(Link::code.eq(code)).await?.expect("shortlink dibuat");

    Ok(WhatsappLink::first_where(WhatsappLink::link_id.eq(link.id))
        .await?
        .expect("generator dibuat"))
}

#[test]
fn phone_numbers_are_normalized_to_international_format() {
    let accepted = [
        ("62", "0812-3456-7890", "6281234567890"),
        ("62", "812 3456 7890", "6281234567890"),
        ("62", "6281234567890", "6281234567890"),
        ("62", "+62 812-3456-7890", "6281234567890"),
        ("62", "0062 812 3456 7890", "6281234567890"),
        ("62", "(0812) 3456 7890", "6281234567890"),
        ("60", "012-345 6789", "60123456789"),
        ("1", "+1 (415) 555-0123", "14155550123"),
    ];

    for (country_code, input, expected) in accepted {
        assert_eq!(
            WhatsappLink::normalize_phone(country_code, input).as_deref(),
            Some(expected),
            "{input}"
        );
    }

    let rejected = [
        ("62", ""),
        ("62", "abc"),
        ("62", "0812-3456-78a0"),
        ("62", "12345"),
        ("62", "+60 12 345 6789"),
        ("62", "0812+34567890"),
        ("62", "++62 812 3456 7890"),
        ("62", "00812345678"),
        ("62", "08123456789012345"),
    ];

    for (country_code, input) in rejected {
        assert_eq!(WhatsappLink::normalize_phone(country_code, input), None, "{input}");
    }
}

#[test]
fn whatsapp_urls_encode_the_message() {
    assert_eq!(
        WhatsappLink::whatsapp_url("6281234567890", Some("Halo kak,\nsaya mau order & tanya? 100%")),
        "https://wa.me/6281234567890?text=Halo%20kak%2C%0Asaya%20mau%20order%20%26%20tanya%3F%20100%25"
    );
    assert_eq!(
        WhatsappLink::whatsapp_url("6281234567890", Some("   ")),
        "https://wa.me/6281234567890"
    );
    assert_eq!(
        WhatsappLink::whatsapp_url("6281234567890", None),
        "https://wa.me/6281234567890"
    );
}

#[laravel::test]
async fn users_can_create_a_whatsapp_link(app: Application) -> laravel::Result<()> {
    let user = User::factory().create().await?;
    let whatsapp_link = generator_for(&app, &user, "cs-toko").await?;
    let link = Link::find_or_fail(whatsapp_link.link_id).await?;

    assert_eq!(whatsapp_link.user_id, user.id);
    assert_eq!(whatsapp_link.phone, "6281234567890");
    assert_eq!(whatsapp_link.country_code, "62");
    assert_eq!(link.user_id, Some(user.id));
    assert_eq!(link.url, "https://wa.me/6281234567890?text=Halo%20kak");
    assert_eq!(link.clicks, 0);

    app.get(format!("/whatsapp-links/{}", whatsapp_link.id))
        .acting_as(&user)
        .await
        .assert_inertia()
        .component("WhatsappLinks/Show")
        .equals("whatsapp_link.phone", "6281234567890")
        .equals("whatsapp_link.local_phone", "81234567890")
        .equals(
            "whatsapp_link.whatsapp_url",
            "https://wa.me/6281234567890?text=Halo%20kak",
        )
        .equals("whatsapp_link.link.code", "cs-toko");

    Ok(())
}

#[laravel::test]
async fn store_redirects_to_the_new_generator(app: Application) -> laravel::Result<()> {
    let user = User::factory().create().await?;

    let response = app
        .post("/whatsapp-links")
        .acting_as(&user)
        .form([("country_code", "62"), ("phone", "081234567890")])
        .await;

    let whatsapp_link = WhatsappLink::first_where(WhatsappLink::user_id.eq(user.id))
        .await?
        .expect("generator dibuat");

    response.assert_redirect_to(format!("/whatsapp-links/{}", whatsapp_link.id).as_str());

    let link = Link::find_or_fail(whatsapp_link.link_id).await?;

    assert_eq!(link.code.len(), 6);
    assert_eq!(link.url, "https://wa.me/6281234567890");
    assert!(whatsapp_link.message.is_none());

    Ok(())
}

#[laravel::test]
async fn invalid_whatsapp_input_is_rejected(app: Application) -> laravel::Result<()> {
    let user = User::factory().create().await?;
    let long_message = "a".repeat(1001);

    let cases: [(&[(&str, &str)], &str); 6] = [
        (&[("country_code", "62"), ("phone", "abc")], "phone"),
        (&[("country_code", "62"), ("phone", "123")], "phone"),
        (&[("country_code", "62"), ("phone", "")], "phone"),
        (&[("country_code", "+62"), ("phone", "081234567890")], "country_code"),
        (&[("country_code", "0"), ("phone", "081234567890")], "country_code"),
        (
            &[
                ("country_code", "62"),
                ("phone", "081234567890"),
                ("message", long_message.as_str()),
            ],
            "message",
        ),
    ];

    for (form, field) in cases {
        app.post("/whatsapp-links")
            .acting_as(&user)
            .from("/whatsapp-links")
            .form(form)
            .await
            .assert_redirect_back_with_errors(&[field]);
    }

    app.post("/whatsapp-links")
        .acting_as(&user)
        .from("/whatsapp-links")
        .form([("country_code", "62"), ("phone", "081234567890"), ("code", "login")])
        .await
        .assert_redirect_back_with_errors(&["code"]);

    app.assert_database_empty("links").await;
    app.assert_database_empty("whatsapp_links").await;

    Ok(())
}

#[laravel::test]
async fn users_only_see_their_own_whatsapp_links(app: Application) -> laravel::Result<()> {
    let owner = User::factory().create().await?;
    let other = User::factory().create().await?;
    generator_for(&app, &owner, "punyaku").await?;
    generator_for(&app, &other, "punyamu").await?;

    app.get("/whatsapp-links")
        .acting_as(&owner)
        .await
        .assert_inertia()
        .component("WhatsappLinks/Index")
        .has_count("whatsapp_links.data", 1)
        .equals("whatsapp_links.data.0.link.code", "punyaku");

    Ok(())
}

#[laravel::test]
async fn owners_can_update_the_whatsapp_destination(app: Application) -> laravel::Result<()> {
    let user = User::factory().create().await?;
    let whatsapp_link = generator_for(&app, &user, "ganti-nomor").await?;

    app.get(format!("/whatsapp-links/{}/edit", whatsapp_link.id))
        .acting_as(&user)
        .await
        .assert_inertia()
        .component("WhatsappLinks/Edit");

    app.put(format!("/whatsapp-links/{}", whatsapp_link.id))
        .acting_as(&user)
        .form([
            ("name", "CS Baru"),
            ("country_code", "60"),
            ("phone", "012-345 6789"),
            ("message", "Selamat pagi"),
        ])
        .await
        .assert_redirect_to(format!("/whatsapp-links/{}", whatsapp_link.id).as_str());

    let updated = WhatsappLink::find_or_fail(whatsapp_link.id).await?;
    let link = Link::find_or_fail(whatsapp_link.link_id).await?;

    assert_eq!(updated.name.as_deref(), Some("CS Baru"));
    assert_eq!(updated.phone, "60123456789");
    assert_eq!(link.code, "ganti-nomor");
    assert_eq!(link.url, "https://wa.me/60123456789?text=Selamat%20pagi");

    Ok(())
}

#[laravel::test]
async fn deleting_a_generator_removes_its_shortlink(app: Application) -> laravel::Result<()> {
    let user = User::factory().create().await?;
    let whatsapp_link = generator_for(&app, &user, "hapus-wa").await?;

    app.delete(format!("/whatsapp-links/{}", whatsapp_link.id))
        .acting_as(&user)
        .await
        .assert_redirect_to("/whatsapp-links");

    app.assert_database_empty("whatsapp_links").await;
    app.assert_database_empty("links").await;

    Ok(())
}

#[laravel::test]
async fn deleting_the_shortlink_removes_its_generator(app: Application) -> laravel::Result<()> {
    let user = User::factory().create().await?;
    let whatsapp_link = generator_for(&app, &user, "hapus-link").await?;

    app.delete(format!("/links/{}", whatsapp_link.link_id))
        .acting_as(&user)
        .await
        .assert_redirect_to("/links");

    app.assert_database_empty("whatsapp_links").await;

    Ok(())
}

#[laravel::test]
async fn users_cannot_touch_someone_elses_whatsapp_link(app: Application) -> laravel::Result<()> {
    let owner = User::factory().create().await?;
    let intruder = User::factory().create().await?;
    let whatsapp_link = generator_for(&app, &owner, "rahasia-wa").await?;

    app.get(format!("/whatsapp-links/{}", whatsapp_link.id))
        .acting_as(&intruder)
        .await
        .assert_not_found();

    app.get(format!("/whatsapp-links/{}/edit", whatsapp_link.id))
        .acting_as(&intruder)
        .await
        .assert_not_found();

    app.put(format!("/whatsapp-links/{}", whatsapp_link.id))
        .acting_as(&intruder)
        .form([("country_code", "62"), ("phone", "089999999999")])
        .await
        .assert_not_found();

    app.delete(format!("/whatsapp-links/{}", whatsapp_link.id))
        .acting_as(&intruder)
        .await
        .assert_not_found();

    let link = Link::find_or_fail(whatsapp_link.link_id).await?;

    assert_eq!(link.url, "https://wa.me/6281234567890?text=Halo%20kak");

    Ok(())
}

#[laravel::test]
async fn guests_cannot_use_the_generator(app: Application) -> laravel::Result<()> {
    app.get("/whatsapp-links").await.assert_redirect_to("/login");

    app.post("/whatsapp-links")
        .form([("country_code", "62"), ("phone", "081234567890")])
        .await
        .assert_redirect_to("/login");

    app.assert_database_empty("links").await;

    Ok(())
}

#[laravel::test]
async fn the_shortlink_redirects_to_whatsapp_and_counts_the_click(app: Application) -> laravel::Result<()> {
    let user = User::factory().create().await?;
    let whatsapp_link = generator_for(&app, &user, "chat-kami").await?;

    app.get("/chat-kami")
        .await
        .assert_redirect_to("https://wa.me/6281234567890?text=Halo%20kak");

    assert_eq!(Link::find_or_fail(whatsapp_link.link_id).await?.clicks, 1);

    Ok(())
}

#[laravel::test]
async fn whatsapp_shortlinks_are_edited_through_the_generator(app: Application) -> laravel::Result<()> {
    let user = User::factory().create().await?;
    let whatsapp_link = generator_for(&app, &user, "lewat-wa").await?;

    app.get(format!("/links/{}/edit", whatsapp_link.link_id))
        .acting_as(&user)
        .await
        .assert_redirect_to(format!("/whatsapp-links/{}/edit", whatsapp_link.id).as_str());

    app.put(format!("/links/{}", whatsapp_link.link_id))
        .acting_as(&user)
        .from("/links")
        .form([("url", "https://evil.example.com")])
        .await
        .assert_redirect_back_with_errors(&["url"]);

    app.patch(format!("/links/{}", whatsapp_link.link_id))
        .acting_as(&user)
        .from("/links")
        .form([("is_active", "0")])
        .await
        .assert_redirect_back_without_errors();

    let link = Link::find_or_fail(whatsapp_link.link_id).await?;

    assert_eq!(link.url, "https://wa.me/6281234567890?text=Halo%20kak");
    assert!(!link.is_active);

    app.get("/links")
        .acting_as(&user)
        .await
        .assert_inertia()
        .equals("links.data.0.whatsapp_link.id", whatsapp_link.id);

    Ok(())
}
