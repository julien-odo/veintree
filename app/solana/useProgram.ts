import {
  Keypair,
  PublicKey,
  type AccountMeta,
  type TransactionInstruction,
  type TransactionSignature,
} from "@solana/web3.js";
import { useCallback, useEffect } from "react";
import { useConnection } from "@solana/wallet-adapter-react";
import * as programClient from "~/solana/client";

// Props interface for the useProgram hook
export interface UseProgramProps {
  // Optional override for the VITE_SOLANA_PROGRAM_ID env var
  programId?: string;
}

// Error structure returned from sendAndConfirmTx if transaction fails
type SendAndConfirmTxError = {
  message: string;
  logs: string[];
  stack: string | undefined;
};

// Result structure returned from sendAndConfirmTx
type SendAndConfirmTxResult = {
  // Signature of successful transaction
  signature?: string;

  // Error details if transaction fails
  error?: SendAndConfirmTxError;
};

// Helper function to send and confirm a transaction, with error handling
const sendAndConfirmTx = async (
  fn: () => Promise<TransactionSignature>,
): Promise<SendAndConfirmTxResult> => {
  try {
    const signature = await fn();
    return {
      signature,
    };
  } catch (e: any) {
    let message = `An unknown error occurred: ${e}`;
    let logs = [];
    let stack = "";

    if ("logs" in e && e.logs instanceof Array) {
      logs = e.logs;
    }

    if ("stack" in e) {
      stack = e.stack;
    }

    if ("message" in e) {
      message = e.message;
    }

    return {
      error: {
        logs,
        stack,
        message,
      },
    };
  }
};

const useProgram = (props?: UseProgramProps | undefined) => {
  const { connection } = useConnection();

  useEffect(() => {
    let prgId = import.meta.env.VITE_SOLANA_PROGRAM_ID as string | undefined;

    if (props?.programId) {
      prgId = props.programId;
    }

    if (!prgId) {
      throw new Error(
        "the program id must be provided either by the useProgram props or the env var VITE_SOLANA_PROGRAM_ID",
      );
    }

    programClient.initializeClient(new PublicKey(prgId));
  }, [props?.programId, connection.rpcEndpoint]);

  /**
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
   *
   * @returns {@link TransactionInstruction}
   */
  const initializeAccess = useCallback(programClient.initializeAccess, [])

  /**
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
   *
   * @returns {@link SendAndConfirmTxResult}
   */
  const initializeAccessSendAndConfirm = useCallback(async (
    args: Omit<programClient.InitializeAccessArgs, "feePayer" | "user"> & {
    signers: {
        feePayer: Keypair,
        user: Keypair,
    }}, 
    remainingAccounts: Array<AccountMeta> = []
  ): Promise<SendAndConfirmTxResult> => sendAndConfirmTx(() => programClient.initializeAccessSendAndConfirm(args, remainingAccounts)), [])


  const getAccess = useCallback(programClient.getAccess, [])

  const deriveAccess = useCallback(programClient.deriveAccessPDA,[])

  return {
    initializeAccess,
    initializeAccessSendAndConfirm,
    getAccess,
    deriveAccess,
  };
};

export { useProgram };