import { Alert, Linking } from 'react-native';

// A device without an app for the link shows the address instead.
export function openLink(url: string) {
  Linking.openURL(url).catch(() =>
    Alert.alert(url.replace(/^(tel|mailto):/, '')),
  );
}
