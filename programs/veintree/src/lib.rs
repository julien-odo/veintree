
pub mod constants;
pub mod error;
pub mod instructions;
pub mod state;

use anchor_lang::prelude::*;
use std::str::FromStr;

pub use constants::*;
pub use instructions::*;
pub use state::*;
pub use error::*;

declare_id!("ExiDakTKDPYTXXbdJiU9gVJ3SbqVSuCB5moBEU8z6RAk");

#[program]
pub mod veintree {
    use super::*;

	/// Creates a new biometric authentication record with user hand vein data
	///
	/// Accounts:
	/// 1. `[writable]` access: [Access] The access account to be created for biometric authentication
	/// 2. `[signer]` user: [AccountInfo] The user account being authenticated
	/// 3. `[]` system_program: [AccountInfo] Auto-generated, for account initialization
	///
	/// Data:
	/// - geolocation_x: [f64] X coordinate of the user's location
	/// - geolocation_y: [f64] Y coordinate of the user's location
	/// - geolocation_z: [f64] Z coordinate of the user's location
	/// - timestamp: [u64] Unix timestamp when access is being initialized
	/// - handedness: [u64] Numeric identifier for hand preference/type
	/// - platform: [String] Platform identifier (Solana/Other)
	pub fn initialize_access(ctx: Context<InitializeAccess>, geolocation_x: f64, geolocation_y: f64, geolocation_z: f64, timestamp: u64, handedness: u64, platform: String) -> Result<()> {
		initialize_access::handler(ctx, geolocation_x, geolocation_y, geolocation_z, timestamp, handedness, platform)
	}

	/// Closes an existing biometric authentication record
	///
	/// Only the original user who created the access record can close it.
	/// This ensures users have full control over their biometric data.
	///
	/// Accounts:x
	/// 1. `[writable]` access: [Access] The access account to be closed
	/// 2. `[writable, signer]` user: [AccountInfo] The user who owns the access record
	/// 3. `[]` system_program: [AccountInfo] Auto-generated, for account closure
	///
	/// Data:
	/// - platform: [String] Platform identifier used in the original access record
	/// - timestamp: [u64] Timestamp used in the original access record
	pub fn close_access(
		ctx: Context<CloseAccess>,
		platform: String,
		timestamp: u64,
	) -> Result<()> {
		close_access::handler(ctx, platform, timestamp)
	}


}
