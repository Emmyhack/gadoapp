# GadoWallet Mobile App - Deployment Guide

## 📱 Overview

This guide provides comprehensive instructions for setting up, building, and deploying the GadoWallet mobile application. The app is built using React Native and integrates with Solana blockchain for digital asset inheritance management.

## 🛠️ Prerequisites

### System Requirements
- **Node.js**: Version 18.20.8 or later
- **npm**: Version 10.8.2 or later
- **React Native CLI**: Latest version
- **Git**: For cloning repositories

### Platform-Specific Requirements

#### For Android Development:
- **Android Studio**: Latest version with Android SDK
- **Java Development Kit (JDK)**: Version 17 or later
- **Android SDK Platform Tools**: API level 34 or higher
- **Android Device/Emulator**: For testing

#### For iOS Development (macOS only):
- **Xcode**: Version 15 or later
- **iOS Simulator**: For testing
- **CocoaPods**: For iOS dependency management

## 🚀 Installation Guide

### 1. Clone the Repository

```bash
git clone https://github.com/Emmyhack/GadoWallet.git
cd GadoWallet/GadoWallet-Mobile
```

### 2. Install Dependencies

```bash
# Install Node.js dependencies
npm install

# For iOS (macOS only)
cd ios && pod install && cd ..
```

### 3. Environment Setup

#### Configure Metro Bundler
The project includes a pre-configured `metro.config.js` with Solana compatibility:

```javascript
// Already included - crypto polyfills for Solana Web3.js
const config = {
  resolver: {
    alias: {
      crypto: 'react-native-crypto',
      stream: 'stream-browserify',
      buffer: 'buffer',
    },
  },
};
```

#### TypeScript Configuration
Ensure `tsconfig.json` is properly configured for React Native:

```json
{
  "extends": "@tsconfig/react-native/tsconfig.json",
  "compilerOptions": {
    "allowSyntheticDefaultImports": true,
    "jsx": "react-native",
    "strict": true
  }
}
```

## 🔧 Development Workflow

### 1. Start the Development Server

```bash
# Start Metro bundler
npm start

# In separate terminals:
# For Android
npm run android

# For iOS (macOS only)
npm run ios
```

### 2. Code Quality Checks

```bash
# Type checking
npm run typecheck

# Linting
npm run lint

# Testing
npm test
```

## 🏗️ Building for Production

### Android Build

```bash
# Generate release APK
npm run build:android

# The APK will be available at:
# android/app/build/outputs/apk/release/app-release.apk
```

### iOS Build (macOS only)

```bash
# Build for App Store
npm run build:ios

# The archive will be created in Xcode
# Use Xcode Organizer to upload to App Store Connect
```

## 📱 Key Features Implemented

### ✅ Completed Features

1. **Wallet Integration**
   - Phantom Wallet support
   - Solflare Wallet support
   - Backpack Wallet support
   - Deep link integration
   - Secure key management

2. **Portfolio Management**
   - SOL balance display
   - SPL token support
   - Real-time balance updates
   - Transaction history
   - Asset overview

3. **Inheritance System**
   - Add/manage heirs
   - Set inheritance amounts
   - Configure inactivity periods
   - Smart contract integration
   - Claim inheritance functionality

4. **Mobile-Optimized UI**
   - Responsive design
   - Touch-friendly interactions
   - Loading states
   - Error handling
   - Dark/light theme support

5. **Blockchain Integration**
   - Solana Web3.js integration
   - Smart contract interaction
   - Transaction signing
   - Account management

### 🔧 Technical Architecture

#### Navigation Structure
```
App Navigator (Stack)
├── Welcome Screen
├── Connect Wallet Screen
└── Main Tab Navigator
    ├── Dashboard Tab (Portfolio, Activity)
    ├── Inheritance Tab (Manage Heirs, Settings)
    ├── Transactions Tab (Send, History)
    └── Settings Tab (Security, About)
```

#### State Management
- React Context for wallet state
- Local state with React hooks
- AsyncStorage for persistence

#### Security Features
- No private key storage
- Wallet-based authentication
- Secure transaction signing
- Input validation

## 🔍 Testing

### Unit Testing
```bash
npm test
```

### Integration Testing
```bash
# Test on physical device
npm run android -- --device

# Test on simulator
npm run ios -- --simulator="iPhone 15"
```

## 🚀 Deployment

### Android Play Store

1. **Generate Signed APK**
   ```bash
   cd android
   ./gradlew assembleRelease
   ```

2. **Upload to Play Console**
   - Sign in to Google Play Console
   - Create new app or update existing
   - Upload APK/AAB file
   - Complete store listing

### iOS App Store

1. **Archive in Xcode**
   ```bash
   cd ios
   xcodebuild -workspace GadoWalletMobile.xcworkspace \
              -scheme GadoWalletMobile \
              -archivePath GadoWalletMobile.xcarchive \
              archive
   ```

2. **Upload to App Store Connect**
   - Use Xcode Organizer
   - Validate and upload
   - Submit for review

## 🐛 Troubleshooting

### Common Issues

#### 1. Metro Bundler Errors
```bash
# Clear cache
npm start -- --reset-cache

# Clean build
rm -rf node_modules && npm install
```

#### 2. Android Build Issues
```bash
# Clean Android build
cd android && ./gradlew clean && cd ..

# Reset Android emulator
```

#### 3. iOS Build Issues
```bash
# Clean iOS build
cd ios && rm -rf build && cd ..

# Reset CocoaPods
cd ios && pod deintegrate && pod install && cd ..
```

#### 4. TypeScript Errors
```bash
# Check for type issues
npm run typecheck

# Fix common issues in tsconfig.json
```

### Crypto Polyfill Issues

If you encounter Solana Web3.js compatibility issues:

1. Ensure polyfills are properly configured in `index.js`
2. Check `metro.config.js` for proper aliases
3. Verify buffer polyfill is working

## 📋 Environment Variables

Create `.env` file in the project root:

```env
# Solana Network Configuration
SOLANA_NETWORK=devnet
SOLANA_RPC_URL=https://api.devnet.solana.com

# App Configuration
APP_NAME=GadoWallet
APP_VERSION=1.0.0

# Smart Contract
GADO_PROGRAM_ID=EciS2vNDTe5S6WnNWEBmdBmKjQL5bsXyfauYmxPFKQGu
```

## 🔐 Security Considerations

### Best Practices
1. **Never store private keys** in the app
2. **Validate all user inputs** before processing
3. **Use HTTPS** for all network requests
4. **Implement proper error handling** for blockchain operations
5. **Test thoroughly** on both mainnet and devnet

### Code Signing
- Ensure proper code signing certificates for production builds
- Use App Store Connect or Google Play Console signing

## 📚 Additional Resources

### Documentation
- [React Native Documentation](https://reactnative.dev/docs/getting-started)
- [Solana Web3.js Documentation](https://solana-labs.github.io/solana-web3.js/)
- [Anchor Framework Documentation](https://www.anchor-lang.com/)

### Community
- [GadoWallet Repository](https://github.com/Emmyhack/GadoWallet)
- [React Native Community](https://reactnative.dev/community/overview)
- [Solana Developer Discord](https://discord.gg/solana)

## 📞 Support

For technical support or questions:
- Create an issue on GitHub
- Contact the development team
- Check the documentation

---

**Built with ❤️ by the GadoWallet Team**

*Last updated: October 2025*