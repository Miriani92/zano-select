import { Ionicons } from '@expo/vector-icons';
import { Image as Thumbnail } from 'expo-image';
import { useEffect, useRef, useState } from 'react';
import {
  Animated,
  Image,
  Modal,
  Pressable,
  ScrollView,
  type ScrollViewInstance,
  useWindowDimensions,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useTranslation } from '@/shared/i18n';
import { borderWidth, radius, spacing, useColors } from '@/shared/theme';
import { IconButton } from '@/shared/ui';

const ZOOM = 2;
const THUMBNAIL_SIZE = 56;

export interface GalleryViewerProps {
  imageUrls: string[];
  initialIndex: number;
  onClose: () => void;
}

// Full-screen photos: swipe between them, tap one to zoom.
export function GalleryViewer({
  imageUrls,
  initialIndex,
  onClose,
}: GalleryViewerProps) {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { t } = useTranslation();
  const { width, height } = useWindowDimensions();
  const pager = useRef<ScrollViewInstance>(null);
  const [index, setIndex] = useState(initialIndex);
  const [zoomed, setZoomed] = useState(false);
  const [opacity] = useState(() => new Animated.Value(0));
  const [scale] = useState(() => new Animated.Value(1));

  useEffect(() => {
    Animated.timing(opacity, {
      toValue: 1,
      duration: 250,
      useNativeDriver: false,
    }).start();
  }, [opacity]);

  useEffect(() => {
    Animated.spring(scale, {
      toValue: zoomed ? ZOOM : 1,
      useNativeDriver: false,
    }).start();
  }, [zoomed, scale]);

  return (
    <Modal transparent statusBarTranslucent onRequestClose={onClose}>
      <Animated.View
        style={{ flex: 1, backgroundColor: colors.background, opacity }}
      >
        <ScrollView
          ref={pager}
          horizontal
          pagingEnabled
          scrollEnabled={!zoomed}
          contentOffset={{ x: initialIndex * width, y: 0 }}
          showsHorizontalScrollIndicator={false}
          scrollEventThrottle={16}
          onScroll={(event) =>
            setIndex(Math.round(event.nativeEvent.contentOffset.x / width))
          }
        >
          {imageUrls.map((url, position) => (
            <Pressable
              key={`${url}-${index}`}
              onPress={() => setZoomed((value) => !value)}
              style={{ width, height, overflow: 'hidden' }}
            >
              <Animated.View
                style={{
                  flex: 1,
                  transform: [{ scale: position === index ? scale : 1 }],
                }}
              >
                <Image
                  source={{ uri: url }}
                  resizeMode="contain"
                  style={{ width, height }}
                />
              </Animated.View>
            </Pressable>
          ))}
        </ScrollView>

        <IconButton
          accessibilityLabel={t('common.back')}
          variant="filled"
          onPress={onClose}
          style={{
            position: 'absolute',
            top: insets.top + spacing.sm,
            left: spacing.md,
          }}
        >
          <Ionicons name="close" size={22} color={colors.text} />
        </IconButton>

        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          style={{
            position: 'absolute',
            left: 0,
            right: 0,
            bottom: insets.bottom + spacing.md,
          }}
          contentContainerStyle={{
            gap: spacing.sm,
            paddingHorizontal: spacing.lg,
          }}
        >
          {imageUrls.map((url, position) => (
            <Pressable
              key={url}
              accessibilityRole="button"
              accessibilityLabel={t('product.photo', {
                index: position + 1,
                count: imageUrls.length,
              })}
              onPress={() => {
                setZoomed(false);
                setIndex(position);
                pager.current?.scrollTo({ x: position * width });
              }}
            >
              <Thumbnail
                source={{ uri: url }}
                contentFit="cover"
                allowDownscaling={false}
                style={{
                  width: THUMBNAIL_SIZE,
                  height: THUMBNAIL_SIZE,
                  borderRadius: radius.md,
                  borderWidth: borderWidth.thin,
                  borderColor:
                    position === index ? colors.primary : colors.border,
                }}
              />
            </Pressable>
          ))}
        </ScrollView>
      </Animated.View>
    </Modal>
  );
}
