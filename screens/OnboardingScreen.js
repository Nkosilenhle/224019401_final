import React, { useState } from 'react';
import { View, Text, Image, TouchableOpacity, StyleSheet } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';

export default function OnboardingScreen({ navigation }) {
  const [page, setPage] = useState(1);

  const content = {
    1: { title: 'Find Your Perfect Stay', text: 'Discover amazing hotels around the world' },
    2: { title: 'Easy Booking', text: 'Book your hotel in just a few taps' },
    3: { title: 'Enjoy Your Stay', text: 'Have a wonderful travel experience' }
  };

  const handleNext = async () => {
    if (page < 3) {
      setPage(page + 1);
    } else {
      await AsyncStorage.setItem('hasLaunched', 'true');
      navigation.replace('SignIn');
    }
  };

  return (
    <View style={styles.container}>
      <Image 
        source={require('../assets/images/onboarding.jpg')} 
        style={styles.image} 
        resizeMode="cover"
      />
      <View style={styles.content}>
        <Text style={styles.title}>{content[page].title}</Text>
        <Text style={styles.text}>{content[page].text}</Text>
        
        <View style={styles.dots}>
          <View style={[styles.dot, page === 1 && styles.activeDot]} />
          <View style={[styles.dot, page === 2 && styles.activeDot]} />
          <View style={[styles.dot, page === 3 && styles.activeDot]} />
        </View>

        <TouchableOpacity style={styles.button} onPress={handleNext}>
          <Text style={styles.buttonText}>
            {page === 3 ? 'Get Started' : 'Next'}
          </Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#fff' },
  image: { width: '100%', height: '50%' },
  content: { flex: 1, padding: 30, justifyContent: 'center', alignItems: 'center' },
  title: { fontSize: 28, fontWeight: 'bold', marginBottom: 15, textAlign: 'center' },
  text: { fontSize: 16, color: '#666', textAlign: 'center', marginBottom: 30 },
  dots: { flexDirection: 'row', marginBottom: 30 },
  dot: { width: 10, height: 10, borderRadius: 5, backgroundColor: '#ddd', marginHorizontal: 5 },
  activeDot: { backgroundColor: '#007AFF', width: 30 },
  button: { backgroundColor: '#007AFF', paddingVertical: 15, paddingHorizontal: 50, borderRadius: 25 },
  buttonText: { color: '#fff', fontSize: 18, fontWeight: 'bold' }
});
