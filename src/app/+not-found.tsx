import { Redirect } from 'expo-router';

// Bilinmeyen bir adrese gelinirse giriş ekranına dön
export default function NotFound() {
  return <Redirect href="/" />;
}
