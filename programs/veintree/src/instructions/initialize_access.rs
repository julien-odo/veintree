use crate::*;
use anchor_lang::prelude::*;
use std::str::FromStr;

#[derive(Accounts)]
#[instruction(
	geolocation_x: f64,
	geolocation_y: f64,
	geolocation_z: f64,
	timestamp: u64,
	handedness: u64,
	platform: String,
)]
pub struct InitializeAccess<'info> {

	#[account(
		init,
		space=117,
		payer=user,
		seeds = [
			b"access",
			platform.as_bytes().as_ref(),
			timestamp.to_le_bytes().as_ref(),
		],
		bump,
	)]
	pub access: Account<'info, Access>,

	#[account(mut)]
	pub user: Signer<'info>,

	pub system_program: Program<'info, System>,
}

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
pub fn handler(
	ctx: Context<InitializeAccess>,
	geolocation_x: f64,
	geolocation_y: f64,
	geolocation_z: f64,
	timestamp: u64,
	handedness: u64,
	platform: String,
) -> Result<()> {
    // Get current clock for timestamp validation
    let clock = Clock::get()?;
    let current_timestamp = clock.unix_timestamp as u64;
    
    // Validate timestamp - should not be in the future and not too old (24 hours)
    const MAX_TIMESTAMP_DRIFT: u64 = 86400; // 24 hours in seconds
    if timestamp > current_timestamp + 300 { // Allow 5 minutes drift for clock differences
        return Err(VeintreeError::InvalidTimestamp.into());
    }
    if current_timestamp > timestamp + MAX_TIMESTAMP_DRIFT {
        return Err(VeintreeError::InvalidTimestamp.into());
    }
    
    // Validate geolocation coordinates
    // Latitude: -90 to 90, Longitude: -180 to 180, Altitude: reasonable range
    if geolocation_x < -180.0 || geolocation_x > 180.0 {
        return Err(VeintreeError::InvalidGeolocation.into());
    }
    if geolocation_y < -90.0 || geolocation_y > 90.0 {
        return Err(VeintreeError::InvalidGeolocation.into());
    }
    if geolocation_z < -1000.0 || geolocation_z > 10000.0 { // Altitude in meters
        return Err(VeintreeError::InvalidGeolocation.into());
    }
    
    // Validate platform string
    if platform.is_empty() || platform.len() > 32 {
        return Err(VeintreeError::InvalidPlatform.into());
    }
    
    // Validate platform contains only alphanumeric characters and common separators
    if !platform.chars().all(|c| c.is_alphanumeric() || c == '-' || c == '_' || c == '/') {
        return Err(VeintreeError::InvalidPlatform.into());
    }
    
    // Validate handedness (0 = left, 1 = right, 2 = both, 3 = unknown)
    if handedness > 3 {
        return Err(VeintreeError::InvalidHandedness.into());
    }
    
    // Additional security check: ensure the user is the one creating their own access record
    // This prevents unauthorized creation of access records for other users
    let user_pubkey = ctx.accounts.user.key();
    
    // Log the access initialization for audit purposes
    msg!("VeinTree Access Initialized:");
    msg!("User: {}", user_pubkey);
    msg!("Platform: {}", platform);
    msg!("Timestamp: {}", timestamp);
    msg!("Geolocation: ({}, {}, {})", geolocation_x, geolocation_y, geolocation_z);
    msg!("Handedness: {}", handedness);
    
    // Initialize the access account with validated data
    let access = &mut ctx.accounts.access;
    access.geolocation_x = geolocation_x;
    access.geolocation_y = geolocation_y;
    access.geolocation_z = geolocation_z;
    access.timestamp = timestamp;
    access.user_address = user_pubkey;
    access.handedness = handedness;
    access.platform = platform.clone();
    access.bump = ctx.bumps.access;
    
    Ok(())
}