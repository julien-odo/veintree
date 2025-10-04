use crate::*;
use anchor_lang::prelude::*;

#[derive(Accounts)]
#[instruction(
    platform: String,
    timestamp: u64,
)]
pub struct CloseAccess<'info> {

    #[account(
        mut,
        close = user,
        seeds = [
            b"access",
            platform.as_bytes().as_ref(),
            timestamp.to_le_bytes().as_ref(),
        ],
        bump = access.bump,
        constraint = access.user_address == user.key() @ VeintreeError::Unauthorized,
    )]
    pub access: Account<'info, Access>,

    #[account(mut)]
    pub user: Signer<'info>,

    pub system_program: Program<'info, System>,
}

/// Closes an existing biometric authentication record
///
/// Only the original user who created the access record can close it.
/// This ensures users have full control over their biometric data.
///
/// Accounts:
/// 0. `[writable, signer]` fee_payer: [AccountInfo] Account paying for transaction fees
/// 1. `[writable]` access: [Access] The access account to be closed
/// 2. `[writable, signer]` user: [AccountInfo] The user who owns the access record
/// 3. `[]` system_program: [AccountInfo] Auto-generated, for account closure
///
/// Data:
/// - platform: [String] Platform identifier used in the original access record
/// - timestamp: [u64] Timestamp used in the original access record
pub fn handler(
    ctx: Context<CloseAccess>,
    platform: String,
    timestamp: u64,
) -> Result<()> {
    let access = &ctx.accounts.access;
    let user = &ctx.accounts.user;
    
    // Additional security validation
    if access.user_address != user.key() {
        return Err(VeintreeError::Unauthorized.into());
    }
    
    // Validate platform matches the access record
    if access.platform != platform {
        return Err(VeintreeError::InvalidPlatform.into());
    }
    
    // Validate timestamp matches the access record
    if access.timestamp != timestamp {
        return Err(VeintreeError::InvalidTimestamp.into());
    }
    
    // Log the access closure for audit purposes
    msg!("VeinTree Access Closed:");
    msg!("User: {}", user.key());
    msg!("Platform: {}", platform);
    msg!("Timestamp: {}", timestamp);
    msg!("Access Account: {}", ctx.accounts.access.key());
    msg!("Geolocation: ({}, {}, {})", access.geolocation_x, access.geolocation_y, access.geolocation_z);
    
    // Emit event for off-chain monitoring and analytics
    emit!(AccessClosedEvent {
        user_address: user.key(),
        platform: platform.clone(),
        timestamp: timestamp,
        access_account: ctx.accounts.access.key(),
        closure_timestamp: Clock::get()?.unix_timestamp as u64,
        geolocation_x: access.geolocation_x,
        geolocation_y: access.geolocation_y,
        geolocation_z: access.geolocation_z,
        handedness: access.handedness,
    });
    
    // Account will be automatically closed due to the `close = user` constraint
    // The remaining lamports will be transferred to the user account
    
    Ok(())
}

/// Event emitted when an access record is closed
#[event]
pub struct AccessClosedEvent {
    pub user_address: Pubkey,
    pub platform: String,
    pub timestamp: u64,
    pub access_account: Pubkey,
    pub closure_timestamp: u64,
    pub geolocation_x: f64,
    pub geolocation_y: f64,
    pub geolocation_z: f64,
    pub handedness: u64,
}