import React, { useCallback } from 'react';
import { ScrollView, Linking, RefreshControl } from 'react-native';
import { useTranslation } from 'react-i18next';
import { useTheme, useThemedStyles } from '@theme';
import {
  View,
  Text,
  ScreenWrapper,
  SecondaryHeader,
  TouchableOpacity,
} from '@components';
import { createStyles } from './styles';
import { DocumentIcon, Document1Icon, EyeIcon, BillIcon } from '@assets/icons';
import { useAuthStore } from '@store/useAuthStore';
import { useSnackbarStore } from '@store/useSnackbarStore';
import { getAbsoluteUrl } from '@utils/urlHelper';
import {
  useEngineerProfileDocuments,
  useSupplierProfileDocuments,
  useSupplierProfile,
  useEngineerProfile,
} from '@hooks';

interface DocumentItem {
  id: string;
  title: string;
  subtitle: string;
  icon: React.ReactNode;
  required: boolean;
  fileName?: string;
  url?: string;
}

const DocumentsScreen = ({ navigation }: any) => {
  const { theme } = useTheme();
  const styles = useThemedStyles(createStyles);
  const { t } = useTranslation();
  const user = useAuthStore(state => state.user);
  const showSnackbar = useSnackbarStore(state => state.showSnackbar);
  const role = user?.role || 'service_engineer';

  // Fetch profiles from API directly to get the email
  const { data: supplierProfile } = useSupplierProfile(role === 'supplier');
  const { data: engineerProfile } = useEngineerProfile(role !== 'supplier');
  const profileDetails = role === 'supplier' ? supplierProfile?.supplier : engineerProfile?.serviceEngineer;

  // Fetch documents from the profile API directly based on role
  const { data: engineerDocs, refetch: refetchEng, isRefetching: isRefetchingEng } = useEngineerProfileDocuments(role !== 'supplier');
  const { data: supplierDocs, refetch: refetchSup, isRefetching: isRefetchingSup } = useSupplierProfileDocuments(role === 'supplier');
  const documentsData = role === 'supplier' ? supplierDocs : engineerDocs;
  const isRefetching = role === 'supplier' ? isRefetchingSup : isRefetchingEng;

  const handleRefresh = useCallback(() => {
    if (role === 'supplier') {
      refetchSup();
    } else {
      refetchEng();
    }
  }, [role, refetchSup, refetchEng]);

  const getDocFileName = (url?: string) => {
    if (!url) return undefined;
    const parts = url.split('/');
    return parts[parts.length - 1];
  };

  const getDocData = (id: string, fallbackUrl?: string) => {
    if (role === 'supplier') {
      const fetchedItem = documentsData?.documents?.items?.find((item: any) => {
        if (id === 'id_proof') return item.id === 'id_proof';
        if (id === 'shop_license') return item.id === 'shop_license';
        if (id === 'electricity_bill') return item.id === 'electricity_bill';
        return false;
      });

      if (fetchedItem) {
        return {
          fileName: fetchedItem.fileName,
          url: fetchedItem.url,
        };
      }

      return {
        fileName: getDocFileName(fallbackUrl),
        url: fallbackUrl,
      };
    }

    const fetchedItem = documentsData?.documents?.items?.find((item: any) => {
      if (id === 'aadhar') return item.id === 'aadhar';
      if (id === 'driving_license') return item.id === 'driving_license';
      if (id === 'experience') return item.id === 'experience_certificate';
      if (id === 'qualification') return item.id === 'qualification_certificate';
      return false;
    });

    if (fetchedItem) {
      return {
        fileName: fetchedItem.fileName,
        url: fetchedItem.url,
      };
    }

    return {
      fileName: getDocFileName(fallbackUrl),
      url: fallbackUrl,
    };
  };

  const mechanicDocuments: DocumentItem[] = [
    {
      id: 'aadhar',
      title: t('main.profile.documents_data.aadhar.title'),
      subtitle: t('main.profile.documents_data.aadhar.subtitle'),
      icon: <DocumentIcon size={20} color={theme.colors.gray600} />,
      required: true,
      fileName: getDocData('aadhar', user?.documents?.aadharCardUrl).fileName,
      url: getDocData('aadhar', user?.documents?.aadharCardUrl).url,
    },
    {
      id: 'driving_license',
      title: t('main.profile.documents_data.driving_license.title'),
      subtitle: t('main.profile.documents_data.driving_license.subtitle'),
      icon: <DocumentIcon size={20} color={theme.colors.gray600} />,
      required: true,
      fileName: getDocData('driving_license', user?.documents?.drivingLicenseUrl).fileName,
      url: getDocData('driving_license', user?.documents?.drivingLicenseUrl).url,
    },
    {
      id: 'experience',
      title: t('main.profile.documents_data.experience.title'),
      subtitle: t('main.profile.documents_data.experience.subtitle'),
      icon: <Document1Icon size={20} color={theme.colors.gray600} />,
      required: false,
      fileName: getDocData('experience', user?.documents?.experienceCertificateUrl).fileName,
      url: getDocData('experience', user?.documents?.experienceCertificateUrl).url,
    },
    {
      id: 'qualification',
      title: t('main.profile.documents_data.qualification.title'),
      subtitle: t('main.profile.documents_data.qualification.subtitle'),
      icon: <Document1Icon size={20} color={theme.colors.gray600} />,
      required: false,
      fileName: getDocData('qualification', user?.documents?.qualificationCertificateUrl).fileName,
      url: getDocData('qualification', user?.documents?.qualificationCertificateUrl).url,
    },
  ];

  const supplierDocuments: DocumentItem[] = [
    {
      id: 'id_proof',
      title: t('auth.onboarding.supplier.step1.idProof'),
      subtitle: t('auth.onboarding.supplier.step1.placeholders.idProof', 'Upload front side'),
      icon: <DocumentIcon size={20} color={theme.colors.gray600} />,
      required: true,
      fileName: getDocData('id_proof', user?.documents?.idProofUrl).fileName,
      url: getDocData('id_proof', user?.documents?.idProofUrl).url,
    },
    {
      id: 'shop_license',
      title: t('auth.onboarding.supplier.step1.shopLicense'),
      subtitle: t('auth.onboarding.supplier.step1.placeholders.shopLicense', 'Accepted formats: PDF, JPG, PNG (Max 5MB)'),
      icon: <DocumentIcon size={20} color={theme.colors.gray600} />,
      required: true,
      fileName: getDocData('shop_license', user?.documents?.shopLicenseUrl).fileName,
      url: getDocData('shop_license', user?.documents?.shopLicenseUrl).url,
    },
    {
      id: 'electricity_bill',
      title: t('auth.onboarding.supplier.step1.electricityBill'),
      subtitle: t('auth.onboarding.supplier.step1.placeholders.electricityBill', 'Upload front side'),
      icon: <BillIcon size={20} color={theme.colors.gray600} />,
      required: false,
      fileName: getDocData('electricity_bill', user?.documents?.electricityBillUrl).fileName,
      url: getDocData('electricity_bill', user?.documents?.electricityBillUrl).url,
    },
  ];

  const documentList = (role === 'supplier' ? supplierDocuments : mechanicDocuments).filter(doc => !!doc.url);

  const handleView = (docId: string) => {
    const docItem = documentList.find(d => d.id === docId);
    const url = docItem?.url;

    if (url) {
      const fullUrl = getAbsoluteUrl(url);
      Linking.openURL(fullUrl).catch(err => {
        console.error("Failed to open URL:", err);
      });
    } else {
      showSnackbar({
        type: 'warning',
        title: 'Not Uploaded',
        description: 'This document has not been uploaded yet.',
      });
    }
  };

  return (
    <ScreenWrapper>
      <View style={styles.container}>
        <SecondaryHeader
          title={t('main.profile.documents')}
          onBack={() => navigation.goBack()}
        />

        <ScrollView
          contentContainerStyle={styles.innerContent}
          showsVerticalScrollIndicator={false}
          refreshControl={
            <RefreshControl
              refreshing={isRefetching}
              onRefresh={handleRefresh}
              colors={[theme.colors.DeepGreen]}
              tintColor={theme.colors.DeepGreen}
            />
          }
        >
          <View style={styles.mainCard}>
            {documentList.map((doc: DocumentItem) => (
              <View
                key={doc.id}
                style={styles.docItem}
              >
                <View style={styles.docTopSection}>
                  <View style={styles.iconContainer}>
                    {doc.icon}
                  </View>
                  <View style={styles.docInfo}>
                    <Text style={styles.docTitle}>
                      {doc.title}
                      {doc.required && <Text style={styles.requiredStar}>*</Text>}
                    </Text>
                    <Text style={styles.docSubtitle}>{doc.subtitle}</Text>
                    {doc.fileName ? (
                      <Text style={styles.fileNameText}>
                        {doc.fileName}
                      </Text>
                    ) : null}
                  </View>
                </View>

                <View style={styles.docBottomSection}>
                  <TouchableOpacity
                    style={styles.viewButton}
                    onPress={() => handleView(doc.id)}
                    activeOpacity={0.7}
                  >
                    <EyeIcon size={14} color={theme.colors.textPrimary} />
                    <Text style={styles.viewText}>{t('common.view')}</Text>
                  </TouchableOpacity>
                </View>
              </View>
            ))}
          </View>
        </ScrollView>
      </View>
    </ScreenWrapper>
  );
};

export default DocumentsScreen;
