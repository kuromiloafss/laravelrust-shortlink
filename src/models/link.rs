use laravel::auth::{Access, policy};
use laravel::model::{HasOne, model};
use laravel::prelude::*;
use laravel::time::Timestamp;
use laravel::validation::invalid;
use serde::Serialize;

use crate::models::{User, WhatsappLink};

/// Alias yang bentrok dengan route aplikasi.
const RESERVED_CODES: [&str; 11] = [
    "admin",
    "api",
    "build",
    "dashboard",
    "links",
    "login",
    "logout",
    "register",
    "storage",
    "up",
    "whatsapp-links",
];

/// Satu shortlink: kode pendek -> URL asli, dimiliki oleh satu user.
#[model]
pub struct Link {
    pub id: i64,
    pub user_id: Option<u64>,
    pub code: String,
    pub url: String,
    #[default]
    pub clicks: i64,
    #[default]
    pub is_active: bool,
    pub expires_at: Option<Timestamp>,
    pub created_at: Timestamp,
    pub updated_at: Timestamp,

    #[has_one]
    pub whatsapp_link: HasOne<Option<WhatsappLink>>,
}

#[derive(Clone, Copy, Debug, PartialEq, Serialize)]
#[serde(rename_all = "snake_case")]
pub enum LinkStatus {
    Active,
    Inactive,
    Expired,
}

impl Link {
    /// Alias pilihan user (setelah dicek tidak bentrok dengan route), atau kode acak 6 karakter.
    pub async fn claim_code(alias: Option<String>) -> laravel::Result<String> {
        let Some(alias) = alias else {
            return Self::random_code().await;
        };

        if RESERVED_CODES.contains(&alias.to_lowercase().as_str()) {
            invalid!(code => "Alias ini dipakai sistem, pilih alias lain.");
        }

        Ok(alias)
    }

    async fn random_code() -> laravel::Result<String> {
        loop {
            let candidate: String = laravel::str::random(6);

            if !Self::query().filter(Self::code.eq(&candidate)).exists().await? {
                return Ok(candidate);
            }
        }
    }

    /// Kadaluwarsa lebih diutamakan daripada nonaktif karena tidak bisa dipulihkan dengan toggle.
    pub fn status(&self) -> LinkStatus {
        if self.is_expired() {
            LinkStatus::Expired
        } else if self.is_active {
            LinkStatus::Active
        } else {
            LinkStatus::Inactive
        }
    }

    pub fn is_expired(&self) -> bool {
        self.expires_at.is_some_and(|expires_at| expires_at.is_past())
    }

    pub fn is_owned_by(&self, user: &User) -> bool {
        self.user_id == Some(user.id)
    }
}

pub struct LinkPolicy;

/// Link milik orang lain dijawab 404 supaya keberadaannya tidak bocor.
#[policy]
impl LinkPolicy {
    pub fn update(user: &User, link: &Link) -> Access {
        Self::owner_only(user, link)
    }

    pub fn delete(user: &User, link: &Link) -> Access {
        Self::owner_only(user, link)
    }
}

impl LinkPolicy {
    fn owner_only(user: &User, link: &Link) -> Access {
        if link.is_owned_by(user) {
            Access::allow()
        } else {
            Access::deny_as_not_found()
        }
    }
}
