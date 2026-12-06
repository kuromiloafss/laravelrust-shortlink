use laravel::db::AnyTransaction;

pub async fn migrate(tx: &mut AnyTransaction<'_>) -> laravel::Result<()> {
    tx.schema()
        .create("links", |table| {
            table.id();
            table.string("code").length(30).unique();
            table.text("url");
            table.big_integer("clicks").default(0);
            table.timestamps();
        })
        .await
}