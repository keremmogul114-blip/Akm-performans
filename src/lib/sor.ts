// Evet / hayır sorusu (web: tarayıcı penceresi, telefon: sistem penceresi)
import { Alert, Platform } from 'react-native';

export const ask = (text: string): Promise<boolean> => (Platform.OS === 'web' ? Promise.resolve(window.confirm(text))
  : new Promise((r) => Alert.alert('AKM', text, [{ text: 'Vazgeç', style: 'cancel', onPress: () => r(false) }, { text: 'Evet', onPress: () => r(true) }], { cancelable: false })));
