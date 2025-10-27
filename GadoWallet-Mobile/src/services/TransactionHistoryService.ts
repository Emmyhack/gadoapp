import {Connection, PublicKey, ParsedTransactionWithMeta, ConfirmedSignatureInfo} from '@solana/web3.js';
import AsyncStorage from '@react-native-async-storage/async-storage';

export interface ParsedTransaction {
  signature: string;
  slot: number;
  blockTime: number | null;
  confirmationStatus: 'processed' | 'confirmed' | 'finalized';
  err: any;
  memo: string | null;
  fee: number;
  balanceChanges: {
    account: string;
    before: number;
    after: number;
    change: number;
  }[];
  tokenBalanceChanges: {
    mint: string;
    owner: string;
    before: number;
    after: number;
    change: number;
  }[];
  instructions: {
    programId: string;
    type: string;
    data?: any;
  }[];
  timestamp: Date;
}

interface CachedTransactions {
  transactions: ParsedTransaction[];
  timestamp: number;
  lastSignature?: string;
}

export class TransactionHistoryService {
  private static instance: TransactionHistoryService;
  private connection: Connection;
  private readonly cacheTimeout = 5 * 60 * 1000; // 5 minutes

  constructor(connection: Connection) {
    this.connection = connection;
  }

  public static getInstance(connection: Connection): TransactionHistoryService {
    if (!TransactionHistoryService.instance) {
      TransactionHistoryService.instance = new TransactionHistoryService(connection);
    }
    return TransactionHistoryService.instance;
  }

  /**
   * Get transaction history for a wallet
   */
  async getTransactionHistory(
    walletAddress: PublicKey,
    limit = 50,
    before?: string
  ): Promise<ParsedTransaction[]> {
    try {
      const walletKey = walletAddress.toString();
      
      // Check cache first
      const cached = await this.getCachedTransactions(walletKey);
      if (cached && Date.now() - cached.timestamp < this.cacheTimeout && !before) {
        return cached.transactions;
      }

      // Fetch signatures
      const signatures = await this.connection.getSignaturesForAddress(
        walletAddress,
        {
          limit,
          before,
        }
      );

      if (signatures.length === 0) {
        return [];
      }

      // Get parsed transactions
      const parsedTransactions = await this.connection.getParsedTransactions(
        signatures.map(sig => sig.signature),
        {
          maxSupportedTransactionVersion: 0,
        }
      );

      // Process and format transactions
      const formattedTransactions: ParsedTransaction[] = [];
      
      for (let i = 0; i < signatures.length; i++) {
        const signature = signatures[i];
        const transaction = parsedTransactions[i];
        
        if (!transaction) continue;

        const formatted = this.formatTransaction(signature, transaction);
        if (formatted) {
          formattedTransactions.push(formatted);
        }
      }

      // Cache the results (only for fresh requests)
      if (!before) {
        await this.setCachedTransactions(walletKey, {
          transactions: formattedTransactions,
          timestamp: Date.now(),
          lastSignature: signatures[0]?.signature,
        });
      }

      return formattedTransactions;
    } catch (error) {
      console.error('Error fetching transaction history:', error);
      
      // Return cached data on error
      const cached = await this.getCachedTransactions(walletAddress.toString());
      return cached?.transactions || [];
    }
  }

  /**
   * Get a specific transaction by signature
   */
  async getTransaction(signature: string): Promise<ParsedTransaction | null> {
    try {
      const [signatureInfo, transaction] = await Promise.all([
        this.connection.getSignatureStatus(signature),
        this.connection.getParsedTransaction(signature, {
          maxSupportedTransactionVersion: 0,
        }),
      ]);

      if (!transaction || !signatureInfo.value) {
        return null;
      }

      return this.formatTransaction(
        {
          signature,
          slot: signatureInfo.value.slot,
          blockTime: transaction.blockTime,
          confirmationStatus: signatureInfo.value.confirmationStatus || 'confirmed',
          err: transaction.meta?.err || null,
          memo: null,
        },
        transaction
      );
    } catch (error) {
      console.error('Error fetching transaction:', error);
      return null;
    }
  }

  /**
   * Format transaction data
   */
  private formatTransaction(
    signature: ConfirmedSignatureInfo,
    transaction: ParsedTransactionWithMeta
  ): ParsedTransaction | null {
    try {
      const meta = transaction.meta;
      if (!meta) return null;

      // Extract balance changes
      const balanceChanges: ParsedTransaction['balanceChanges'] = [];
      if (meta.preBalances && meta.postBalances) {
        for (let i = 0; i < meta.preBalances.length; i++) {
          const before = meta.preBalances[i];
          const after = meta.postBalances[i];
          const change = after - before;
          
          if (change !== 0) {
            balanceChanges.push({
              account: transaction.transaction.message.accountKeys[i]?.pubkey.toString() || '',
              before: before / 1e9, // Convert lamports to SOL
              after: after / 1e9,
              change: change / 1e9,
            });
          }
        }
      }

      // Extract token balance changes
      const tokenBalanceChanges: ParsedTransaction['tokenBalanceChanges'] = [];
      if (meta.preTokenBalances && meta.postTokenBalances) {
        const preBalances = new Map(
          meta.preTokenBalances.map(balance => [
            `${balance.accountIndex}-${balance.mint}`,
            balance
          ])
        );

        for (const postBalance of meta.postTokenBalances) {
          const key = `${postBalance.accountIndex}-${postBalance.mint}`;
          const preBalance = preBalances.get(key);
          
          const before = preBalance?.uiTokenAmount.uiAmount || 0;
          const after = postBalance.uiTokenAmount.uiAmount || 0;
          const change = after - before;

          if (change !== 0) {
            tokenBalanceChanges.push({
              mint: postBalance.mint,
              owner: postBalance.owner || '',
              before,
              after,
              change,
            });
          }
        }
      }

      // Extract instructions
      const instructions: ParsedTransaction['instructions'] = [];
      for (const instruction of transaction.transaction.message.instructions) {
        if ('parsed' in instruction) {
          instructions.push({
            programId: instruction.programId.toString(),
            type: instruction.parsed?.type || 'unknown',
            data: instruction.parsed?.info,
          });
        } else {
          instructions.push({
            programId: instruction.programId.toString(),
            type: 'raw',
            data: instruction.data,
          });
        }
      }

      // Extract memo
      let memo: string | null = null;
      for (const instruction of transaction.transaction.message.instructions) {
        if ('parsed' in instruction && instruction.parsed?.type === 'memo') {
          memo = instruction.parsed.info?.memo || null;
          break;
        }
      }

      return {
        signature: signature.signature,
        slot: signature.slot || 0,
        blockTime: signature.blockTime || null,
        confirmationStatus: signature.confirmationStatus || 'confirmed',
        err: signature.err,
        memo,
        fee: meta.fee / 1e9, // Convert lamports to SOL
        balanceChanges,
        tokenBalanceChanges,
        instructions,
        timestamp: signature.blockTime ? new Date(signature.blockTime * 1000) : new Date(),
      };
    } catch (error) {
      console.error('Error formatting transaction:', error);
      return null;
    }
  }

  /**
   * Get transaction summary for display
   */
  getTransactionSummary(transaction: ParsedTransaction): {
    type: string;
    amount: number;
    token: string;
    direction: 'in' | 'out' | 'unknown';
    counterparty?: string;
  } {
    // Analyze transaction to determine type and amount
    const solChange = transaction.balanceChanges.reduce((sum, change) => sum + change.change, 0);
    
    if (Math.abs(solChange) > 0.001) {
      return {
        type: solChange > 0 ? 'Received' : 'Sent',
        amount: Math.abs(solChange),
        token: 'SOL',
        direction: solChange > 0 ? 'in' : 'out',
      };
    }

    // Check token transfers
    const tokenChange = transaction.tokenBalanceChanges[0];
    if (tokenChange) {
      return {
        type: tokenChange.change > 0 ? 'Received' : 'Sent',
        amount: Math.abs(tokenChange.change),
        token: tokenChange.mint.slice(0, 8) + '...',
        direction: tokenChange.change > 0 ? 'in' : 'out',
      };
    }

    // Check instruction types
    const mainInstruction = transaction.instructions[0];
    if (mainInstruction) {
      return {
        type: mainInstruction.type,
        amount: 0,
        token: '',
        direction: 'unknown',
      };
    }

    return {
      type: 'Unknown',
      amount: 0,
      token: '',
      direction: 'unknown',
    };
  }

  /**
   * Cache transactions
   */
  private async setCachedTransactions(walletKey: string, data: CachedTransactions): Promise<void> {
    try {
      await AsyncStorage.setItem(`tx_history_${walletKey}`, JSON.stringify(data));
    } catch (error) {
      console.error('Error caching transactions:', error);
    }
  }

  /**
   * Get cached transactions
   */
  private async getCachedTransactions(walletKey: string): Promise<CachedTransactions | null> {
    try {
      const cached = await AsyncStorage.getItem(`tx_history_${walletKey}`);
      return cached ? JSON.parse(cached) : null;
    } catch (error) {
      console.error('Error getting cached transactions:', error);
      return null;
    }
  }

  /**
   * Clear transaction cache
   */
  async clearCache(walletKey?: string): Promise<void> {
    try {
      if (walletKey) {
        await AsyncStorage.removeItem(`tx_history_${walletKey}`);
      } else {
        const keys = await AsyncStorage.getAllKeys();
        const txKeys = keys.filter(key => key.startsWith('tx_history_'));
        await AsyncStorage.multiRemove(txKeys);
      }
    } catch (error) {
      console.error('Error clearing transaction cache:', error);
    }
  }
}

export default TransactionHistoryService;