use laravel::auth::{Access, policy};
use laravel::model::model;
use laravel::prelude::*;
use laravel::time::Timestamp;
use serde::Serialize;

use crate::models::User;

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
}

#[derive(Clone, Copy, Debug, PartialEq, Serialize)]
#[serde(rename_all = "snake_case")]
pub enum LinkStatus {
    Active,
    Inactive,
    Expired,
}

impl Link {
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
