use laravel::db::Transaction;

pub async fn migrate(tx: &mut Transaction<'_>) -> laravel::Result<()> {
    tx.schema()
        .create("permissions", |table| {
            table.id();
            table.string("name").length(100);
            table.string("slug").length(100).unique();
            table.string("group_name").length(50);
            table.string("description").nullable();
            table.timestamps();
        })
        .await
}
