import React, { useState, useEffect } from 'react';
import { View, Text, TextInput, TouchableOpacity, Alert, FlatList, StyleSheet, ActivityIndicator } from 'react-native';
import { auth, logout, getBookings, getUserProfile, saveUserProfile } from '../services/firebase';
import { updateProfile } from 'firebase/auth';

export default function ProfileScreen({ navigation }) {
  const [name, setName] = useState('');
  const [bookings, setBookings] = useState([]);
  const [editing, setEditing] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadUserData();
    loadBookings();
  }, []);

  const loadUserData = async () => {
    try {
      const profile = await getUserProfile(auth.currentUser.uid);
      if (profile && profile.name) {
        setName(profile.name);
      }
    } catch (error) {
      console.error('Error loading profile:', error);
    }
  };

  const loadBookings = async () => {
    try {
      const data = await getBookings(auth.currentUser.uid);
      setBookings(data);
    } catch (error) {
      console.error('Error loading bookings:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleUpdateProfile = async () => {
    if (!name.trim()) {
      return Alert.alert('Error', 'Please enter your name');
    }

    try {
      await updateProfile(auth.currentUser, { displayName: name });
      await saveUserProfile(auth.currentUser.uid, {
        name,
        email: auth.currentUser.email
      });
      Alert.alert('Success', 'Profile updated successfully!');
      setEditing(false);
    } catch (error) {
      Alert.alert('Error', error.message);
    }
  };

  const handleLogout = () => {
    Alert.alert(
      'Logout',
      'Are you sure you want to logout?',
      [
        { text: 'Cancel', style: 'cancel' },
        { 
          text: 'Logout', 
          style: 'destructive',
          onPress: async () => {
            await logout();
          }
        }
      ]
    );
  };

  const renderBookingItem = ({ item }) => (
    <View style={styles.bookingCard}>
      <Text style={styles.bookingHotel}>{item.hotelName}</Text>
      <Text style={styles.bookingLocation}>📍 {item.hotelLocation}</Text>
      <Text style={styles.bookingDates}>
        📅 {new Date(item.checkIn).toLocaleDateString()} - {new Date(item.checkOut).toLocaleDateString()}
      </Text>
      <View style={styles.bookingFooter}>
        <Text style={styles.bookingRooms}>🛏️ {item.rooms} room(s) • {item.nights} night(s)</Text>
        <Text style={styles.bookingTotal}>R{item.total}</Text>
      </View>
      <Text style={styles.bookingStatus}>Status: {item.status}</Text>
    </View>
  );

  return (
    <View style={styles.container}>
      {/* Profile Section */}
      <View style={styles.profileSection}>
        <Text style={styles.title}>My Profile</Text>
        
        <View style={styles.infoRow}>
          <Text style={styles.label}>Email:</Text>
          <Text style={styles.value}>{auth.currentUser?.email}</Text>
        </View>

        {editing ? (
          <View style={styles.editSection}>
            <TextInput
              style={styles.input}
              placeholder="Your Name"
              value={name}
              onChangeText={setName}
            />
            <View style={styles.editButtons}>
              <TouchableOpacity 
                style={[styles.button, styles.saveButton]} 
                onPress={handleUpdateProfile}
              >
                <Text style={styles.buttonText}>Save</Text>
              </TouchableOpacity>
              <TouchableOpacity 
                style={[styles.button, styles.cancelButton]} 
                onPress={() => setEditing(false)}
              >
                <Text style={styles.buttonText}>Cancel</Text>
              </TouchableOpacity>
            </View>
          </View>
        ) : (
          <View>
            <View style={styles.infoRow}>
              <Text style={styles.label}>Name:</Text>
              <Text style={styles.value}>{name || 'Not set'}</Text>
            </View>
            <TouchableOpacity 
              style={[styles.button, styles.editButton]} 
              onPress={() => setEditing(true)}
            >
              <Text style={styles.buttonText}>Edit Profile</Text>
            </TouchableOpacity>
          </View>
        )}
      </View>

      {/* Bookings Section */}
      <View style={styles.bookingsSection}>
        <Text style={styles.sectionTitle}>My Bookings ({bookings.length})</Text>
        
        {loading ? (
          <ActivityIndicator size="large" color="#007AFF" />
        ) : bookings.length > 0 ? (
          <FlatList
            data={bookings}
            keyExtractor={item => item.id}
            renderItem={renderBookingItem}
            showsVerticalScrollIndicator={false}
          />
        ) : (
          <View style={styles.emptyState}>
            <Text style={styles.emptyText}>No bookings yet</Text>
            <TouchableOpacity 
              style={styles.exploreButton}
              onPress={() => navigation.navigate('Explore')}
            >
              <Text style={styles.exploreButtonText}>Explore Hotels</Text>
            </TouchableOpacity>
          </View>
        )}
      </View>

      {/* Logout Button */}
      <TouchableOpacity style={styles.logoutButton} onPress={handleLogout}>
        <Text style={styles.logoutButtonText}>Logout</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5'
  },
  profileSection: {
    backgroundColor: '#fff',
    padding: 20,
    marginBottom: 10
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    marginBottom: 20
  },
  infoRow: {
    flexDirection: 'row',
    marginBottom: 15
  },
  label: {
    fontSize: 16,
    fontWeight: '600',
    width: 80
  },
  value: {
    fontSize: 16,
    color: '#666',
    flex: 1
  },
  editSection: {
    marginTop: 10
  },
  input: {
    borderWidth: 1,
    borderColor: '#ddd',
    padding: 12,
    borderRadius: 8,
    fontSize: 16,
    marginBottom: 10
  },
  editButtons: {
    flexDirection: 'row',
    gap: 10
  },
  button: {
    flex: 1,
    padding: 12,
    borderRadius: 8,
    alignItems: 'center'
  },
  saveButton: {
    backgroundColor: '#28a745'
  },
  cancelButton: {
    backgroundColor: '#6c757d'
  },
  editButton: {
    backgroundColor: '#007AFF',
    marginTop: 10
  },
  buttonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold'
  },
  bookingsSection: {
    flex: 1,
    padding: 15
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    marginBottom: 15
  },
  bookingCard: {
    backgroundColor: '#fff',
    padding: 15,
    borderRadius: 10,
    marginBottom: 10,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2
  },
  bookingHotel: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 5
  },
  bookingLocation: {
    fontSize: 14,
    color: '#666',
    marginBottom: 5
  },
  bookingDates: {
    fontSize: 14,
    marginBottom: 8
  },
  bookingFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 5
  },
  bookingRooms: {
    fontSize: 14,
    color: '#666'
  },
  bookingTotal: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#007AFF'
  },
  bookingStatus: {
    fontSize: 12,
    color: '#28a745',
    fontStyle: 'italic'
  },
  emptyState: {
    alignItems: 'center',
    marginTop: 50
  },
  emptyText: {
    fontSize: 16,
    color: '#999',
    marginBottom: 20
  },
  exploreButton: {
    backgroundColor: '#007AFF',
    paddingVertical: 12,
    paddingHorizontal: 30,
    borderRadius: 8
  },
  exploreButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold'
  },
  logoutButton: {
    backgroundColor: '#dc3545',
    margin: 15,
    padding: 15,
    borderRadius: 10,
    alignItems: 'center'
  },
  logoutButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold'
  }
});
