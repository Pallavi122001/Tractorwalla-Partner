import React, { useState, useMemo } from 'react';
import { View, Text, FlatList, StyleSheet, ActivityIndicator } from 'react-native';
import YoutubePlayer from 'react-native-youtube-iframe';
import { useTranslation } from 'react-i18next';
import { useTheme } from '@theme';
import Shimmer from '../Shimmer';

export interface HowItWorksVideoItem {
  id: string;
  url: string;
}

export const PARTNER_HOW_IT_WORKS_VIDEOS: HowItWorksVideoItem[] = [
  {
    id: '1',
    url: 'https://www.youtube.com/watch?v=RslKHhVc6g0',
  },
  {
    id: '2',
    url: 'https://www.youtube.com/watch?v=6noK9yqCCJg',
  },
  {
    id: '3',
    url: 'https://www.youtube.com/watch?v=1aryTZL8SbQ',
  },
];

const getYouTubeVideoId = (url: string): string | null => {
  if (!url) return null;
  const match = url.match(
    /(?:youtu\.be\/|youtube\.com\/(?:embed\/|v\/|watch\?v=|watch\?.+&v=|shorts\/))([\w-]{11})/
  );
  return match ? match[1] : null;
};

const VideoCardItem: React.FC<{
  item: HowItWorksVideoItem;
  isPlaying: boolean;
  onEnded: () => void;
}> = ({ item, isPlaying, onEnded }) => {
  const { theme } = useTheme();
  const [isReady, setIsReady] = useState(false);
  const videoId = getYouTubeVideoId(item.url) || 'RslKHhVc6g0';

  return (
    <View style={[styles.youtubeVideoCard, { backgroundColor: theme.colors.gray100 || '#E2E8F0' }]}>
      {!isReady && (
        <View style={styles.loaderOverlay}>
          <Shimmer width={240} height={135} borderRadius={12} style={StyleSheet.absoluteFill} />
          <ActivityIndicator size="small" color={theme.colors.DeepGreen || '#0F543F'} />
        </View>
      )}

      <YoutubePlayer
        height={135}
        width={240}
        play={isPlaying}
        videoId={videoId}
        onReady={() => setIsReady(true)}
        onChangeState={(state: string) => {
          if (state === 'ended') onEnded();
        }}
      />
    </View>
  );
};

const HowItWorksSection: React.FC = () => {
  const { theme } = useTheme();
  const { t } = useTranslation();
  const [playingVideoId, setPlayingVideoId] = useState<string | null>(null);

  const videos = useMemo(() => PARTNER_HOW_IT_WORKS_VIDEOS, []);

  return (
    <View style={styles.section}>
      <Text
        numberOfLines={1}
        ellipsizeMode="tail"
        style={[
          styles.sectionTitle,
          { color: theme.colors.textPrimary, fontFamily: theme.fontfamily.poppinsSemiBold },
        ]}
      >
        {t('main.home.howItWorks', 'How It Works')}
      </Text>

      <FlatList
        data={videos}
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.listContentContainer}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <VideoCardItem
            item={item}
            isPlaying={playingVideoId === item.id}
            onEnded={() => setPlayingVideoId(null)}
          />
        )}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  section: {
    marginTop: 10,
    paddingHorizontal: 16,
  },
  sectionTitle: {
    fontSize: 16,
    marginBottom: 10,
  },
  listContentContainer: {
    gap: 12,
    marginBottom: 16,
  },
  youtubeVideoCard: {
    width: 240,
    height: 135,
    borderRadius: 12,
    overflow: 'hidden',
    position: 'relative',
    justifyContent: 'center',
    alignItems: 'center',
  },
  loaderOverlay: {
    ...StyleSheet.absoluteFill,
    zIndex: 5,
    justifyContent: 'center',
    alignItems: 'center',
  },
});

export default HowItWorksSection;
