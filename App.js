import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import React from 'react';

import Login from './screens/Login';
import WeatherDetails from './screens/WeatherDetails';

const Stack = createNativeStackNavigator();

export default function App() {
  return (
    <NavigationContainer>
      <Stack.Navigator>
        <Stack.Screen
          name="Login"
          component={Login}
          options={{ headerShown: false }}
        />
        <Stack.Screen
          name="WeatherDetails"
          component={WeatherDetails}
          options={{ title: 'Weather Details' }}
        />
      </Stack.Navigator>
    </NavigationContainer>
  );
}
