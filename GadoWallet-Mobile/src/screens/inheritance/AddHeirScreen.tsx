import React, {useState} from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  TextInput,
  Alert,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import {SafeAreaView} from 'react-native-safe-area-context';
import Icon from 'react-native-vector-icons/MaterialIcons';

import {colors, spacing, typography, borderRadius, shadows} from '../../theme';
import {ScreenProps} from '../../types/navigation';

const AddHeirScreen: React.FC<ScreenProps<'AddHeir'>> = ({navigation}) => {
  const [heirName, setHeirName] = useState('');
  const [walletAddress, setWalletAddress] = useState('');
  const [percentage, setPercentage] = useState('');
  const [email, setEmail] = useState('');
  const [relationship, setRelationship] = useState('');
  const [loading, setLoading] = useState(false);

  const relationships = [
    'Spouse',
    'Child',
    'Parent',
    'Sibling',
    'Friend',
    'Business Partner',
    'Other',
  ];

  const validateWalletAddress = (address: string): boolean => {
    // Basic Solana address validation (base58, 32-44 characters)
    const solanaAddressRegex = /^[1-9A-HJ-NP-Za-km-z]{32,44}$/;
    return solanaAddressRegex.test(address);
  };

  const validateForm = (): boolean => {
    if (!heirName.trim()) {
      Alert.alert('Error', 'Please enter heir name');
      return false;
    }

    if (!walletAddress.trim()) {
      Alert.alert('Error', 'Please enter wallet address');
      return false;
    }

    if (!validateWalletAddress(walletAddress)) {
      Alert.alert('Error', 'Please enter a valid Solana wallet address');
      return false;
    }

    const percentageNum = parseFloat(percentage);
    if (!percentage || isNaN(percentageNum) || percentageNum <= 0 || percentageNum > 100) {
      Alert.alert('Error', 'Please enter a valid percentage (1-100)');
      return false;
    }

    if (!relationship) {
      Alert.alert('Error', 'Please select a relationship');
      return false;
    }

    return true;
  };

  const handleAddHeir = async () => {
    if (!validateForm()) return;

    try {
      setLoading(true);

      // Simulate API call to add heir
      await new Promise(resolve => setTimeout(resolve, 2000));

      Alert.alert(
        'Success',
        'Heir added successfully! They will receive a notification to accept the inheritance.',
        [
          {
            text: 'OK',
            onPress: () => navigation.goBack(),
          },
        ],
      );
    } catch (error) {
      console.error('Error adding heir:', error);
      Alert.alert('Error', 'Failed to add heir. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleScanQR = () => {
    Alert.alert(
      'QR Scanner',
      'QR code scanner would open here to scan wallet address',
    );
  };

  const handlePasteAddress = async () => {
    try {
      // In a real app, you would use Clipboard.getString()
      Alert.alert('Paste', 'Clipboard functionality would paste address here');
    } catch (error) {
      Alert.alert('Error', 'Failed to paste from clipboard');
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <KeyboardAvoidingView
        style={styles.keyboardAvoid}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
        <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
          {/* Header */}
          <View style={styles.header}>
            <TouchableOpacity
              style={styles.backButton}
              onPress={() => navigation.goBack()}>
              <Icon name="arrow-back" size={24} color={colors.textPrimary} />
            </TouchableOpacity>
            <Text style={styles.title}>Add New Heir</Text>
            <View style={styles.placeholder} />
          </View>

          {/* Form */}
          <View style={styles.form}>
            {/* Heir Name */}
            <View style={styles.inputGroup}>
              <Text style={styles.label}>Heir Name *</Text>
              <TextInput
                style={styles.input}
                value={heirName}
                onChangeText={setHeirName}
                placeholder="Enter heir's full name"
                placeholderTextColor={colors.textSecondary}
                autoCapitalize="words"
              />
            </View>

            {/* Wallet Address */}
            <View style={styles.inputGroup}>
              <Text style={styles.label}>Wallet Address *</Text>
              <View style={styles.addressInputContainer}>
                <TextInput
                  style={styles.addressInput}
                  value={walletAddress}
                  onChangeText={setWalletAddress}
                  placeholder="Enter Solana wallet address"
                  placeholderTextColor={colors.textSecondary}
                  autoCapitalize="none"
                  autoCorrect={false}
                  multiline
                />
                <View style={styles.addressActions}>
                  <TouchableOpacity
                    style={styles.addressActionButton}
                    onPress={handleScanQR}>
                    <Icon name="qr-code-scanner" size={20} color={colors.primary} />
                  </TouchableOpacity>
                  <TouchableOpacity
                    style={styles.addressActionButton}
                    onPress={handlePasteAddress}>
                    <Icon name="content-paste" size={20} color={colors.primary} />
                  </TouchableOpacity>
                </View>
              </View>
              <Text style={styles.helperText}>
                The heir's Solana wallet address where they'll receive the inheritance
              </Text>
            </View>

            {/* Percentage */}
            <View style={styles.inputGroup}>
              <Text style={styles.label}>Inheritance Percentage *</Text>
              <View style={styles.percentageContainer}>
                <TextInput
                  style={styles.percentageInput}
                  value={percentage}
                  onChangeText={setPercentage}
                  placeholder="0"
                  placeholderTextColor={colors.textSecondary}
                  keyboardType="numeric"
                />
                <Text style={styles.percentageSymbol}>%</Text>
              </View>
              <Text style={styles.helperText}>
                Percentage of your assets this heir will inherit
              </Text>
            </View>

            {/* Email (Optional) */}
            <View style={styles.inputGroup}>
              <Text style={styles.label}>Email (Optional)</Text>
              <TextInput
                style={styles.input}
                value={email}
                onChangeText={setEmail}
                placeholder="heir@example.com"
                placeholderTextColor={colors.textSecondary}
                keyboardType="email-address"
                autoCapitalize="none"
              />
              <Text style={styles.helperText}>
                Email for notifications (if they don't have the app)
              </Text>
            </View>

            {/* Relationship */}
            <View style={styles.inputGroup}>
              <Text style={styles.label}>Relationship *</Text>
              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                style={styles.relationshipContainer}>
                {relationships.map((rel) => (
                  <TouchableOpacity
                    key={rel}
                    style={[
                      styles.relationshipChip,
                      relationship === rel && styles.relationshipChipSelected,
                    ]}
                    onPress={() => setRelationship(rel)}>
                    <Text
                      style={[
                        styles.relationshipChipText,
                        relationship === rel && styles.relationshipChipTextSelected,
                      ]}>
                      {rel}
                    </Text>
                  </TouchableOpacity>
                ))}
              </ScrollView>
            </View>

            {/* Information Section */}
            <View style={styles.infoSection}>
              <Text style={styles.infoTitle}>What happens next?</Text>
              <View style={styles.infoItem}>
                <Icon name="notifications" size={20} color={colors.primary} />
                <Text style={styles.infoText}>
                  The heir will receive a notification to accept the inheritance
                </Text>
              </View>
              <View style={styles.infoItem}>
                <Icon name="verified-user" size={20} color={colors.primary} />
                <Text style={styles.infoText}>
                  They must verify their identity to activate the inheritance
                </Text>
              </View>
              <View style={styles.infoItem}>
                <Icon name="schedule" size={20} color={colors.primary} />
                <Text style={styles.infoText}>
                  Inheritance becomes claimable after your inactivity period
                </Text>
              </View>
            </View>
          </View>
        </ScrollView>

        {/* Bottom Actions */}
        <View style={styles.bottomActions}>
          <TouchableOpacity
            style={styles.cancelButton}
            onPress={() => navigation.goBack()}>
            <Text style={styles.cancelButtonText}>Cancel</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.addButton, loading && styles.addButtonDisabled]}
            onPress={handleAddHeir}
            disabled={loading}>
            <Text style={styles.addButtonText}>
              {loading ? 'Adding...' : 'Add Heir'}
            </Text>
          </TouchableOpacity>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  keyboardAvoid: {
    flex: 1,
  },
  scrollView: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  backButton: {
    padding: spacing.sm,
  },
  title: {
    fontSize: typography.fontSize.xl,
    fontWeight: typography.fontWeight.semibold,
    color: colors.textPrimary,
  },
  placeholder: {
    width: 40,
  },
  form: {
    padding: spacing.lg,
  },
  inputGroup: {
    marginBottom: spacing.xl,
  },
  label: {
    fontSize: typography.fontSize.md,
    fontWeight: typography.fontWeight.medium,
    color: colors.textPrimary,
    marginBottom: spacing.sm,
  },
  input: {
    backgroundColor: colors.surface,
    borderRadius: borderRadius.lg,
    padding: spacing.md,
    fontSize: typography.fontSize.md,
    color: colors.textPrimary,
    borderWidth: 1,
    borderColor: colors.border,
  },
  addressInputContainer: {
    backgroundColor: colors.surface,
    borderRadius: borderRadius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    flexDirection: 'row',
    alignItems: 'flex-start',
  },
  addressInput: {
    flex: 1,
    padding: spacing.md,
    fontSize: typography.fontSize.md,
    color: colors.textPrimary,
    minHeight: 60,
    textAlignVertical: 'top',
  },
  addressActions: {
    flexDirection: 'row',
    padding: spacing.sm,
  },
  addressActionButton: {
    padding: spacing.sm,
    marginLeft: spacing.xs,
  },
  percentageContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderRadius: borderRadius.lg,
    borderWidth: 1,
    borderColor: colors.border,
  },
  percentageInput: {
    flex: 1,
    padding: spacing.md,
    fontSize: typography.fontSize.md,
    color: colors.textPrimary,
    textAlign: 'right',
  },
  percentageSymbol: {
    fontSize: typography.fontSize.md,
    color: colors.textSecondary,
    paddingRight: spacing.md,
  },
  helperText: {
    fontSize: typography.fontSize.sm,
    color: colors.textSecondary,
    marginTop: spacing.sm,
  },
  relationshipContainer: {
    flexDirection: 'row',
  },
  relationshipChip: {
    backgroundColor: colors.surface,
    borderRadius: borderRadius.lg,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    marginRight: spacing.sm,
    borderWidth: 1,
    borderColor: colors.border,
  },
  relationshipChipSelected: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  relationshipChipText: {
    fontSize: typography.fontSize.sm,
    color: colors.textPrimary,
  },
  relationshipChipTextSelected: {
    color: colors.white,
  },
  infoSection: {
    backgroundColor: colors.surface,
    borderRadius: borderRadius.lg,
    padding: spacing.lg,
    marginTop: spacing.lg,
    ...shadows.sm,
  },
  infoTitle: {
    fontSize: typography.fontSize.md,
    fontWeight: typography.fontWeight.semibold,
    color: colors.textPrimary,
    marginBottom: spacing.md,
  },
  infoItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: spacing.sm,
  },
  infoText: {
    flex: 1,
    fontSize: typography.fontSize.sm,
    color: colors.textSecondary,
    marginLeft: spacing.sm,
  },
  bottomActions: {
    flexDirection: 'row',
    padding: spacing.lg,
    borderTopWidth: 1,
    borderTopColor: colors.border,
    gap: spacing.md,
  },
  cancelButton: {
    flex: 1,
    backgroundColor: colors.surface,
    paddingVertical: spacing.md,
    borderRadius: borderRadius.lg,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: colors.border,
  },
  cancelButtonText: {
    fontSize: typography.fontSize.md,
    fontWeight: typography.fontWeight.semibold,
    color: colors.textPrimary,
  },
  addButton: {
    flex: 2,
    backgroundColor: colors.primary,
    paddingVertical: spacing.md,
    borderRadius: borderRadius.lg,
    alignItems: 'center',
  },
  addButtonDisabled: {
    opacity: 0.6,
  },
  addButtonText: {
    fontSize: typography.fontSize.md,
    fontWeight: typography.fontWeight.semibold,
    color: colors.white,
  },
});

export default AddHeirScreen;