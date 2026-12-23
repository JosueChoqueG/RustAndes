use laravel::db::Transaction;

pub async fn migrate(tx: &mut Transaction<'_>) -> laravel::Result<()> {
    tx.schema()
        .create("roles", |table| {
            table.id();
            table.string("name").length(100);
            table.string("slug").length(100).unique();
            table.string("description").nullable();
            table.boolean("is_system").default(false);
            table.timestamps();
        })
        .await
}
