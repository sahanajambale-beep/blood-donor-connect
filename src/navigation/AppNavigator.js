import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { colors } from '../theme';
import { useLang } from '../i18n';
import { fontFamilyFor } from '../fonts';

import HomeScreen from '../screens/HomeScreen';
import RegisterDonorScreen from '../screens/RegisterDonorScreen';
import FindDonorsScreen from '../screens/FindDonorsScreen';
import DonorDetailScreen from '../screens/DonorDetailScreen';
import PostRequestScreen from '../screens/PostRequestScreen';
import RequestsScreen from '../screens/RequestsScreen';

const Stack = createNativeStackNavigator();

export default function AppNavigator() {
  const { t, lang } = useLang();
  return (
    <NavigationContainer>
      <Stack.Navigator
        initialRouteName="Home"
        screenOptions={{
          headerStyle: { backgroundColor: colors.primary },
          headerTintColor: '#fff',
          headerTitleStyle: { fontFamily: fontFamilyFor(lang, '700') },
        }}
      >
        <Stack.Screen name="Home" component={HomeScreen} options={{ title: t('appName') }} />
        <Stack.Screen name="RegisterDonor" component={RegisterDonorScreen} options={{ title: t('titleRegister') }} />
        <Stack.Screen name="FindDonors" component={FindDonorsScreen} options={{ title: t('titleFind') }} />
        <Stack.Screen name="DonorDetail" component={DonorDetailScreen} options={{ title: t('titleDonor') }} />
        <Stack.Screen name="PostRequest" component={PostRequestScreen} options={{ title: t('titlePost') }} />
        <Stack.Screen name="Requests" component={RequestsScreen} options={{ title: t('titleRequests') }} />
      </Stack.Navigator>
    </NavigationContainer>
  );
}
