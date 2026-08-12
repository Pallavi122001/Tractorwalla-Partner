import React, { useState, useEffect, useRef, useMemo } from 'react';
import { Dimensions, TouchableOpacity, Platform, Keyboard } from 'react-native';
import { useTranslation } from 'react-i18next';
import { useTheme } from '@theme';
import {
    Text,
    Button,
    Header,
    OTPInput,
    ScreenWrapper,
    View,
    FlatList,
    KeyboardWrapper,
} from '@components';
import { WatchIcon } from '@assets/icons';
import {
    ObBoardingSlider1Image,
    ObBoardingSlider2Image,
    ObBoardingSlider3Image
} from '@images';

import { useSnackbarStore } from '@store/useSnackbarStore';
import { useVerifyEngineerOtp, useVerifySupplierOtp, useSendEngineerOtp, useSendSupplierOtp } from '@hooks';
import { getErrorMessage, getSuccessMessage } from '@utils/error';
import { createStyles } from './styles';
import RNOtpVerify from 'react-native-otp-verify';

const { width } = Dimensions.get('window');
const SLIDER_WIDTH = width - 48;

const OtpVerification = ({ navigation, route }: any) => {
    const { mobileNumber, role } = route.params || {};

    const { theme } = useTheme();
    const { t } = useTranslation();
    const styles = createStyles(theme);
    const [timer, setTimer] = useState(30);
    const [activeIndex, setActiveIndex] = useState(0);
    const [otp, setOtp] = useState('');
    const [hasError, setHasError] = useState(false);
    const [isKeyboardVisible, setKeyboardVisible] = useState(false);
    const [otpKey, setOtpKey] = useState(0);
    const flatListRef = useRef<any>(null);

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

    useEffect(() => {
        RNOtpVerify.getOtp()
            .then(() => {
                RNOtpVerify.addListener(otpHandler);
            })
            .catch(console.log);

        return () => {
            RNOtpVerify.removeListener();
        };
    }, []);

    const otpHandler = (message: string) => {
        if (message) {
            const match = message.match(/(\d{6})/g);
            if (match && match[0]) {
                const otpStr = match[0];
                setOtp(otpStr);
                setHasError(false);
                RNOtpVerify.removeListener();
                Keyboard.dismiss();
            }
        }
    };

    const SLIDER_DATA = useMemo(() => {
        const sliderKeys = role === 'supplier' ? 'auth.otp.sliders.supplier' : 'auth.otp.sliders.mechanic';
        const sliderTitles = t(sliderKeys, { returnObjects: true }) as string[];

        return [
            {
                id: '1',
                image: ObBoardingSlider1Image,
                title: sliderTitles[0] || '',
            },
            {
                id: '2',
                image: ObBoardingSlider2Image,
                title: sliderTitles[1] || '',
            },
            {
                id: '3',
                image: ObBoardingSlider3Image,
                title: sliderTitles[2] || '',
            },
        ];
    }, [t, role]);

    useEffect(() => {
        if (isKeyboardVisible) return;
        const autoScroll = setInterval(() => {
            const nextIndex = (activeIndex + 1) % SLIDER_DATA.length;
            setActiveIndex(nextIndex);
            if (flatListRef.current) {
                try {
                    flatListRef.current.scrollToIndex({
                        index: nextIndex,
                        animated: true,
                    });
                } catch {
                    // Ignore layout errors if FlatList is unmounting
                }
            }
        }, 4000);

        return () => clearInterval(autoScroll);
    }, [activeIndex, SLIDER_DATA.length, isKeyboardVisible]);

    useEffect(() => {
        let interval: any;
        if (timer > 0) {
            interval = setInterval(() => {
                setTimer(prev => prev - 1);
            }, 1000);
        }
        return () => clearInterval(interval);
    }, [timer]);

    const verifyEngineerOtp = useVerifyEngineerOtp();
    const verifySupplierOtp = useVerifySupplierOtp();
    const sendEngineerOtp = useSendEngineerOtp();
    const sendSupplierOtp = useSendSupplierOtp();

    const handleContinue = () => {
        if (otp.length !== 6) return;

        const onSuccess = (data: any) => {
            showSnackbar({
                type: 'success',
                title: 'Welcome',
                description: getSuccessMessage(data, t('auth.otp.success', 'Login successful'))
            });

            // Check status and onboarding completion
            const profile = role === 'supplier' ? data.supplier : data.serviceEngineer;
            const isCompleted = profile?.onboardingCompleted;
            const appStatus = profile?.applicationStatus;

            if (appStatus === 'approved') {
                if (isCompleted) {
                    navigation.reset({
                        index: 0,
                        routes: [{ name: 'Main', params: { screen: 'Home' } }],
                    });
                } else {
                    navigation.replace('BasicProfile', { role: role || 'service_engineer' });
                }
            } else if (appStatus === 'pending_review') {
                navigation.replace('PendingApproval', { role: role || 'service_engineer' });
            } else if (appStatus === 'rejected') {
                // If rejected, they must redo/start fresh, so send them to the beginning of onboarding
                navigation.replace('BasicProfile', { role: role || 'service_engineer' });
            } else if (appStatus === 'pending' || appStatus === 'in_progress') {
                if (isCompleted) {
                    navigation.replace('PendingApproval', { role: role || 'service_engineer' });
                } else {
                    navigation.replace('BasicProfile', { role: role || 'service_engineer' });
                }
            } else {
                navigation.replace('Login');
            }
        };

        const onError = (error: any) => {
            setHasError(true);
            showSnackbar({
                type: 'error',
                title: 'Verification Failed',
                description: getErrorMessage(error)
            });
        };

        if (role === 'service_engineer') {
            verifyEngineerOtp.mutate({ phone: mobileNumber, countryCode: '91', otp }, { onSuccess, onError });
        } else {
            verifySupplierOtp.mutate({ phone: mobileNumber, countryCode: '91', role: 'supplier', otp }, { onSuccess, onError });
        }
    };

    const handleResendOTP = () => {
        setOtp(''); // Clear the OTP inputs instantly
        setHasError(false);
        setOtpKey(prev => prev + 1); // Remount OTPInput with a fresh slate
        const onSuccess = (data: any) => {
            setTimer(30);
            showSnackbar({
                type: 'success',
                title: 'Success',
                description: `${getSuccessMessage(data, t('auth.login.otpSent', 'OTP sent successfully'))}`
            });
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

    const isVerifying = verifyEngineerOtp.isPending || verifySupplierOtp.isPending;

    const renderSlide = ({ item }: { item: any }) => (
        <View style={styles.slide}>
            <item.image width={169} height={111} />
            <Text variant="bold" size={18} color={theme.colors.gray900} style={styles.serviceText}>
                {item.title}
            </Text>
        </View>
    );

    return (
        <ScreenWrapper>
            <View style={styles.container}>
                <Header onPressLogo={() => navigation.goBack()} />
                <KeyboardWrapper
                    keyboardVerticalOffset={Platform.OS === 'ios' ? 40 : 0}

                >
                    <View style={styles.content}>
                        <View style={[
                            styles.sliderSection,
                            isKeyboardVisible && { height: 120, marginTop: 20 }
                        ]}>
                            {!isKeyboardVisible ? (
                                <FlatList
                                    ref={flatListRef}
                                    data={SLIDER_DATA}
                                    removeClippedSubviews={false}
                                    keyboardShouldPersistTaps="handled"
                                    initialNumToRender={3}
                                    windowSize={3}
                                    renderItem={renderSlide}
                                    horizontal
                                    pagingEnabled
                                    showsHorizontalScrollIndicator={false}
                                    keyExtractor={(item) => item.id}
                                    onMomentumScrollEnd={(e) => {
                                        const index = Math.round(e.nativeEvent.contentOffset.x / SLIDER_WIDTH);
                                        setActiveIndex(index);
                                    }}
                                />
                            ) : (
                                <View style={styles.slide}>
                                    <Text variant="bold" size={16} color={theme.colors.gray900} style={[styles.serviceText, { marginTop: 0 }]}>
                                        {SLIDER_DATA[activeIndex]?.title}
                                    </Text>
                                </View>
                            )}

                            {!isKeyboardVisible && (
                                <View style={styles.paginationDots}>
                                    {SLIDER_DATA.map((_, index) => (
                                        <View
                                            key={index}
                                            style={[
                                                styles.dot,
                                                {
                                                    backgroundColor: index === activeIndex
                                                        ? theme.colors.brandRed
                                                        : theme.colors.gray300
                                                }
                                            ]}
                                        />
                                    ))}
                                </View>
                            )}
                        </View>

                        <View style={[styles.inputCard, isKeyboardVisible && { marginTop: 10 }]}>
                            <View style={isKeyboardVisible && { marginTop: 5 }}>
                                <Text variant="semiBold" size={isKeyboardVisible ? 16 : 18} align="center">
                                    {t('auth.otp.title', 'Verify Your Mobile Number')}
                                </Text>
                                {!isKeyboardVisible && (
                                    <Text
                                        variant="regular"
                                        size={12}
                                        color={theme.colors.gray500}
                                        align="center"
                                        style={styles.subText}
                                    >
                                        {t('auth.otp.subtitle', 'Enter the 6-digit OTP sent to Your Mobile Number')}
                                    </Text>
                                )}
                            </View>

                            <View style={styles.otpWrapper}>
                                <OTPInput
                                    key={otpKey}
                                    length={6}
                                    value={otp}
                                    onComplete={(value) => {
                                        setOtp(value);
                                        setHasError(false);
                                    }}
                                    onChange={(value) => {
                                        setOtp(value);
                                        setHasError(false);
                                    }}
                                    error={hasError}
                                />
                            </View>

                            <View style={styles.timerSection}>
                                {timer > 0 ? (
                                    <View style={styles.timerRow}>
                                        <WatchIcon size={14} color={theme.colors.gray500} style={{ marginRight: 6 }} />
                                        <Text size={12} color={theme.colors.gray500}>
                                            {t('auth.otp.resendText', "Resend OTP in")}{' '}
                                        </Text>
                                        <Text size={12} color={theme.colors.AzureBlue} variant="bold" style={{ marginLeft: 4 }}>
                                            00:{timer < 10 ? `0${timer}` : timer}
                                        </Text>
                                    </View>
                                ) : (
                                    <TouchableOpacity
                                        onPress={handleResendOTP}
                                        style={styles.resendBtn}
                                    >
                                        <Text size={12} color={theme.colors.brandRed} variant="bold">
                                            {t('auth.otp.resendBtn', 'Resend OTP')}
                                        </Text>
                                    </TouchableOpacity>
                                )}
                            </View>

                            <Button
                                title={isVerifying ? t('common.verifying', 'Verifying...') : t('common.continue', 'CONTINUE')}
                                onPress={handleContinue}
                                loading={isVerifying}
                                disabled={otp.length !== 6 || isVerifying}
                                style={styles.button}
                            />
                        </View>
                    </View>

                </KeyboardWrapper>
            </View>
        </ScreenWrapper>
    );
};


export default OtpVerification;
