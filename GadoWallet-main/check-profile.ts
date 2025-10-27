#!/usr/bin/env node

/**
 * Quick Profile Checker
 * Check if a wallet has existing user profiles
 */

import { Connection, PublicKey } from '@solana/web3.js';

const NETWORK_URL = 'https://api.devnet.solana.com';
const PROGRAM_ID = new PublicKey('EciS2vNDTe5S6WnNWEBmdBmKjQL5bsXyfauYmxPFKQGu');

async function checkProfile(walletAddress: string): Promise<void> {
  console.log(`🔍 Checking profile for: ${walletAddress}`);
  console.log(`📡 Network: ${NETWORK_URL}`);
  console.log(`🎯 Program: ${PROGRAM_ID.toString()}`);
  console.log('');

  try {
    const connection = new Connection(NETWORK_URL, 'confirmed');
    
    // Check wallet balance first
    const walletPubkey = new PublicKey(walletAddress);
    const balance = await connection.getBalance(walletPubkey);
    console.log(`💰 Wallet Balance: ${balance / 1e9} SOL`);
    
    // Check user profile
    const [userProfilePDA] = PublicKey.findProgramAddressSync(
      [Buffer.from("user_profile"), walletPubkey.toBuffer()],
      PROGRAM_ID
    );
    
    console.log(`🔍 Checking profile PDA: ${userProfilePDA.toString()}`);
    
    const profileAccount = await connection.getAccountInfo(userProfilePDA);
    
    if (profileAccount) {
      console.log('✅ User Profile Found!');
      console.log(`   📊 Data length: ${profileAccount.data.length} bytes`);
      console.log(`   💰 Lamports: ${profileAccount.lamports}`);
      console.log(`   👤 Owner: ${profileAccount.owner.toString()}`);
      console.log(`   🏠 Executable: ${profileAccount.executable}`);
      console.log(`   📅 Rent Epoch: ${profileAccount.rentEpoch}`);
    } else {
      console.log('❌ No User Profile Found');
      console.log('   💡 This wallet has not been initialized with the platform');
    }
    
    // Check for any coin heirs
    console.log('\n🔍 Searching for heir accounts...');
    
    const accounts = await connection.getProgramAccounts(PROGRAM_ID, {
      filters: [
        {
          memcmp: {
            offset: 8, // Skip the discriminator
            bytes: walletPubkey.toBase58(),
          },
        },
      ],
    });
    
    console.log(`📋 Found ${accounts.length} related accounts:`);
    
    accounts.forEach((account, index) => {
      console.log(`   ${index + 1}. ${account.pubkey.toString()}`);
      console.log(`      💰 Lamports: ${account.account.lamports}`);
      console.log(`      📊 Data: ${account.account.data.length} bytes`);
    });
    
  } catch (error: any) {
    console.error('❌ Error checking profile:', error.message);
    console.error('🔧 Make sure the wallet address is valid and the network is accessible');
  }
}

// CLI usage
if (process.argv.length < 3) {
  console.log('Usage: node check-profile.js <wallet-address>');
  console.log('Example: node check-profile.js 9WzDXwBbmkg8ZTbNMqUxvQRAyrZzDsGYdLVL9zYtAWWM');
  process.exit(1);
}

const walletAddress = process.argv[2];
checkProfile(walletAddress).catch(console.error);