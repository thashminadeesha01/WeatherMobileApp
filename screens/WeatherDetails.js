import { Picker } from '@react-native-picker/picker';
import React, { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Image,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { launchImageLibrary } from 'react-native-image-picker';
import { getAccessToken } from '../services/authStorage';

const API_KEY = 'dce46780aec80cbd48bf884cef4af125';
const BASE_URL = 'https://jobsformycv.enricharcane.info';

const cities = ['New York', 'London', 'Tokyo', 'Delhi', 'Sydney'];

export default function WeatherDetails({ route }) {
  const { user } = route.params;

  const [city, setCity] = useState('New York');
  const [weather, setWeather] = useState(null);
  const [loading, setLoading] = useState(false);

  const [profile, setProfile] = useState(null);
  const [profileLoading, setProfileLoading] = useState(false);

  const [form, setForm] = useState({
    first_name: '',
    last_name: '',
    email: '',
    phone: '',
    whatsapp_number: '',
    gender: '',
    dob: '',
    country_id: '',
  });

  const [imageFile, setImageFile] = useState(null);
  const [updating, setUpdating] = useState(false);

  useEffect(() => {
    fetchProfile();
    fetchWeather(city);
  }, []);

  /* ================= GET PROFILE ================= */

  const fetchProfile = async () => {
    setProfileLoading(true);
    try {
      const token = await getAccessToken();

      const response = await fetch(`${BASE_URL}/api/candidate-profile`, {
        method: 'GET',
        headers: {
          Authorization: `Bearer ${token}`,
          Accept: 'application/json',
        },
      });

      const result = await response.json();

      if (response.ok) {
        setProfile(result);

        if (result?.candidate) {
          setForm({
            first_name: result.candidate.first_name || '',
            last_name: result.candidate.last_name || '',
            email: result.candidate.email || '',
            phone: result.candidate.phone || '',
            whatsapp_number: result.candidate.whatsapp_number || '',
            gender: result.candidate.gender || '',
            dob: result.candidate.dob || '',
            country_id: String(result.candidate.country_id || ''),
          });
        }
      } else {
        Alert.alert('Error', 'Failed to fetch profile');
      }
    } catch (error) {
      console.log('Profile fetch error:', error);
      Alert.alert('Error', 'Network error while fetching profile');
    } finally {
      setProfileLoading(false);
    }
  };

  /* ================= IMAGE PICKER ================= */

  const pickImage = () => {
    launchImageLibrary(
      {
        mediaType: 'photo',
        maxWidth: 800,
        maxHeight: 800,
        quality: 0.8,
      },
      response => {
        if (response.didCancel) {
          console.log('User cancelled image picker');
        } else if (response.errorCode) {
          console.log('ImagePicker Error: ', response.errorMessage);
          Alert.alert('Error', 'Failed to pick image');
        } else if (response.assets && response.assets[0]) {
          setImageFile(response.assets[0]);
        }
      },
    );
  };

  /* ================= UPDATE PROFILE ================= */

  const validateForm = () => {
    const requiredFields = [
      'first_name',
      'last_name',
      'email',
      'phone',
      'whatsapp_number',
      'country_id',
      'gender',
      'dob',
    ];

    for (let field of requiredFields) {
      if (!form[field] || form[field].trim() === '') {
        Alert.alert(
          'Validation Error',
          `${field.replace('_', ' ')} is required`,
        );
        return false;
      }
    }

    // Basic email validation
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(form.email)) {
      Alert.alert('Validation Error', 'Please enter a valid email address');
      return false;
    }

    return true;
  };

  const updateProfile = async () => {
    if (!validateForm()) {
      return;
    }

    setUpdating(true);
    try {
      const token = await getAccessToken();

      const formData = new FormData();

      // Append all form fields
      Object.keys(form).forEach(key => {
        formData.append(key, form[key]);
      });

      // Append image if selected
      if (imageFile) {
        formData.append('image', {
          uri: imageFile.uri,
          type: imageFile.type || 'image/jpeg',
          name: imageFile.fileName || 'profile.jpg',
        });
      }

      const response = await fetch(`${BASE_URL}/api/candidate-profile`, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${token}`,
          Accept: 'application/json',
          'Content-Type': 'multipart/form-data',
        },
        body: formData,
      });

      const result = await response.json();

      if (response.ok) {
        Alert.alert('Success', 'Profile updated successfully');
        setImageFile(null);
        fetchProfile(); // Refresh data
      } else {
        const errorMsg = result.message || 'Profile update failed';
        Alert.alert('Error', errorMsg);
        console.log('Update failed:', result);
      }
    } catch (error) {
      console.log('Update error:', error);
      Alert.alert('Error', 'Network error while updating profile');
    } finally {
      setUpdating(false);
    }
  };

  

  const fetchWeather = async selectedCity => {
    setLoading(true);
    try {
      const response = await fetch(
        `https://api.openweathermap.org/data/2.5/weather?q=${selectedCity}&units=metric&appid=${API_KEY}`,
      );
      const data = await response.json();
      response.ok ? setWeather(data) : setWeather(null);
    } catch (error) {
      console.log(error);
    } finally {
      setLoading(false);
    }
  };

  const getProfileImage = image => {
    if (!image) return null;
    return image.startsWith('http') ? image : `${BASE_URL}${image}`;
  };

  const showValue = value => (value ? value : 'Not provided');

  
  return (
    <ScrollView style={styles.container}>
      <Text style={styles.welcome}>Hello, {user} 👋</Text>

      {profileLoading && <ActivityIndicator size="large" color="#0284c7" />}

      {profile && (
        <View style={styles.profileCard}>
          {/* Profile Image */}
          <TouchableOpacity onPress={pickImage} style={styles.imageContainer}>
            {imageFile ? (
              <Image source={{ uri: imageFile.uri }} style={styles.avatar} />
            ) : getProfileImage(profile.candidate?.image) ? (
              <Image
                source={{ uri: getProfileImage(profile.candidate.image) }}
                style={styles.avatar}
              />
            ) : (
              <View style={styles.avatarPlaceholder}>
                <Text style={styles.avatarText}>
                  {(profile.candidate?.first_name || 'U')[0]}
                </Text>
              </View>
            )}
            <View style={styles.cameraBadge}>
              <Text style={styles.cameraText}>📷</Text>
            </View>
          </TouchableOpacity>

          <Text style={styles.name}>
            {showValue(profile.candidate?.first_name)}{' '}
            {showValue(profile.candidate?.last_name)}
          </Text>

          <Text style={styles.email}>
            {showValue(profile.candidate?.email)}
          </Text>

          {/* Update Form */}
          <View style={styles.formContainer}>
            <Text style={styles.formTitle}>Update Profile Information</Text>

            <TextInput
              style={styles.input}
              placeholder="First Name *"
              value={form.first_name}
              onChangeText={text => setForm({ ...form, first_name: text })}
            />

            <TextInput
              style={styles.input}
              placeholder="Last Name *"
              value={form.last_name}
              onChangeText={text => setForm({ ...form, last_name: text })}
            />

            <TextInput
              style={styles.input}
              placeholder="Email *"
              value={form.email}
              onChangeText={text => setForm({ ...form, email: text })}
              keyboardType="email-address"
              autoCapitalize="none"
            />

            <TextInput
              style={styles.input}
              placeholder="Phone *"
              value={form.phone}
              onChangeText={text => setForm({ ...form, phone: text })}
              keyboardType="phone-pad"
            />

            <TextInput
              style={styles.input}
              placeholder="WhatsApp Number *"
              value={form.whatsapp_number}
              onChangeText={text => setForm({ ...form, whatsapp_number: text })}
              keyboardType="phone-pad"
            />

            <TextInput
              style={styles.input}
              placeholder="Gender (Male/Female) *"
              value={form.gender}
              onChangeText={text => setForm({ ...form, gender: text })}
            />

            <TextInput
              style={styles.input}
              placeholder="Date of Birth (YYYY-MM-DD) *"
              value={form.dob}
              onChangeText={text => setForm({ ...form, dob: text })}
            />

            <TouchableOpacity
              style={[styles.updateBtn, updating && styles.updateBtnDisabled]}
              onPress={updateProfile}
              disabled={updating}
            >
              {updating ? (
                <ActivityIndicator color="#fff" />
              ) : (
                <Text style={styles.updateText}>Update Profile</Text>
              )}
            </TouchableOpacity>
          </View>
        </View>
      )}

      {/* Weather Section */}
      <Text style={styles.sectionTitle}>Weather Information</Text>

      <View style={styles.pickerCard}>
        <Picker
          selectedValue={city}
          onValueChange={value => {
            setCity(value);
            fetchWeather(value);
          }}
        >
          {cities.map(cityName => (
            <Picker.Item key={cityName} label={cityName} value={cityName} />
          ))}
        </Picker>
      </View>

      {loading && <ActivityIndicator size="large" color="#0284c7" />}

      {weather && !loading && (
        <View style={styles.weatherCard}>
          <Text style={styles.city}>{weather.name}</Text>
          <Text style={styles.temp}>{Math.round(weather.main.temp)}°C</Text>
          <Text style={styles.desc}>{weather.weather[0].description}</Text>
        </View>
      )}
    </ScrollView>
  );
}

/* ================= STYLES ================= */

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#A7C7E7',
    padding: 20,
  },
  welcome: {
    fontSize: 24,
    textAlign: 'center',
    marginBottom: 15,
    fontWeight: '700',
    color: '#1e293b',
  },
  profileCard: {
    backgroundColor: '#fff',
    padding: 20,
    borderRadius: 16,
    alignItems: 'center',
    marginBottom: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  imageContainer: {
    position: 'relative',
    marginBottom: 10,
  },
  avatar: {
    width: 100,
    height: 100,
    borderRadius: 50,
  },
  avatarPlaceholder: {
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: '#0284c7',
    justifyContent: 'center',
    alignItems: 'center',
  },
  avatarText: {
    color: '#fff',
    fontSize: 36,
    fontWeight: 'bold',
  },
  cameraBadge: {
    position: 'absolute',
    bottom: 0,
    right: 0,
    backgroundColor: '#0284c7',
    width: 32,
    height: 32,
    borderRadius: 16,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: '#fff',
  },
  cameraText: {
    fontSize: 16,
  },
  name: {
    fontSize: 20,
    fontWeight: '700',
    color: '#1e293b',
    marginTop: 8,
  },
  email: {
    fontSize: 14,
    color: '#64748b',
    marginBottom: 5,
  },
  formContainer: {
    width: '100%',
    marginTop: 20,
  },
  formTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1e293b',
    marginBottom: 15,
  },
  input: {
    borderWidth: 1,
    borderColor: '#cbd5e1',
    borderRadius: 8,
    padding: 12,
    marginBottom: 12,
    backgroundColor: '#f8fafc',
    fontSize: 14,
  },
  updateBtn: {
    backgroundColor: '#0284c7',
    padding: 14,
    borderRadius: 10,
    alignItems: 'center',
    marginTop: 5,
  },
  updateBtnDisabled: {
    backgroundColor: '#94a3b8',
  },
  updateText: {
    color: '#fff',
    fontWeight: '700',
    fontSize: 16,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#1e293b',
    marginBottom: 10,
  },
  pickerCard: {
    backgroundColor: '#fff',
    borderRadius: 12,
    marginBottom: 20,
    overflow: 'hidden',
  },
  weatherCard: {
    backgroundColor: 'rgba(255,255,255,0.9)',
    padding: 30,
    borderRadius: 24,
    alignItems: 'center',
    marginBottom: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  city: {
    fontSize: 26,
    fontWeight: 'bold',
    color: '#1e293b',
  },
  temp: {
    fontSize: 44,
    fontWeight: 'bold',
    color: '#0284c7',
    marginVertical: 5,
  },
  desc: {
    fontSize: 18,
    textTransform: 'capitalize',
    color: '#64748b',
  },
});
