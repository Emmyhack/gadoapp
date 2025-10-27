import {Connection, PublicKey, Transaction, SystemProgram, LAMPORTS_PER_SOL} from '@solana/web3.js';
import {Program, AnchorProvider, Idl, BN} from '@coral-xyz/anchor';
import {TOKEN_PROGRAM_ID, createTransferInstruction, getAssociatedTokenAddress, createAssociatedTokenAccountInstruction} from '@solana/spl-token';
import {Buffer} from 'buffer';

// GadoWallet Program Configuration
export const GADO_PROGRAM_ID = new PublicKey('EciS2vNDTe5S6WnNWEBmdBmKjQL5bsXyfauYmxPFKQGu');

// IDL for the GadoWallet smart contract (simplified for mobile usage)
const GADO_IDL: any = {
  version: '0.1.0',
  name: 'gado',
  instructions: [
    {
      name: 'initializeUserProfile',
      accounts: [
        {name: 'userProfile', isMut: true, isSigner: false},
        {name: 'owner', isMut: true, isSigner: true},
        {name: 'systemProgram', isMut: false, isSigner: false},
      ],
      args: [],
    },
    {
      name: 'addCoinHeir',
      accounts: [
        {name: 'userProfile', isMut: true, isSigner: false},
        {name: 'owner', isMut: true, isSigner: true},
      ],
      args: [
        {name: 'heirPublicKey', type: 'pubkey'},
        {name: 'amount', type: 'u64'},
        {name: 'inactivityPeriodSeconds', type: 'i64'},
      ],
    },
    {
      name: 'addTokenHeir',
      accounts: [
        {name: 'userProfile', isMut: true, isSigner: false},
        {name: 'owner', isMut: true, isSigner: true},
      ],
      args: [
        {name: 'heirPublicKey', type: 'pubkey'},
        {name: 'tokenMint', type: 'pubkey'},
        {name: 'amount', type: 'u64'},
        {name: 'inactivityPeriodSeconds', type: 'i64'},
      ],
    },
    {
      name: 'updateActivity',
      accounts: [
        {name: 'userProfile', isMut: true, isSigner: false},
        {name: 'owner', isMut: true, isSigner: true},
      ],
      args: [],
    },
    {
      name: 'claimInheritance',
      accounts: [
        {name: 'userProfile', isMut: true, isSigner: false},
        {name: 'heir', isMut: true, isSigner: true},
        {name: 'owner', isMut: true, isSigner: false},
        {name: 'systemProgram', isMut: false, isSigner: false},
      ],
      args: [],
    },
  ],
  accounts: [
    {
      name: 'UserProfile',
      type: {
        kind: 'struct',
        fields: [
          {name: 'owner', type: 'pubkey'},
          {name: 'lastActivity', type: 'i64'},
          {name: 'coinHeirs', type: {vec: 'CoinHeir'}},
          {name: 'tokenHeirs', type: {vec: 'TokenHeir'}},
        ],
      },
    },
  ],
  types: [
    {
      name: 'CoinHeir',
      type: {
        kind: 'struct',
        fields: [
          {name: 'heirPublicKey', type: 'pubkey'},
          {name: 'amount', type: 'u64'},
          {name: 'inactivityPeriodSeconds', type: 'i64'},
          {name: 'claimed', type: 'bool'},
        ],
      },
    },
    {
      name: 'TokenHeir',
      type: {
        kind: 'struct',
        fields: [
          {name: 'heirPublicKey', type: 'pubkey'},
          {name: 'tokenMint', type: 'pubkey'},
          {name: 'amount', type: 'u64'},
          {name: 'inactivityPeriodSeconds', type: 'i64'},
          {name: 'claimed', type: 'bool'},
        ],
      },
    },
  ],
};

export interface CoinHeir {
  heirPublicKey: PublicKey;
  amount: BN;
  inactivityPeriodSeconds: BN;
  claimed: boolean;
}

export interface TokenHeir {
  heirPublicKey: PublicKey;
  tokenMint: PublicKey;
  amount: BN;
  inactivityPeriodSeconds: BN;
  claimed: boolean;
}

export interface UserProfile {
  owner: PublicKey;
  lastActivity: BN;
  coinHeirs: CoinHeir[];
  tokenHeirs: TokenHeir[];
}

export class GadoWalletService {
  private connection: Connection;
  private program: Program | null = null;

  constructor(connection: Connection) {
    this.connection = connection;
  }

  // Initialize the Anchor program with a wallet
  initializeProgram(wallet: any) {
    const provider = new AnchorProvider(this.connection, wallet, {
      commitment: 'confirmed',
    });
    this.program = new Program(GADO_IDL, provider);
  }

  // Get user profile PDA
  getUserProfilePDA(owner: PublicKey): [PublicKey, number] {
    return PublicKey.findProgramAddressSync(
      [Buffer.from('user_profile'), owner.toBuffer()],
      GADO_PROGRAM_ID
    );
  }

  // Initialize user profile
  async initializeUserProfile(owner: PublicKey): Promise<Transaction> {
    if (!this.program) throw new Error('Program not initialized');

    const [userProfile] = this.getUserProfilePDA(owner);

    const instruction = await this.program.methods
      .initializeUserProfile()
      .accounts({
        userProfile,
        owner,
        systemProgram: SystemProgram.programId,
      })
      .instruction();

    const transaction = new Transaction().add(instruction);
    return transaction;
  }

  // Add SOL heir
  async addCoinHeir(
    owner: PublicKey,
    heirPublicKey: PublicKey,
    amount: number,
    inactivityPeriodDays: number
  ): Promise<Transaction> {
    if (!this.program) throw new Error('Program not initialized');

    const [userProfile] = this.getUserProfilePDA(owner);
    const amountLamports = new BN(amount * LAMPORTS_PER_SOL);
    const inactivityPeriodSeconds = new BN(inactivityPeriodDays * 24 * 60 * 60);

    const instruction = await this.program.methods
      .addCoinHeir(heirPublicKey, amountLamports, inactivityPeriodSeconds)
      .accounts({
        userProfile,
        owner,
      })
      .instruction();

    const transaction = new Transaction().add(instruction);
    return transaction;
  }

  // Add token heir
  async addTokenHeir(
    owner: PublicKey,
    heirPublicKey: PublicKey,
    tokenMint: PublicKey,
    amount: number,
    decimals: number,
    inactivityPeriodDays: number
  ): Promise<Transaction> {
    if (!this.program) throw new Error('Program not initialized');

    const [userProfile] = this.getUserProfilePDA(owner);
    const amountWithDecimals = new BN(amount * Math.pow(10, decimals));
    const inactivityPeriodSeconds = new BN(inactivityPeriodDays * 24 * 60 * 60);

    const instruction = await this.program.methods
      .addTokenHeir(heirPublicKey, tokenMint, amountWithDecimals, inactivityPeriodSeconds)
      .accounts({
        userProfile,
        owner,
      })
      .instruction();

    const transaction = new Transaction().add(instruction);
    return transaction;
  }

  // Update activity
  async updateActivity(owner: PublicKey): Promise<Transaction> {
    if (!this.program) throw new Error('Program not initialized');

    const [userProfile] = this.getUserProfilePDA(owner);

    const instruction = await this.program.methods
      .updateActivity()
      .accounts({
        userProfile,
        owner,
      })
      .instruction();

    const transaction = new Transaction().add(instruction);
    return transaction;
  }

  // Claim inheritance
  async claimInheritance(
    owner: PublicKey,
    heir: PublicKey
  ): Promise<Transaction> {
    if (!this.program) throw new Error('Program not initialized');

    const [userProfile] = this.getUserProfilePDA(owner);

    const instruction = await this.program.methods
      .claimInheritance()
      .accounts({
        userProfile,
        heir,
        owner,
        systemProgram: SystemProgram.programId,
      })
      .instruction();

    const transaction = new Transaction().add(instruction);
    return transaction;
  }

  // Get user profile data
  async getUserProfile(owner: PublicKey): Promise<UserProfile | null> {
    if (!this.program) throw new Error('Program not initialized');

    try {
      const [userProfile] = this.getUserProfilePDA(owner);
      const account = await (this.program.account as any).userProfile.fetch(userProfile);
      return account as UserProfile;
    } catch (error) {
      console.log('User profile not found:', error);
      return null;
    }
  }

  // Get SOL balance
  async getSOLBalance(publicKey: PublicKey): Promise<number> {
    const balance = await this.connection.getBalance(publicKey);
    return balance / LAMPORTS_PER_SOL;
  }

  // Get token balances
  async getTokenBalances(publicKey: PublicKey) {
    try {
      const tokenAccounts = await this.connection.getParsedTokenAccountsByOwner(
        publicKey,
        {programId: TOKEN_PROGRAM_ID}
      );

      return tokenAccounts.value.map(account => {
        const info = account.account.data.parsed.info;
        return {
          mint: info.mint,
          amount: info.tokenAmount.amount,
          decimals: info.tokenAmount.decimals,
          uiAmount: info.tokenAmount.uiAmount,
        };
      });
    } catch (error) {
      console.error('Error fetching token balances:', error);
      return [];
    }
  }

  // Send SOL
  async sendSOL(
    from: PublicKey,
    to: PublicKey,
    amount: number
  ): Promise<Transaction> {
    const lamports = amount * LAMPORTS_PER_SOL;
    
    const instruction = SystemProgram.transfer({
      fromPubkey: from,
      toPubkey: to,
      lamports,
    });

    const transaction = new Transaction().add(instruction);
    return transaction;
  }

  // Send SPL Token
  async sendToken(
    from: PublicKey,
    to: PublicKey,
    mint: PublicKey,
    amount: number,
    decimals: number
  ): Promise<Transaction> {
    const transaction = new Transaction();
    
    // Get or create associated token accounts
    const fromTokenAccount = await getAssociatedTokenAddress(mint, from);
    const toTokenAccount = await getAssociatedTokenAddress(mint, to);
    
    // Check if destination token account exists
    const toTokenAccountInfo = await this.connection.getAccountInfo(toTokenAccount);
    if (!toTokenAccountInfo) {
      // Create associated token account
      const createATAInstruction = createAssociatedTokenAccountInstruction(
        from, // payer
        toTokenAccount, // ata
        to, // owner
        mint // mint
      );
      transaction.add(createATAInstruction);
    }
    
    // Transfer tokens
    const transferInstruction = createTransferInstruction(
      fromTokenAccount,
      toTokenAccount,
      from,
      amount * Math.pow(10, decimals)
    );
    
    transaction.add(transferInstruction);
    return transaction;
  }

  // Get transaction history
  async getTransactionHistory(publicKey: PublicKey, limit = 10) {
    try {
      const signatures = await this.connection.getSignaturesForAddress(
        publicKey,
        {limit}
      );
      
      const transactions = await this.connection.getParsedTransactions(
        signatures.map(sig => sig.signature)
      );
      
      return transactions.map((tx, index) => ({
        signature: signatures[index].signature,
        slot: signatures[index].slot,
        blockTime: signatures[index].blockTime,
        status: tx?.meta?.err ? 'failed' : 'success',
        fee: tx?.meta?.fee || 0,
        transaction: tx,
      }));
    } catch (error) {
      console.error('Error fetching transaction history:', error);
      return [];
    }
  }
}

export default GadoWalletService;