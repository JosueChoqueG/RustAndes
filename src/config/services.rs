use laravel::config::Section;

#[derive(Debug, Clone, Section)]
pub struct Sentry {
    #[env("SENTRY_DSN")]
    pub dsn: Option<String>,
}

#[derive(Debug, Clone, Section)]
pub struct AndesAgent {
    #[env("ANDES_AGENT_TOKEN", default = "andes_secret_agent_token_2026")]
    pub token: String,
}
