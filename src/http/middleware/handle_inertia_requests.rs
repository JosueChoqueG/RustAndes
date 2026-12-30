use laravel::inertia::{self, Props, props};
use laravel::prelude::*;
use serde_json::json;

use crate::models::User;

pub struct HandleInertiaRequests;

impl inertia::Middleware for HandleInertiaRequests {
    async fn share(&self, request: &Request) -> laravel::Result<Props> {
        let mut user: Option<User> = request.user().await?;
        let permissions = match &mut user {
            Some(u) => {
                u.load(User::roles).await?;
                u.permission_slugs().await?
            }
            None => Vec::new(),
        };

        Ok(props! {
            name => laravel::config().app.name.clone(),
            auth => json!({
                "user": user,
                "permissions": permissions,
            }),
            status => request.session().ok().and_then(|session| session.get::<String>("status")),
        })
    }

    fn error_page(&self) -> Option<&str> {
        Some("Error")
    }

    fn configure(&self, config: inertia::Config) -> inertia::Config {
        let is_https = laravel::config().app.url.starts_with("https://");
        config.encrypt_history(is_https)
    }
}
