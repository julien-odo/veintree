import {PublicKey} from "@solana/web3.js";
import BN from "bn.js";

export type AccessSeeds = {
    platform: string, 
    timestamp: bigint, 
};

export const deriveAccessPDA = (
    seeds: AccessSeeds,
    programId: PublicKey
): [PublicKey, number] => {
    return PublicKey.findProgramAddressSync(
        [
            Buffer.from("access"),
            Buffer.from(seeds.platform, "utf8"),
            Buffer.from(BigUint64Array.from([seeds.timestamp]).buffer),
        ],
        programId,
    )
};

