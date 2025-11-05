import React, { useState, useEffect } from 'react';
import { View, Text, Image, TextInput, TouchableOpacity, Alert, ScrollView, StyleSheet, ActivityIndicator } from 'react-native';
import { getReviews, saveReview, auth } from '../services/firebase';
import { fetchWeather } from '../services/api';

export default function HotelDetailsScreen({ route, navigation }) {
  const { hotel } = route.params;
  const [reviews, setReviews] = useState([]);
  const [newReview, setNewReview] = useState('');
  const [rating, setRating] = useState(5);
  const [weather, setWeather] = useState(null);
  const [loadingWeather, setLoadingWeather] = useState(true);
  const [loadingReviews, setLoadingReviews] = useState(true);

  useEffect(() => {
    loadReviews();
    loadWeather();
  }, []);

  const loadReviews = async () => {
    try {
      const data = await getReviews(hotel.id);
      setReviews(data);
    } catch (error) {
      console.error('Error loading reviews:', error);
    } finally {
      setLoadingReviews(false);
    }
  };

  const loadWeather = async () => {
    try {
      const data = await fetchWeather(hotel.location);
      setWeather(data);
    } catch (error) {
      console.error('Error loading weather:', error);
    } finally {
      setLoadingWeather(false);
    }
  };

  const handleAddReview = async () => {
    if (!newReview.trim()) {
      return Alert.alert('Error', 'Please write a review');
    }
    if (rating < 1 || rating > 5) {
      return Alert.alert('Error', 'Rating must be between 1 and 5');
    }

    try {
      await saveReview(hotel.id, {
        text: newReview,
        rating: Number(rating),
        userId: auth.currentUser.uid,
        userName: auth.currentUser.email.split('@')[0]
      });
      Alert.alert('Success', 'Review added successfully!');
      setNewReview('');
      setRating(5);
      loadReviews();
    } catch (error) {
      Alert.alert('Error', error.message);
    }
  };

  return (
    <ScrollView style={styles.container}>
      <Image source={hotel.image} style={styles.image} />
      
      <View style={styles.content}>
        <Text style={styles.hotelName}>{hotel.name}</Text>
        <Text style={styles.location}>📍 {hotel.location}</Text>
        <View style={styles.ratingRow}>
          <Text style={styles.rating}>⭐ {hotel.rating}</Text>
          <Text style={styles.price}>R{hotel.price}/night</Text>
        </View>
        
        <Text style={styles.description}>{hotel.description}</Text>

        {/* Weather Section */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>🌤️ Current Weather</Text>
          {loadingWeather ? (
            <ActivityIndicator />
          ) : weather ? (
            <View style={styles.weatherCard}>
              <Text style={styles.weatherText}>
                Temperature: {Math.round(weather.main.temp)}°C
              </Text>
              <Text style={styles.weatherText}>
                Feels like: {Math.round(weather.main.feels_like)}°C
              </Text>
              <Text style={styles.weatherText}>
                Condition: {weather.weather[0].description}
              </Text>
              <Text style={styles.weatherText}>
                Humidity: {weather.main.humidity}%
              </Text>
            </View>
          ) : (
            <Text>Weather data unavailable</Text>
          )}
        </View>

        {/* Book Button */}
        <TouchableOpacity 
          style={styles.bookButton}
          onPress={() => navigation.navigate('Booking', { hotel })}
        >
          <Text style={styles.bookButtonText}>Book Now</Text>
        </TouchableOpacity>

        {/* Reviews Section */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>⭐ Reviews ({reviews.length})</Text>
          
          {loadingReviews ? (
            <ActivityIndicator />
          ) : reviews.length > 0 ? (
            reviews.map(review => (
              <View key={review.id} style={styles.reviewCard}>
                <View style={styles.reviewHeader}>
                  <Text style={styles.reviewUser}>{review.userName || 'Anonymous'}</Text>
                  <Text style={styles.reviewRating}>⭐ {review.rating}/5</Text>
                </View>
                <Text style={styles.reviewText}>{review.text}</Text>
              </View>
            ))
          ) : (
            <Text style={styles.noReviews}>No reviews yet. Be the first!</Text>
          )}
        </View>

        {/* Add Review Section */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>✍️ Add Your Review</Text>
          
          <View style={styles.ratingInput}>
            <Text style={styles.label}>Rating (1-5):</Text>
            <TextInput
              style={styles.ratingInputField}
              value={String(rating)}
              onChangeText={text => setRating(text)}
              keyboardType="numeric"
              maxLength={1}
            />
          </View>

          <TextInput
            style={styles.reviewInput}
            placeholder="Write your review here..."
            value={newReview}
            onChangeText={setNewReview}
            multiline
            numberOfLines={4}
          />

          <TouchableOpacity style={styles.submitButton} onPress={handleAddReview}>
            <Text style={styles.submitButtonText}>Submit Review</Text>
          </TouchableOpacity>
        </View>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff'
  },
  image: {
    width: '100%',
    height: 300
  },
  content: {
    padding: 20
  },
  hotelName: {
    fontSize: 28,
    fontWeight: 'bold',
    marginBottom: 5
  },
  location: {
    fontSize: 16,
    color: '#666',
    marginBottom: 10
  },
  ratingRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 15
  },
  rating: {
    fontSize: 18
  },
  price: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#007AFF'
  },
  description: {
    fontSize: 16,
    color: '#333',
    lineHeight: 24,
    marginBottom: 20
  },
  section: {
    marginTop: 20,
    marginBottom: 20
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    marginBottom: 15
  },
  weatherCard: {
    backgroundColor: '#f0f8ff',
    padding: 15,
    borderRadius: 10
  },
  weatherText: {
    fontSize: 16,
    marginBottom: 5
  },
  bookButton: {
    backgroundColor: '#007AFF',
    padding: 18,
    borderRadius: 10,
    alignItems: 'center',
    marginTop: 10
  },
  bookButtonText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: 'bold'
  },
  reviewCard: {
    backgroundColor: '#f9f9f9',
    padding: 15,
    borderRadius: 10,
    marginBottom: 10
  },
  reviewHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 8
  },
  reviewUser: {
    fontWeight: 'bold',
    fontSize: 16
  },
  reviewRating: {
    fontSize: 16
  },
  reviewText: {
    fontSize: 14,
    color: '#333'
  },
  noReviews: {
    fontSize: 14,
    color: '#999',
    fontStyle: 'italic'
  },
  ratingInput: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 15
  },
  label: {
    fontSize: 16,
    marginRight: 10
  },
  ratingInputField: {
    borderWidth: 1,
    borderColor: '#ddd',
    padding: 10,
    borderRadius: 5,
    width: 50,
    textAlign: 'center',
    fontSize: 16
  },
  reviewInput: {
    borderWidth: 1,
    borderColor: '#ddd',
    padding: 15,
    borderRadius: 10,
    fontSize: 16,
    height: 100,
    textAlignVertical: 'top',
    marginBottom: 15
  },
  submitButton: {
    backgroundColor: '#28a745',
    padding: 15,
    borderRadius: 10,
    alignItems: 'center'
  },
  submitButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold'
  }
});
