# GadoWallet Mobile App

A React Native mobile application for GadoWallet - Solana inheritance management platform.

## Features

- 🔐 **Secure Wallet Connectivity**: Support for Phantom, Solflare, and Backpack wallets via deep linking
- 💰 **Portfolio Management**: Real-time SOL and SPL token balance tracking
- 👥 **Heir Management**: Add, manage, and configure inheritance for multiple heirs
- 📊 **Transaction History**: Complete transaction tracking and details
- 🔒 **Biometric Authentication**: Face ID/Touch ID support for enhanced security
- 🔔 **Push Notifications**: Real-time alerts for inheritance activities
- 🌙 **Modern UI**: Beautiful, responsive design with dark/light theme support

## Getting Started

### Prerequisites

- Node.js 18+
- React Native CLI
- Android Studio (for Android development)
- Xcode (for iOS development)

### Installation

1. Clone the repository
```bash
git clone <repository-url>
cd GadoWallet-Mobile
```

2. Install dependencies
```bash
npm install
```

3. For iOS (macOS only)
```bash
cd ios && pod install && cd ..
```

4. Run the app
```bash
# Android
npm run android

# iOS
npm run ios
```

## Architecture

The app follows a modular architecture with:

### 📁 Project Structure
```
src/
├── navigation/          # React Navigation setup
│   ├── MainTabNavigator.tsx
│   ├── DashboardStack.tsx
│   ├── InheritanceStack.tsx
│   ├── TransactionStack.tsx
│   └── SettingsStack.tsx
├── screens/            # Screen components
│   ├── auth/          # Authentication screens
│   ├── dashboard/     # Portfolio and activity screens
│   ├── inheritance/   # Heir management screens
│   ├── transactions/  # Transaction screens
│   └── settings/      # Settings screens
├── providers/         # Context providers
│   ├── WalletProvider.tsx
│   └── SolanaProvider.tsx
├── theme/            # Design system
│   └── index.ts
└── types/           # TypeScript definitions
    └── navigation.ts
```

### 🏗️ Key Components

- **Navigation**: React Navigation v6 with stack and tab navigators
- **State Management**: React Context for wallet and Solana connection
- **Styling**: Custom theme system with consistent design tokens
- **Wallet Integration**: Deep linking support for mobile wallets
- **Security**: Biometric authentication and secure storage

### 🔗 Wallet Integration

The app supports connecting to popular Solana wallets through deep linking:

- **Phantom**: `phantom://` scheme
- **Solflare**: `solflare://` scheme  
- **Backpack**: `backpack://` scheme

### 🎨 Design System

Comprehensive theme system with:
- Color palettes (primary, secondary, status, neutral)
- Typography scales
- Spacing system
- Component sizes
- Animation durations

## Development Scripts

```bash
# Start Metro bundler
npm start

# Run on Android
npm run android

# Run on iOS  
npm run ios

# Run tests
npm test

# Lint code
npm run lint

# Type checking
npm run type-check
```

## Configuration

### Environment Variables

Create a `.env` file in the root directory:

```env
SOLANA_RPC_ENDPOINT=https://api.devnet.solana.com
SOLANA_NETWORK=devnet
```

### Deep Linking

The app is configured to handle deep links with the `gadowallet://` scheme for wallet callbacks and navigation.

## Deployment

### Android

1. Generate a signed APK:
```bash
cd android
./gradlew assembleRelease
```

2. The APK will be available at `android/app/build/outputs/apk/release/`

### iOS

1. Open the project in Xcode:
```bash
open ios/GadoWallet.xcworkspace
```

2. Configure signing and build for release

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

## License

This project is licensed under the MIT License - see the LICENSE file for details.

## Support

For support and questions, please open an issue on GitHub or contact the development team.