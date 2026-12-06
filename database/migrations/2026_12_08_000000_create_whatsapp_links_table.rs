use laravel::db::AnyTransaction;

pub async fn migrate(tx: &mut AnyTransaction<'_>) -> laravel::Result<()> {
    tx.schema()
        .create("whatsapp_links", |table| {
            table.id();
            table.foreign_id("user_id").constrained().cascade_on_delete();
            table
                .foreign_id("link_id")
                .unique()
                .constrained()
                .cascade_on_delete();
            table.string("name").length(100).nullable();
            table.string("country_code").length(4);
            table.string("phone").length(20);
            table.text("message").nullable();
            table.timestamps();

            table.index(["user_id", "created_at"]);
        })
        .await
}
