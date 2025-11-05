import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, Alert, StyleSheet, Platform } from 'react-native';
import DateTimePicker from '@react-native-community/datetimepicker';
import { saveBooking, auth } from '../services/firebase';

export default function BookingScreen({ route, navigation }) {
  const { hotel } = route.params;
  const [checkIn, setCheckIn] = useState(new Date());
  const [checkOut, setCheckOut] = useState(new Date(Date.now() + 86400000)); // +1 day
  const [rooms, setRooms] = useState('1');
  const [showCheckIn, setShowCheckIn] = useState(false);
  const [showCheckOut, setShowCheckOut] = useState(false);

  const calculateNights = () => {
    const nights = Math.ceil((checkOut - checkIn) / (1000 * 60 * 60 * 24));
    return nights > 0 ? nights : 0;
  };

  const calculateTotal = () => {
    const nights = calculateNights();
    return nights * hotel.price * Number(rooms);
  };

  const handleBooking = async () => {
    // Validation
    if (checkOut <= checkIn) {
      return Alert.alert('Error', 'Check-out date must be after check-in date');
    }
    if (Number(rooms) < 1) {
      return Alert.alert('Error', 'Please select at least 1 room');
    }
    if (Number(rooms) > 10) {
      return Alert.alert('Error', 'Maximum 10 rooms per booking');
    }

    const bookingData = {
      hotelId: hotel.id,
      hotelName: hotel.name,
      hotelLocation: hotel.location,
      checkIn: checkIn.toISOString(),
      checkOut: checkOut.toISOString(),
      rooms: Number(rooms),
      nights: calculateNights(),
      pricePerNight: hotel.price,
      total: calculateTotal(),
      status: 'confirmed'
    };

    try {
      await saveBooking(auth.currentUser.uid, bookingData);
      Alert.alert(
        'Booking Confirmed! 🎉',
        `Your booking at ${hotel.name} has been confirmed.\n\nTotal: R${calculateTotal()}`,
        [
          { 
            text: 'View Bookings', 
            onPress: () => navigation.navigate('Profile') 
          },
          { 
            text: 'Explore More', 
            onPress: () => navigation.navigate('Explore') 
          }
        ]
      );
    } catch (error) {
      Alert.alert('Error', error.message);
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Book {hotel.name}</Text>
      <Text style={styles.subtitle}>{hotel.location}</Text>

      {/* Check-In Date */}
      <View style={styles.dateSection}>
        <Text style={styles.label}>Check-In Date</Text>
        <TouchableOpacity 
          style={styles.dateButton}
          onPress={() => setShowCheckIn(true)}
        >
          <Text style={styles.dateText}>{checkIn.toDateString()}</Text>
        </TouchableOpacity>
        {showCheckIn && (
          <DateTimePicker
            value={checkIn}
            mode="date"
            minimumDate={new Date()}
            onChange={(event, selectedDate) => {
              setShowCheckIn(Platform.OS === 'ios');
              if (selectedDate) setCheckIn(selectedDate);
            }}
          />
        )}
      </View>

      {/* Check-Out Date */}
      <View style={styles.dateSection}>
        <Text style={styles.label}>Check-Out Date</Text>
        <TouchableOpacity 
          style={styles.dateButton}
          onPress={() => setShowCheckOut(true)}
        >
          <Text style={styles.dateText}>{checkOut.toDateString()}</Text>
        </TouchableOpacity>
        {showCheckOut && (
          <DateTimePicker
            value={checkOut}
            mode="date"
            minimumDate={new Date(checkIn.getTime() + 86400000)}
            onChange={(event, selectedDate) => {
              setShowCheckOut(Platform.OS === 'ios');
              if (selectedDate) setCheckOut(selectedDate);
            }}
          />
        )}
      </View>

      {/* Number of Rooms */}
      <View style={styles.inputSection}>
        <Text style={styles.label}>Number of Rooms</Text>
        <TextInput
          style={styles.input}
          value={rooms}
          onChangeText={setRooms}
          keyboardType="numeric"
          maxLength={2}
        />
      </View>

      {/* Booking Summary */}
      <View style={styles.summary}>
        <Text style={styles.summaryTitle}>Booking Summary</Text>
        <View style={styles.summaryRow}>
          <Text style={styles.summaryLabel}>Nights:</Text>
          <Text style={styles.summaryValue}>{calculateNights()}</Text>
        </View>
        <View style={styles.summaryRow}>
          <Text style={styles.summaryLabel}>Rooms:</Text>
          <Text style={styles.summaryValue}>{rooms}</Text>
        </View>
        <View style={styles.summaryRow}>
          <Text style={styles.summaryLabel}>Price per night:</Text>
          <Text style={styles.summaryValue}>R{hotel.price}</Text>
        </View>
        <View style={[styles.summaryRow, styles.totalRow]}>
          <Text style={styles.totalLabel}>Total:</Text>
          <Text style={styles.totalValue}>R{calculateTotal()}</Text>
        </View>
      </View>

      {/* Confirm Button */}
      <TouchableOpacity style={styles.confirmButton} onPress={handleBooking}>
        <Text style={styles.confirmButtonText}>Confirm Booking</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 20,
    backgroundColor: '#fff'
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 5
  },
  subtitle: {
    fontSize: 16,
    color: '#666',
    marginBottom: 30
  },
  dateSection: {
    marginBottom: 20
  },
  label: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 8
  },
  dateButton: {
    backgroundColor: '#f0f0f0',
    padding: 15,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#ddd'
  },
  dateText: {
    fontSize: 16
  },
  inputSection: {
    marginBottom: 20
  },
  input: {
    backgroundColor: '#f0f0f0',
    padding: 15,
    borderRadius: 10,
    fontSize: 16,
    borderWidth: 1,
    borderColor: '#ddd'
  },
  summary: {
    backgroundColor: '#f9f9f9',
    padding: 20,
    borderRadius: 10,
    marginTop: 10,
    marginBottom: 20
  },
  summaryTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 15
  },
  summaryRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 10
  },
  summaryLabel: {
    fontSize: 16,
    color: '#666'
  },
  summaryValue: {
    fontSize: 16,
    fontWeight: '600'
  },
  totalRow: {
    borderTopWidth: 1,
    borderTopColor: '#ddd',
    paddingTop: 10,
    marginTop: 10
  },
  totalLabel: {
    fontSize: 18,
    fontWeight: 'bold'
  },
  totalValue: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#007AFF'
  },
  confirmButton: {
    backgroundColor: '#007AFF',
    padding: 18,
    borderRadius: 10,
    alignItems: 'center'
  },
  confirmButtonText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: 'bold'
  }
});
