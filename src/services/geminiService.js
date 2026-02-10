import Toast from "react-native-toast-message";
import * as SecureStore from "expo-secure-store";

const BASE_URL = 'https://geneus-api.onrender.com';
const ANALYZE_URL = `${BASE_URL}/api/scanFood`;

export const analyzeFoodImage = async (imageUri, mealName, userId) => {
    try {
        const token = await SecureStore.getItemAsync("accessToken");

        const formData = new FormData();
        formData.append('foodImage', {
            uri: imageUri,
            name: 'food.jpg',
            type: 'image/jpeg'
        });
        formData.append('mealName', mealName);
        formData.append('userId', userId);

        const response = await fetch(ANALYZE_URL, {
            method: 'POST',
            headers: {
                'Authorization': `Bearer ${token}`
            },
            body: formData,
        });

        if (!response.ok) {
            const errorText = await response.text();
            console.error("Backend Error Status:", response.status);
            console.error("Backend Error Body:", errorText);
            try {
                const errorData = JSON.parse(errorText);
                throw new Error(errorData.message || `Backend failed with status ${response.status}`);
            } catch (e) {
                throw new Error(`Backend failed with status ${response.status}: ${errorText}`);
            }
        }

        const result = await response.json();
        if (!result.imageUri) {
            result.imageUri = imageUri; // Ensure the image URI is passed to the next screen
        }
        return result;

    } catch (error) {
        console.error('Error analyzing image via Backend:', error);
        Toast.show({
            type: 'error',
            text1: 'Analysis Failed',
            text2: 'Could not connect to the food analysis server.',
        });
        throw error;
    }
};

export const fetchMealHistory = async (userId, date = new Date().toISOString().split('T')[0]) => {
    try {
        const token = await SecureStore.getItemAsync("accessToken");
        if (!userId) throw new Error("User ID is required for history");

        const response = await fetch(`${BASE_URL}/api/getFoodById/${userId}?date=${date}`, {
            headers: {
                'Authorization': `Bearer ${token}`
            }
        });

        const data = await response.json();
        // Ensure we always return an array
        if (data.success && Array.isArray(data.food)) {
            return data.food;
        } else if (Array.isArray(data)) {
            return data;
        }
        return [];
    } catch (error) {
        console.error("Error fetching meal history:", error);
        Toast.show({
            type: 'error',
            text1: 'History Error',
            text2: 'Could not fetch your meal history'
        });
        return [];
    }
};
