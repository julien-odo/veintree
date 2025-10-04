import BN from "bn.js";
import {
  AnchorProvider,
  IdlAccounts,
  Program,
  web3,
} from "@coral-xyz/anchor";
import { MethodsBuilder } from "@coral-xyz/anchor/dist/cjs/program/namespace/methods";
import { Veintree } from "../../../target/types/veintree";
import idl from "../../../target/idl/veintree.json";
import * as pda from "./pda";



let _program: Program<Veintree>;


export const initializeClient = (
    programId: web3.PublicKey,
    anchorProvider = AnchorProvider.env(),
) => {
    _program = new Program<Veintree>(
        idl as Veintree,
        anchorProvider,
    );


};

export type InitializeAccessArgs = {
  feePayer: web3.PublicKey;
  user: web3.PublicKey;
  geolocationX: number;
  geolocationY: number;
  geolocationZ: number;
  timestamp: bigint;
  handedness: bigint;
  platform: string;
};

/**
 * ### Returns a {@link MethodsBuilder}
 * Creates a new biometric authentication record with user hand vein data
 *
 * Accounts:
 * 0. `[writable, signer]` fee_payer: {@link PublicKey} 
 * 1. `[writable]` access: {@link Access} The access account to be created for biometric authentication
 * 2. `[signer]` user: {@link PublicKey} The user account being authenticated
 * 3. `[]` system_program: {@link PublicKey} Auto-generated, for account initialization
 *
 * Data:
 * - geolocation_x: {@link number} X coordinate of the user's location
 * - geolocation_y: {@link number} Y coordinate of the user's location
 * - geolocation_z: {@link number} Z coordinate of the user's location
 * - timestamp: {@link BigInt} Unix timestamp when access is being initialized
 * - handedness: {@link BigInt} Numeric identifier for hand preference/type
 * - platform: {@link string} Platform identifier (Solana/Other)
 */
export const initializeAccessBuilder = (
	args: InitializeAccessArgs,
	remainingAccounts: Array<web3.AccountMeta> = [],
): MethodsBuilder<Veintree, never> => {
    const [accessPubkey] = pda.deriveAccessPDA({
        platform: args.platform,
        timestamp: args.timestamp,
    }, _program.programId);

  return _program
    .methods
    .initializeAccess(
      args.geolocationX,
      args.geolocationY,
      args.geolocationZ,
      new BN(args.timestamp.toString()),
      new BN(args.handedness.toString()),
      args.platform,
    )
    .accountsStrict({
      feePayer: args.feePayer,
      access: accessPubkey,
      user: args.user,
      systemProgram: new web3.PublicKey("11111111111111111111111111111111"),
    })
    .remainingAccounts(remainingAccounts);
};

/**
 * ### Returns a {@link web3.TransactionInstruction}
 * Creates a new biometric authentication record with user hand vein data
 *
 * Accounts:
 * 0. `[writable, signer]` fee_payer: {@link PublicKey} 
 * 1. `[writable]` access: {@link Access} The access account to be created for biometric authentication
 * 2. `[signer]` user: {@link PublicKey} The user account being authenticated
 * 3. `[]` system_program: {@link PublicKey} Auto-generated, for account initialization
 *
 * Data:
 * - geolocation_x: {@link number} X coordinate of the user's location
 * - geolocation_y: {@link number} Y coordinate of the user's location
 * - geolocation_z: {@link number} Z coordinate of the user's location
 * - timestamp: {@link BigInt} Unix timestamp when access is being initialized
 * - handedness: {@link BigInt} Numeric identifier for hand preference/type
 * - platform: {@link string} Platform identifier (Solana/Other)
 */
export const initializeAccess = (
	args: InitializeAccessArgs,
	remainingAccounts: Array<web3.AccountMeta> = [],
): Promise<web3.TransactionInstruction> =>
    initializeAccessBuilder(args, remainingAccounts).instruction();

/**
 * ### Returns a {@link web3.TransactionSignature}
 * Creates a new biometric authentication record with user hand vein data
 *
 * Accounts:
 * 0. `[writable, signer]` fee_payer: {@link PublicKey} 
 * 1. `[writable]` access: {@link Access} The access account to be created for biometric authentication
 * 2. `[signer]` user: {@link PublicKey} The user account being authenticated
 * 3. `[]` system_program: {@link PublicKey} Auto-generated, for account initialization
 *
 * Data:
 * - geolocation_x: {@link number} X coordinate of the user's location
 * - geolocation_y: {@link number} Y coordinate of the user's location
 * - geolocation_z: {@link number} Z coordinate of the user's location
 * - timestamp: {@link BigInt} Unix timestamp when access is being initialized
 * - handedness: {@link BigInt} Numeric identifier for hand preference/type
 * - platform: {@link string} Platform identifier (Solana/Other)
 */
export const initializeAccessSendAndConfirm = async (
  args: Omit<InitializeAccessArgs, "feePayer" | "user"> & {
    signers: {
      feePayer: web3.Signer,
      user: web3.Signer,
    },
  },
  remainingAccounts: Array<web3.AccountMeta> = [],
): Promise<web3.TransactionSignature> => {
  const preInstructions: Array<web3.TransactionInstruction> = [];


  return initializeAccessBuilder({
      ...args,
      feePayer: args.signers.feePayer.publicKey,
      user: args.signers.user.publicKey,
    }, remainingAccounts)
    .preInstructions(preInstructions)
    .signers([args.signers.feePayer, args.signers.user])
    .rpc();
}

// Getters

export const getAccess = (
    publicKey: web3.PublicKey,
    commitment?: web3.Commitment
): Promise<IdlAccounts<Veintree>["access"]> => _program.account.access.fetch(publicKey, commitment);
