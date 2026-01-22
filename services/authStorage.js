import AsyncStorage from '@react-native-async-storage/async-storage';

export const BASE_URL = 'https://jobsformycv.enricharcane.info/api';

export const saveAuthData = async (token, user) => {
  try {
    await AsyncStorage.multiSet([
      ['accessToken', token],
      ['candidateUser', JSON.stringify(user)],
      ['role', 'candidate'],
    ]);
  } catch (error) {
    console.error('Auth storage error:', error);
  }
};

export const getAccessToken = async () => {
  return await AsyncStorage.getItem('accessToken');
};

export const clearAuthData = async () => {
  await AsyncStorage.multiRemove(['accessToken', 'candidateUser', 'role']);
};
