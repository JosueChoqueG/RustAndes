use laravel::db::Transaction;

pub async fn migrate(tx: &mut Transaction<'_>) -> laravel::Result<()> {
    tx.schema()
        .create("role_user", |table| {
            table
                .foreign_id("role_id")
                .references("roles")
                .cascade_on_delete();
            table
                .foreign_id("user_id")
                .references("users")
                .cascade_on_delete();

            table.unique(["role_id", "user_id"]);
        })
        .await
}
