use laravel::db::AnyTransaction;

pub async fn migrate(tx: &mut AnyTransaction<'_>) -> laravel::Result<()> {
    tx.schema()
        .alter("links", |table| {
            // Nullable so links created before accounts existed keep working...
            table
                .foreign_id("user_id")
                .nullable()
                .constrained()
                .cascade_on_delete();
            table.boolean("is_active").default(true);
            table.timestamp("expires_at").nullable();

            table.index(["user_id", "created_at"]);
        })
        .await
}
