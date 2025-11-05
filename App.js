import React, { useState, useEffect } from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createStackNavigator } from '@react-navigation/stack';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { onAuthStateChanged } from 'firebase/auth';
import { auth } from './services/firebase';

// Import screens
import OnboardingScreen from './screens/OnboardingScreen';
import SignInScreen from './screens/SignInScreen';
import SignUpScreen from './screens/SignUpScreen';
import ExploreScreen from './screens/ExploreScreen';
import HotelDetailsScreen from './screens/HotelDetailsScreen';
import BookingScreen from './screens/BookingScreen';
import ProfileScreen from './screens/ProfileScreen';
import DealsScreen from './screens/DealsScreen';

const Stack = createStackNavigator();

export default function App() {
  const [isFirstLaunch, setIsFirstLaunch] = useState(null);
  const [user, setUser] = useState(null);

  useEffect(() => {
    // Check if first launch
    AsyncStorage.getItem('hasLaunched').then(value => {
      setIsFirstLaunch(value === null);
    });
    
    // Listen to auth state
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
    });
    
    return unsubscribe;
  }, []);

  if (isFirstLaunch === null) return null; // Loading

  return (
    <NavigationContainer>
      <Stack.Navigator screenOptions={{ headerShown: true }}>
        {/* Onboarding (first launch only) */}
        {isFirstLaunch && (
          <Stack.Screen name="Onboarding" component={OnboardingScreen} options={{ headerShown: false }} />
        )}
        
        {/* Auth screens (not logged in) */}
        {!user ? (
          <>
            <Stack.Screen name="SignIn" component={SignInScreen} options={{ title: 'Sign In' }} />
            <Stack.Screen name="SignUp" component={SignUpScreen} options={{ title: 'Sign Up' }} />
          </>
        ) : (
          <>
            <Stack.Screen name="Explore" component={ExploreScreen} options={{ title: 'Explore Hotels' }} />
            <Stack.Screen name="HotelDetails" component={HotelDetailsScreen} options={{ title: 'Hotel Details' }} />
            <Stack.Screen name="Booking" component={BookingScreen} options={{ title: 'Book Hotel' }} />
            <Stack.Screen name="Profile" component={ProfileScreen} options={{ title: 'My Profile' }} />
            <Stack.Screen name="Deals" component={DealsScreen} options={{ title: 'Special Deals' }} />
          </>
        )}
      </Stack.Navigator>
    </NavigationContainer>
  );
}
