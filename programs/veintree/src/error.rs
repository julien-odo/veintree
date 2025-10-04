

use anchor_lang::prelude::*;

#[error_code]
pub enum VeintreeError {
	#[msg("Invalid timestamp provided")]
	InvalidTimestamp,
	#[msg("Invalid geolocation coordinates provided")]
	InvalidGeolocation,
	#[msg("Invalid platform identifier")]
	InvalidPlatform,
	#[msg("Unauthorized access to biometric data")]
	Unauthorized,
	#[msg("Invalid handedness value provided")]
	InvalidHandedness,
}
