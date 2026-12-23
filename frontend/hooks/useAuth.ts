import { useState, useEffect } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useRouter } from 'expo-router';
import { loginUser, logoutUser } from '../services/authService'; 

export const useAuth = () => {
    const [authToken, setAuthToken] = useState<string | null>(null);
    const router = useRouter();

    useEffect(() => {
        const checkAuth = async () => {
            try {
                const token = await AsyncStorage.getItem('authToken');
                if (token) {
                    setAuthToken(token);
                }
            } catch (error) {
                console.error('Error checking auth:', error);
            }
        };

        checkAuth();
    }, []);

    const login = async (username: string, password: string) => {
        try {
            const data = await loginUser(username, password);
            if (data?.access_token) {
                await AsyncStorage.setItem('authToken', data.access_token);
                await AsyncStorage.setItem('refreshToken', data.refresh_token);
                await AsyncStorage.setItem('username', username);
                setAuthToken(data.access_token);
                router.replace('/(tabs)');
            } else {
                return { error: 'Invalid login' };
            }
        } catch (error) {
            console.error('Login failed:', error);
        }
    };
    

    const logout = async () => {
        try {
            await logoutUser();
            await AsyncStorage.removeItem('authToken');
            await AsyncStorage.removeItem('refreshToken');
            await AsyncStorage.removeItem('username');
            setAuthToken(null);
            router.replace('/login'); 
        } catch (error) {
            console.error('Logout failed:', error);
        }
    };

    return { authToken, login, logout };
};