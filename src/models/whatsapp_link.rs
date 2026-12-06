use laravel::auth::{Access, policy};
use laravel::model::{BelongsTo, model};
use laravel::time::Timestamp;
use percent_encoding::{AsciiSet, NON_ALPHANUMERIC, utf8_percent_encode};

use crate::models::{Link, User};

/// Generator link WhatsApp. Pengunjung membuka shortlink miliknya, lalu diarahkan ke wa.me.
#[model]
pub struct WhatsappLink {
    pub id: i64,
    pub user_id: u64,
    pub link_id: i64,
    pub name: Option<String>,
    pub country_code: String,
    /// Nomor lengkap format internasional tanpa `+`, misalnya `628123456789`.
    pub phone: String,
    pub message: Option<String>,
    pub created_at: Timestamp,
    pub updated_at: Timestamp,

    #[belongs_to]
    pub link: BelongsTo<Link>,
}

/// Panjang nomor lokal (tanpa kode negara) dan batas E.164 untuk nomor lengkap.
const LOCAL_DIGITS: std::ops::RangeInclusive<usize> = 6..=13;
const MAX_INTERNATIONAL_DIGITS: usize = 15;

/// Semua karakter kecuali unreserved RFC 3986, sehingga spasi menjadi `%20` dan baris baru `%0A`.
const QUERY_VALUE: &AsciiSet = &NON_ALPHANUMERIC.remove(b'-').remove(b'.').remove(b'_').remove(b'~');

impl WhatsappLink {
    /// Ubah nomor yang diketik user menjadi format internasional tanpa `+`.
    ///
    /// Menerima `0812-3456-789`, `812 3456 789`, `628123456789`, `+62 812...`, atau `0062 812...`.
    /// Nomor yang diawali `+`/`00` harus memakai kode negara yang dipilih.
    pub fn normalize_phone(country_code: &str, input: &str) -> Option<String> {
        let input = input.trim();

        if input.is_empty() || !input.chars().all(|c| c.is_ascii_digit() || " -().+".contains(c)) {
            return None;
        }

        if input.matches('+').count() > 1 || input.contains('+') && !input.starts_with('+') {
            return None;
        }

        let digits: String = input.chars().filter(char::is_ascii_digit).collect();

        let local = if input.starts_with('+') {
            digits.strip_prefix(country_code)?.to_owned()
        } else if let Some(international) = digits.strip_prefix("00") {
            international.strip_prefix(country_code)?.to_owned()
        } else if let Some(national) = digits.strip_prefix('0') {
            national.to_owned()
        } else if let Some(local) = digits.strip_prefix(country_code) {
            local.to_owned()
        } else {
            digits
        };

        let phone = format!("{country_code}{local}");
        let valid =
            !local.starts_with('0') && LOCAL_DIGITS.contains(&local.len()) && phone.len() <= MAX_INTERNATIONAL_DIGITS;

        valid.then_some(phone)
    }

    /// Link resmi `https://wa.me/<nomor>?text=<pesan>`.
    pub fn whatsapp_url(phone: &str, message: Option<&str>) -> String {
        match message.map(str::trim).filter(|message| !message.is_empty()) {
            Some(message) => format!(
                "https://wa.me/{phone}?text={}",
                utf8_percent_encode(message, QUERY_VALUE)
            ),
            None => format!("https://wa.me/{phone}"),
        }
    }

    pub fn url(&self) -> String {
        Self::whatsapp_url(&self.phone, self.message.as_deref())
    }

    pub fn local_phone(&self) -> &str {
        self.phone.strip_prefix(&self.country_code).unwrap_or(&self.phone)
    }
}

pub struct WhatsappLinkPolicy;

/// Generator milik orang lain dijawab 404 supaya keberadaannya tidak bocor.
#[policy]
impl WhatsappLinkPolicy {
    pub fn view(user: &User, whatsapp_link: &WhatsappLink) -> Access {
        Self::owner_only(user, whatsapp_link)
    }

    pub fn update(user: &User, whatsapp_link: &WhatsappLink) -> Access {
        Self::owner_only(user, whatsapp_link)
    }

    pub fn delete(user: &User, whatsapp_link: &WhatsappLink) -> Access {
        Self::owner_only(user, whatsapp_link)
    }
}

impl WhatsappLinkPolicy {
    fn owner_only(user: &User, whatsapp_link: &WhatsappLink) -> Access {
        if whatsapp_link.user_id == user.id {
            Access::allow()
        } else {
            Access::deny_as_not_found()
        }
    }
}
