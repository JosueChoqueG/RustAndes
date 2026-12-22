use laravel::config::database::{ConnectionConfig, Database};
use laravel::config::{self, Env};

#[config::section]
fn database(env: &Env) -> Database {
    let mut database = Database::from_env(env);

    database
        .add_connection(
            "mysql",
            ConnectionConfig::new("mysql://root@127.0.0.1:3306/db_andespc").time_precision(0),
        )
        .add_connection(
            "sqlite",
            ConnectionConfig::new("sqlite::memory:").time_precision(0),
        )
        .apply_env(env);

    database
}
