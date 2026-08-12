import React, { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { useTheme } from '@theme';
import {
  Text,
  Button,
  ScreenWrapper,
  View,
  Input,
  TouchableOpacity,
  ScreenFooter,
  KeyboardWrapper,
} from '@components';
import { AppLogoImage } from '@images';
import { useSnackbarStore } from '@store/useSnackbarStore';
import { useSendEngineerOtp, useSendSupplierOtp } from '@hooks';
import { getErrorMessage, getSuccessMessage } from '@utils/error';
import { createStyles } from './styles';
import { Linking, Platform, Keyboard } from 'react-native';
import { PRIVACY_URL, TERMS_URL } from '@constants';

const LoginScreen = ({ navigation }: any) => {
  const { theme } = useTheme();
  const { t } = useTranslation();
  const styles = createStyles(theme);
  const [mobileNumber, setMobileNumber] = useState('');
  const [role, setRole] = useState<'service_engineer' | 'supplier'>('service_engineer');
  const [isKeyboardVisible, setKeyboardVisible] = useState(false);
  const showSnackbar = useSnackbarStore(state => state.showSnackbar);

  useEffect(() => {
    const keyboardDidShowListener = Keyboard.addListener(
      'keyboardDidShow',
      () => setKeyboardVisible(true),
    );
    const keyboardDidHideListener = Keyboard.addListener(
      'keyboardDidHide',
      () => setKeyboardVisible(false),
    );

    return () => {
      keyboardDidShowListener.remove();
      keyboardDidHideListener.remove();
    };
  }, []);


  const sendEngineerOtp = useSendEngineerOtp();
  const sendSupplierOtp = useSendSupplierOtp();

  const handleGetOtp = () => {
    if (mobileNumber.length !== 10) return;

    const onSuccess = (data: any) => {
      showSnackbar({
        type: 'success',
        title: 'Success',
        description: getSuccessMessage(data, t('auth.login.otpSent', 'OTP sent successfully'))
      });
      if (__DEV__ && data.devOtp) {
        console.log(`[DEV OTP] Sent to ${mobileNumber}: ${data.devOtp}`);
      }
      navigation.navigate('OtpVerification', { mobileNumber, role });
    };

    const onError = (error: any) => {
      showSnackbar({
        type: 'error',
        title: 'Error',
        description: getErrorMessage(error)
      });
    };

    if (role === 'service_engineer') {
      sendEngineerOtp.mutate({ phone: mobileNumber, countryCode: '91' }, { onSuccess, onError });
    } else {
      sendSupplierOtp.mutate({ phone: mobileNumber, countryCode: '91', role: 'supplier' }, { onSuccess, onError });
    }
  };

  const isLoading = sendEngineerOtp.isPending || sendSupplierOtp.isPending;

  return (
    <ScreenWrapper withBottomInset={false}>
      <KeyboardWrapper keyboardVerticalOffset={Platform.OS === 'ios' ? 10 : 0}>
        <View style={[
          styles.content,
          isKeyboardVisible && { paddingTop: Platform.OS === 'ios' ? 40 : 30 }
        ]}>
          <View style={[
            styles.illustrationContainer,
            isKeyboardVisible && { marginVertical: 5 }
          ]}>
            <AppLogoImage width={75} height={64} />
          </View>

          <View style={[
            styles.textSection,
            isKeyboardVisible && { marginBottom: 5 }
          ]}>
            <Text variant="semiBold" size={20} align="center">
              {t('auth.login.title')}
            </Text>
          </View>

          <View style={[
            styles.roleSelector,
            isKeyboardVisible && { marginBottom: 5 }
          ]}>
            <TouchableOpacity
              style={[styles.roleButton, role === 'service_engineer' && styles.activeRoleButton]}
              onPress={() => {
                setRole('service_engineer');
                setMobileNumber('');
              }}
            >
              <Text style={[styles.roleText, role === 'service_engineer' && styles.activeRoleText]}>
                {t('auth.login.serviceEngineer', 'Service Engineer')}
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.roleButton, role === 'supplier' && styles.activeRoleButton]}
              onPress={() => {
                setRole('supplier');
                setMobileNumber('');
              }}
            >
              <Text style={[styles.roleText, role === 'supplier' && styles.activeRoleText]}>
                {t('auth.login.supplier', 'Supplier')}
              </Text>
            </TouchableOpacity>
          </View>

          <Text style={[
            styles.instructionText,
            isKeyboardVisible && { marginBottom: 5 }
          ]}>
            {role === 'service_engineer'
              ? t('auth.login.serviceEngineerInstruction', 'Enter your mobile number to continue as a Service Engineer.')
              : t('auth.login.supplierInstruction', 'Enter your mobile number to continue as a Supplier.')}
          </Text>

          <View style={styles.inputCard}>
            <Input
              label={t('auth.login.mobileLabel')}
              placeholder={t('auth.login.mobilePlaceholder')}
              keyboardType="phone-pad"
              maxLength={10}
              isMobile={true}
              validationType="phone"
              value={mobileNumber}
              onChangeText={setMobileNumber}
            />


            <Button
              title={isLoading ? t('common.sendingOtp', 'Sending OTP...') : t('common.getOtp')}
              onPress={handleGetOtp}
              disabled={mobileNumber.length !== 10 || isLoading}
              loading={isLoading}
              style={styles.button}
            />
          </View>
        </View>
      </KeyboardWrapper>

      <ScreenFooter>
        <View style={{ paddingBottom: 20 }}>
          <Text size={12} align="center" color={theme.colors.gray500}>
            {t('auth.login.agreementText')}{' '}
            <Text size={12} color={theme.colors.AzureBlue} variant="bold" onPress={() => Linking.openURL(TERMS_URL)}>{t('auth.login.terms')}</Text>
            {' '}{t('auth.login.and')}{' '}
            <Text size={12} color={theme.colors.AzureBlue} variant="bold" onPress={() => Linking.openURL(PRIVACY_URL)}>{t('auth.login.privacy')}</Text>.
          </Text>
        </View>
      </ScreenFooter>
    </ScreenWrapper>
  );
};

export default LoginScreen;
