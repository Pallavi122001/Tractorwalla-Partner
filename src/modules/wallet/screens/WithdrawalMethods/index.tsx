import React, { useState } from 'react';
import { ScrollView, TouchableOpacity, Keyboard } from 'react-native';
import { ScreenWrapper, View, Text, SecondaryHeader, Input, Button } from '@components';
import { useTheme, useThemedStyles } from '@theme';
import { useTranslation } from 'react-i18next';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { createStyles } from './styles';
import { RootStackParamList } from '@navigation/NavigationTypes';
import { useSearchBanks, useAddBankAccount, useAddUpiId } from '../../../../shared/hooks/useWallet';
import useDebounce from '../../../../shared/hooks/useDebounce';

type Props = NativeStackScreenProps<RootStackParamList, 'WithdrawalMethods'>;

const WithdrawalMethodsScreen = ({ route, navigation }: Props) => {
  const { theme } = useTheme();
  const styles = useThemedStyles(createStyles);
  const { t } = useTranslation();
  const [activeTab, setActiveTab] = useState(route.params.type || 'UPI');
  const [agreed, setAgreed] = useState(false);

  // UPI State
  const [upiId, setUpiId] = useState('');
  const [upiPhone, setUpiPhone] = useState('');

  // Bank State
  const [bankSearchQuery, setBankSearchQuery] = useState('');
  const [isBankDropdownOpen, setIsBankDropdownOpen] = useState(false);
  const debouncedBankQuery = useDebounce(bankSearchQuery, 300);
  const { data: bankResults, isLoading: searchingBanks } = useSearchBanks(debouncedBankQuery);
  const [selectedBank, setSelectedBank] = useState<string>('');
  const [accountName, setAccountName] = useState('');
  const [accountNumber, setAccountNumber] = useState('');
  const [ifsc, setIfsc] = useState('');
  const [bankPhone, setBankPhone] = useState('');

  const addBankAccountMutation = useAddBankAccount();
  const addUpiIdMutation = useAddUpiId();

  const handleSave = () => {
    if (activeTab === 'UPI') {
      addUpiIdMutation.mutate({ upiId, phoneNumber: upiPhone }, {
        onSuccess: () => navigation.goBack()
      });
    } else {
      addBankAccountMutation.mutate({
        accountHolderName: accountName,
        accountNumber,
        ifscCode: ifsc,
        bankName: selectedBank,
        phoneNumber: bankPhone
      }, {
        onSuccess: () => navigation.goBack()
      });
    }
  };

  const isUpiValid = (upi: string) => /^[\w.-]+@[\w.-]+$/.test(upi);
  const isPhoneValid = (phone: string) => /^[0-9]{10}$/.test(phone);
  const isAccountValid = (acc: string) => /^[0-9]{9,18}$/.test(acc);
  const isIfscValid = (ifsc: string) => /^[A-Z]{4}0[A-Z0-9]{6}$/.test(ifsc);
  const isNameValid = (name: string) => name.trim().length >= 2;

  const isFormValid = () => {
    if (!agreed) return false;
    if (activeTab === 'UPI') {
      return isUpiValid(upiId) && isPhoneValid(upiPhone);
    }
    return !!selectedBank && isNameValid(accountName) && isAccountValid(accountNumber) && isIfscValid(ifsc) && isPhoneValid(bankPhone);
  };

  // Dynamic bank suggestions directly from backend API search
  const bankSuggestions = bankResults?.banks?.map(b => b.name) || [];

  const isSaving = addBankAccountMutation.isPending || addUpiIdMutation.isPending;

  return (
    <ScreenWrapper>
      <SecondaryHeader title={t('main.wallet.withdrawalTitle', 'Withdrawal')}
        onBack={() => navigation.goBack()} />

      <View style={styles.tabContainer}>
        <TouchableOpacity
          style={[styles.tab, activeTab === 'UPI' && styles.activeTab]}
          onPress={() => setActiveTab('UPI')}
        >
          <Text size={12} variant="medium" color={activeTab === 'UPI' ? theme.colors.white : theme.colors.primaryRed}>
            UPI (Recommended)
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.tab, activeTab === 'BANK' && styles.activeTab]}
          onPress={() => setActiveTab('BANK')}
        >
          <Text size={12} variant="medium" color={activeTab === 'BANK' ? theme.colors.white : theme.colors.primaryRed}>
            Bank Account
          </Text>
        </TouchableOpacity>
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent} keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>
        <View style={styles.infoBox}>
          <Text size={11} color={theme.colors.gray600}>
            🛡️ {t('main.wallet.methods.secureNote', 'We need your bank details for secure wallet transactions')}
          </Text>
        </View>

        <View style={styles.form}>
          {activeTab === 'UPI' ? (
            <>
              <Input
                label="UPI ID"
                placeholder="example@upi"
                required
                value={upiId}
                onChangeText={setUpiId}
                maxLength={50}
                validationType="text-with-punctuation"
                autoCapitalize="none"
                error={upiId && !isUpiValid(upiId) ? "Enter a valid UPI ID" : undefined}
              />
              <Text size={10} color={theme.colors.gray400} style={{ marginTop: -10, marginBottom: 15 }}>
                Make sure your UPI ID is active
              </Text>
              <Input
                label="Phone Number"
                placeholder="+91- 1234567890"
                keyboardType="phone-pad"
                required
                value={upiPhone}
                onChangeText={setUpiPhone}
                maxLength={10}
                validationType="phone"
                error={upiPhone && !isPhoneValid(upiPhone) ? "Enter a valid 10-digit phone number" : undefined}
              />
              <Text size={10} color={theme.colors.gray400} style={{ marginTop: -10, marginBottom: 15 }}>
                Must match your bank registered number
              </Text>
            </>
          ) : (
            <>
              <View style={{ zIndex: 1000, position: 'relative' }}>
                <Input
                  label="Bank Name"
                  placeholder="Type to search bank name..."
                  required
                  value={bankSearchQuery}
                  onChangeText={(text) => {
                    setBankSearchQuery(text);
                    setSelectedBank(text);
                    setIsBankDropdownOpen(true);
                  }}
                  onFocus={() => setIsBankDropdownOpen(true)}
                />
                {isBankDropdownOpen && (searchingBanks || bankSuggestions.length > 0) && (
                  <View style={styles.inlineDropdown}>
                    <ScrollView
                      keyboardShouldPersistTaps="always"
                      nestedScrollEnabled
                      style={{ maxHeight: 200 }}
                    >
                      {searchingBanks ? (
                        <View style={{ padding: 12, alignItems: 'center' }}>
                          <Text size={12} color={theme.colors.gray500}>Searching banks...</Text>
                        </View>
                      ) : (
                        bankSuggestions.map((bankName, idx) => (
                          <TouchableOpacity
                            key={`${bankName}-${idx}`}
                            style={styles.inlineDropdownItem}
                            onPress={() => {
                              setSelectedBank(bankName);
                              setBankSearchQuery(bankName);
                              setIsBankDropdownOpen(false);
                              Keyboard.dismiss();
                            }}
                          >
                            <Text size={14} color={theme.colors.gray800}>{bankName}</Text>
                          </TouchableOpacity>
                        ))
                      )}
                    </ScrollView>
                  </View>
                )}
              </View>
              <Input
                label="Account Holder Name"
                required
                placeholder="Account Holder Name"
                value={accountName}
                onChangeText={setAccountName}
                maxLength={30}
                validationType="name"
                error={accountName && !isNameValid(accountName) ? "Name must be at least 2 characters long" : undefined}
              />
              <Input
                label="Account Number"
                placeholder="**********"
                required
                keyboardType="numeric"
                value={accountNumber}
                onChangeText={setAccountNumber}
                maxLength={18}
                validationType="phone"
                error={accountNumber && !isAccountValid(accountNumber) ? "Account number must be 9-18 digits" : undefined}
              />
              <Input
                label="IFSC Code"
                required
                placeholder="Enter valid IFSC Code"
                value={ifsc}
                onChangeText={(text) => setIfsc(text.toUpperCase())}
                autoCapitalize="characters"
                maxLength={11}
                validationType="alphanumeric"
                error={ifsc && !isIfscValid(ifsc) ? "Invalid IFSC format (e.g., HDFC0000123)" : undefined}
              />
              <Input
                label="Phone Number"
                required
                placeholder="+91 | Enter Phone Number"
                keyboardType="phone-pad"
                value={bankPhone}
                onChangeText={setBankPhone}
                maxLength={10}
                validationType="phone"
                error={bankPhone && !isPhoneValid(bankPhone) ? "Enter a valid 10-digit phone number" : undefined}
              />
            </>
          )}

          <TouchableOpacity
            style={styles.checkboxRow}
            onPress={() => setAgreed(!agreed)}
          >
            <View style={[styles.checkbox, agreed && styles.checked]}>
              {agreed && <Text color={theme.colors.white} size={10}>✓</Text>}
            </View>
            <Text size={12} color={theme.colors.textPrimary}>
              {t('main.wallet.methods.confirm', 'I confirm that the above details are correct')}
            </Text>
          </TouchableOpacity>
        </View>
      </ScrollView>

      <View style={styles.footer}>
        <Button
          title={isSaving ? t('common.saving', 'Saving...') : t('common.saveContinue', 'Save & Continue')}
          onPress={handleSave}
          loading={isSaving}
          disabled={!isFormValid() || isSaving}
        />
      </View>
    </ScreenWrapper>
  );
};

export default WithdrawalMethodsScreen;
