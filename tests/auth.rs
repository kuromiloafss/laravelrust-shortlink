use app::models::User;
use laravel::model::create;
use laravel::testing::prelude::*;

#[laravel::test]
async fn the_register_and_login_pages_render(app: Application) {
    app.get("/register").await.assert_inertia().component("Auth/Register");
    app.get("/login").await.assert_inertia().component("Auth/Login");
}

#[laravel::test]
async fn guests_can_register(app: Application) -> laravel::Result<()> {
    app.post("/register")
        .form([
            ("name", "Sari"),
            ("email", "Sari@Example.com"),
            ("password", "rahasia123"),
            ("password_confirmation", "rahasia123"),
        ])
        .await
        .assert_redirect_to("/dashboard")
        .assert_authenticated();

    let user = User::first_where(User::email.eq("sari@example.com"))
        .await?
        .expect("user dibuat");

    assert_eq!(user.name, "Sari");

    Ok(())
}

#[laravel::test]
async fn registration_rejects_a_taken_email_and_a_mismatched_password(app: Application) -> laravel::Result<()> {
    create!(User::factory() { email: "sari@example.com" }).await?;

    app.post("/register")
        .from("/register")
        .form([
            ("name", "Sari"),
            ("email", "sari@example.com"),
            ("password", "rahasia123"),
            ("password_confirmation", "berbeda123"),
        ])
        .await
        .assert_redirect_back_with_errors(&["email", "password"])
        .assert_guest();

    Ok(())
}

#[laravel::test]
async fn users_can_log_in_and_out(app: Application) -> laravel::Result<()> {
    let user = create!(User::factory() { password: "rahasia123" }).await?;

    let response = app
        .post("/login")
        .form([("email", user.email.as_str()), ("password", "rahasia123")])
        .await;

    response.assert_redirect_to("/dashboard").assert_authenticated_as(&user);

    app.get("/dashboard")
        .with_cookies_from(&response)
        .await
        .assert_inertia()
        .component("Dashboard")
        .equals("auth.user.email", user.email.as_str());

    app.post("/logout")
        .acting_as(&user)
        .await
        .assert_redirect_to("/login")
        .assert_guest();

    Ok(())
}

#[laravel::test]
async fn a_wrong_password_is_rejected(app: Application) -> laravel::Result<()> {
    let user = create!(User::factory() { password: "rahasia123" }).await?;

    app.post("/login")
        .from("/login")
        .form([("email", user.email.as_str()), ("password", "salah")])
        .await
        .assert_redirect_back_with_errors(&["email"])
        .assert_guest();

    Ok(())
}

#[laravel::test]
async fn repeated_failed_logins_are_throttled(app: Application) -> laravel::Result<()> {
    let user = create!(User::factory() { password: "rahasia123" }).await?;

    for _ in 0..5 {
        app.post("/login")
            .form([("email", user.email.as_str()), ("password", "salah")])
            .await
            .assert_guest();
    }

    app.post("/login")
        .from("/login")
        .form([("email", user.email.as_str()), ("password", "rahasia123")])
        .await
        .assert_redirect_back_with_errors(&["email"])
        .assert_guest();

    Ok(())
}

#[laravel::test]
async fn guests_are_sent_to_the_login_page(app: Application) {
    app.get("/dashboard").await.assert_redirect_to("/login");
    app.get("/links").await.assert_redirect_to("/login");
    app.post("/links")
        .form([("url", "https://example.com")])
        .await
        .assert_redirect_to("/login");
}

#[laravel::test]
async fn signed_in_users_skip_the_login_page(app: Application) -> laravel::Result<()> {
    let user = User::factory().create().await?;

    app.get("/login")
        .acting_as(&user)
        .await
        .assert_redirect_to("/dashboard");

    Ok(())
}
