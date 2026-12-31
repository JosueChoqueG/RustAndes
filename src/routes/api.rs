use laravel::http::middleware::Throttle;
use laravel::prelude::*;
use serde_json::json;

use crate::http::handlers::agent;

pub fn routes(route: &mut Router) {
    route.get("/version", async || Json(json!({ "laravel": laravel::VERSION })));

    route
        .prefix("/v1/agent")
        .middleware(Throttle::per_minute(120).bucket("agent"))
        .group(|route| {
            route.get("/ping", agent::show);
            route.post("/sync", agent::store);
        });
}
