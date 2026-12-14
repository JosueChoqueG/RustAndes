use laravel::config::database::{ConnectionConfig, Database};
use laravel::config::{self, Env};

#[config::section]
fn database(env: &Env) -> Database {
    let mut database = Database::from_env(env);

    database
        .add_connection(
            "mysql",
            ConnectionConfig::new("mysql://root:andes123@127.0.0.1:3306/db_andespc"),
        )
        .apply_env(env);

    database
}
