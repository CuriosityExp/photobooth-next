import { createNativeStackNavigator } from '@react-navigation/native-stack';

export type RootStackParamList = {
  Photobooth: undefined;
  Gallery: undefined;
  ImageDetail: { uri: string };
};

export const Stack = createNativeStackNavigator<RootStackParamList>();
