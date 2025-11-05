import React, { useState } from 'react';
import { View, Text, FlatList, Image, TouchableOpacity, TextInput, StyleSheet } from 'react-native';

const HOTELS = [
  { id: '1', name: 'Luxury Beach Resort', location: 'Cape Town', rating: 4.8, price: 1500, image: require('../assets/images/hotel1.jpg') },
  { id: '2', name: 'Ocean View Hotel', location: 'Durban', rating: 4.5, price: 1200, image: require('../assets/images/hotel2.jpg') },
  { id: '3', name: 'City Lodge Premium', location: 'Johannesburg', rating: 4.3, price: 900, image: require('../assets/images/hotel3.jpg') }
];

export default function ExploreScreen({ navigation }) {
  const [search, setSearch] = useState('');
  const [hotels, setHotels] = useState(HOTELS);

  const handleSearch = (text) => {
    setSearch(text);
    if (text.trim() === '') {
      setHotels(HOTELS);
    } else {
      const filtered = HOTELS.filter(h => 
        h.name.toLowerCase().includes(text.toLowerCase()) ||
        h.location.toLowerCase().includes(text.toLowerCase())
      );
      setHotels(filtered);
    }
  };

  const renderHotel = ({ item }) => (
    <TouchableOpacity 
      style={styles.card} 
      onPress={() => navigation.navigate('HotelDetails', { hotel: item })}
    >
      <Image source={item.image} style={styles.image} />
      <View style={styles.cardContent}>
        <Text style={styles.hotelName}>{item.name}</Text>
        <Text style={styles.location}>📍 {item.location}</Text>
        <View style={styles.row}>
          <Text style={styles.rating}>⭐ {item.rating}</Text>
          <Text style={styles.price}>R{item.price}/night</Text>
        </View>
      </View>
    </TouchableOpacity>
  );

  return (
    <View style={styles.container}>
      <TextInput
        style={styles.searchInput}
        placeholder="Search hotels or locations..."
        value={search}
        onChangeText={handleSearch}
      />

      <FlatList
        data={hotels}
        keyExtractor={item => item.id}
        renderItem={renderHotel}
        contentContainerStyle={styles.list}
      />

      <View style={styles.bottomNav}>
        <TouchableOpacity style={styles.navButton}>
          <Text style={styles.navButtonActive}>🏠 Explore</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.navButton} onPress={() => navigation.navigate('Deals')}>
          <Text style={styles.navButtonText}>🎁 Deals</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.navButton} onPress={() => navigation.navigate('Profile')}>
          <Text style={styles.navButtonText}>👤 Profile</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f5f5f5' },
  searchInput: { margin: 15, padding: 15, backgroundColor: '#fff', borderRadius: 10, fontSize: 16, borderWidth: 1, borderColor: '#ddd' },
  list: { padding: 15 },
  card: { backgroundColor: '#fff', borderRadius: 12, marginBottom: 15, overflow: 'hidden', elevation: 3, shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.1, shadowRadius: 4 },
  image: { width: '100%', height: 200 },
  cardContent: { padding: 15 },
  hotelName: { fontSize: 20, fontWeight: 'bold', marginBottom: 5 },
  location: { fontSize: 14, color: '#666', marginBottom: 10 },
  row: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  rating: { fontSize: 16, color: '#FF9500' },
  price: { fontSize: 18, fontWeight: 'bold', color: '#007AFF' },
  bottomNav: { flexDirection: 'row', backgroundColor: '#fff', paddingVertical: 10, borderTopWidth: 1, borderTopColor: '#ddd' },
  navButton: { flex: 1, alignItems: 'center', paddingVertical: 10 },
  navButtonText: { fontSize: 14, color: '#666' },
  navButtonActive: { fontSize: 14, color: '#007AFF', fontWeight: 'bold' }
});
