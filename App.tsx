import { useColorScheme } from 'react-native';
import { StatusBar } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { NavigationContainer } from '@react-navigation/native';
import { TamaguiProvider, Theme } from 'tamagui';

import { Stack } from './src/navigation';
import { PhotoboothScreen } from './src/screens/photobooth/PhotoboothScreen';
import { GalleryScreen } from './src/screens/gallery/GalleryScreen';
import { ImageDetailScreen } from './src/screens/gallery/ImageDetailScreen';
import tamaguiConfig from './tamagui.config';

function App() {
  const colorScheme = useColorScheme();
  const themeName = colorScheme === 'dark' ? 'dark' : 'light';

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
    <SafeAreaProvider>
      <TamaguiProvider config={tamaguiConfig} defaultTheme={themeName}>
        <Theme name={themeName}>
          <StatusBar barStyle={themeName === 'dark' ? 'light-content' : 'dark-content'} />
          <NavigationContainer>
            <Stack.Navigator screenOptions={{ headerShown: false }}>
              <Stack.Screen name="Photobooth" component={PhotoboothScreen} />
              <Stack.Screen name="Gallery" component={GalleryScreen} />
              <Stack.Screen name="ImageDetail" component={ImageDetailScreen} />
            </Stack.Navigator>
          </NavigationContainer>
        </Theme>
      </TamaguiProvider>
    </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}

export default App;
