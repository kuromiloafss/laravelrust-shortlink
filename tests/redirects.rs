use app::models::{Link, User};
use laravel::model::create;
use laravel::testing::prelude::*;
use laravel::time::ToSpan;

#[laravel::test]
async fn active_links_redirect_and_count_the_click(app: Application) -> laravel::Result<()> {
    let user = User::factory().create().await?;
    let link = create!(Link {
        user_id: user.id,
        code: "aktif",
        url: "https://example.com/tujuan"
    })
    .await?;

    app.get("/aktif").await.assert_redirect_to("https://example.com/tujuan");

    assert_eq!(Link::find_or_fail(link.id).await?.clicks, 1);

    Ok(())
}

#[laravel::test]
async fn inactive_links_do_not_redirect(app: Application) -> laravel::Result<()> {
    let user = User::factory().create().await?;
    let link = create!(Link {
        user_id: user.id,
        code: "mati",
        url: "https://example.com",
        is_active: false,
    })
    .await?;

    app.get("/mati")
        .await
        .assert_not_found()
        .assert_inertia()
        .component("Links/Unavailable")
        .equals("title", "Shortlink tidak aktif");

    assert_eq!(Link::find_or_fail(link.id).await?.clicks, 0);

    Ok(())
}

#[laravel::test]
async fn links_stop_redirecting_once_they_expire(app: Application) -> laravel::Result<()> {
    let user = User::factory().create().await?;
    let link = create!(Link {
        user_id: user.id,
        code: "sementara",
        url: "https://example.com",
        expires_at: laravel::now().plus(1.hour()),
    })
    .await?;

    app.get("/sementara").await.assert_redirect_to("https://example.com");

    app.travel(2.hours());

    app.get("/sementara")
        .await
        .assert_status(410)
        .assert_inertia()
        .component("Links/Unavailable")
        .equals("title", "Shortlink sudah kedaluwarsa");

    assert_eq!(Link::find_or_fail(link.id).await?.clicks, 1);

    Ok(())
}

#[laravel::test]
async fn unknown_codes_are_not_found(app: Application) {
    app.get("/tidak-ada")
        .await
        .assert_not_found()
        .assert_inertia()
        .component("Links/Unavailable");
}

#[laravel::test]
async fn links_created_before_accounts_existed_still_redirect(app: Application) -> laravel::Result<()> {
    create!(Link {
        code: "lama",
        url: "https://example.com/lama"
    })
    .await?;

    app.get("/lama").await.assert_redirect_to("https://example.com/lama");

    Ok(())
}
