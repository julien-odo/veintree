
use anchor_lang::prelude::*;

#[account]
pub struct Access {
	pub geolocation_x: f64,
	pub geolocation_y: f64,
	pub geolocation_z: f64,
	pub timestamp: u64,
	pub user_address: Pubkey,
	pub handedness: u64,
	pub platform: String,
	pub bump: u8,
}