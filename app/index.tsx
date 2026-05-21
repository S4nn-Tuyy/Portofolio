import { Redirect } from 'expo-router';

export default function Index() {
  // Sementara langsung redirect ke landing page untuk keperluan demo UI
  return <Redirect href="/landing" />;
}
