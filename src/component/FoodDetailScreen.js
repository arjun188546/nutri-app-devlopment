import React, { useState } from 'react';
import { View, Text, StyleSheet, Image, ScrollView, TouchableOpacity, Dimensions, StatusBar } from 'react-native';
// import { useNavigation, useRoute } from '@react-navigation/native'; // Removed hooks
import { Ionicons } from '@expo/vector-icons';
import MealNameModal from './MealNameModal';
import { useAddFoodMutation, useAddFoodItemMutation } from '../redux/userAddedFood/userAllFoodApiSlice';
import { useSelector } from 'react-redux'; // Added useSelector
import { selectCurrentUser } from '../redux/auth/authSlice'; // Import selector
import Toast from 'react-native-toast-message';
import { LinearGradient } from 'expo-linear-gradient';
import MacroStat from './MacroStat';


const FoodDetailScreen = (props = {}) => {
    const { route = {}, navigation } = props;

    // ALL HOOKS MUST BE CALLED FIRST, UNCONDITIONALLY
    const [modalVisible, setModalVisible] = useState(false);
    const [addFood, { isLoading: isSaving }] = useAddFoodMutation();
    const [addFoodItem, { isLoading: isSavingItems }] = useAddFoodItemMutation();
    const user = useSelector(selectCurrentUser);
    console.log("FoodDetailScreen - User:", user);

    // NOW we can do conditional logic
    const params = route?.params || {};
    const { meal, isPreview, imageUri } = params;

    console.log("FoodDetailScreen - meal:", meal ? "exists" : "missing");
    console.log("FoodDetailScreen - navigation:", navigation ? "exists" : "missing");

    // Safety check - if no meal data, show error screen
    if (!meal) {
        return (
            <View style={styles.container}>
                <StatusBar barStyle="dark-content" />
                <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
                    <Text>No meal data found.</Text>
                    {navigation && (
                        <TouchableOpacity onPress={() => navigation.goBack()} style={{ marginTop: 20 }}>
                            <Text style={{ color: 'blue', fontSize: 16 }}>Go Back</Text>
                        </TouchableOpacity>
                    )}
                </View>
            </View>
        );
    }

    // Helper functions
    const getNum = (val) => {
        if (typeof val === 'number') return val;
        if (typeof val === 'string') return parseFloat(val.replace(/[^0-9.]/g, '')) || 0;
        return 0;
    };
    const getMacro = (items, key) => {
        if (!Array.isArray(items)) return 0;
        return items.reduce((sum, item) => sum + getNum(item[key]), 0);
    };

    const totalCalories = meal.totalCalories || meal.calories || getMacro(meal.items || [], 'calories');
    const totalProtein = meal.totalProtein || meal.protein || getMacro(meal.items || [], 'protein');
    const totalCarbs = meal.totalCarbs || meal.carbs || getMacro(meal.items || [], 'carbs');
    const totalFat = meal.totalFat || meal.fat || getMacro(meal.items || [], 'fat');

    const handleDiscard = () => {
        if (navigation) {
            navigation.goBack();
        }
    };

    const handleAddPress = () => {
        setModalVisible(true);
    };

    const handleSaveMeal = async (mealName) => {
        setModalVisible(false);
        try {
            // The `scanFood` endpoint returns items with `_id` (created or found).
            // We can directly use these IDs to add to the diary.

            const itemIds = (meal.items || []).map(item => item._id).filter(Boolean);

            if (itemIds.length === 0) {
                throw new Error("No valid food items to save.");
            }

            // Normalize mealName key
            let targetKey = mealName.toLowerCase();
            if (!['breakfast', 'lunch', 'dinner'].includes(targetKey)) {
                // If custom name not in B/L/D, default to 'dinner' as backend likely doesn't support 'snacks'.
                // This ensures the meal is saved and visible.
                targetKey = 'dinner';
            }
            console.log("Saving meal to diary with payload:", payload);

            const payload = {
                [targetKey]: itemIds
            };

            console.log("Saving meal to diary with payload:", payload);

            const result = await addFood(payload).unwrap();
            console.log("Meal saved successfully:", result);

            Toast.show({
                type: 'success',
                text1: 'Meal Saved',
                text2: `${mealName} added to your diary.`
            });

            // Navigate back to Dashboard (which will refresh automatically if using tags/rtk-query)
            if (navigation) {
                console.log("Navigating back to DashboardMain");
                navigation.navigate('DashboardMain');
            } else {
                console.error("Navigation is undefined after saving meal");
            }

        } catch (error) {
            console.error("Failed to save meal:", error);
            Toast.show({
                type: 'error',
                text1: 'Save Failed',
                text2: error.message || 'Could not save meal to diary.'
            });
        }
    };




    return (
        <View style={styles.container}>
            <StatusBar barStyle="light-content" translucent backgroundColor="transparent" />

            <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>

                {/* Top Feature Image Section */}
                <View style={styles.imageHeader}>
                    <Image source={{ uri: meal.imageUri }} style={styles.mainImage} />

                    {/* Bottom Gradient for Naming & Macros */}
                    <LinearGradient
                        colors={['transparent', 'rgba(0,0,0,0.95)']}
                        style={styles.bottomOverlay}
                    >
                        <View style={styles.namingContent}>
                            {/* Total Macro Row - Moved just above naming */}
                            <View style={styles.macroRowOverlay}>
                                <View style={styles.overlayStat}>
                                    <Text style={styles.overlayStatValue}>{Math.round(totalCalories)}</Text>
                                    <Text style={styles.overlayStatLabel}>kcal</Text>
                                </View>
                                <View style={styles.overlayDivider} />
                                <View style={styles.overlayStat}>
                                    <Text style={styles.overlayStatValue}>{Math.round(totalProtein)}g</Text>
                                    <Text style={styles.overlayStatLabel}>protein</Text>
                                </View>
                                <View style={styles.overlayDivider} />
                                <View style={styles.overlayStat}>
                                    <Text style={styles.overlayStatValue}>{Math.round(totalFat)}g</Text>
                                    <Text style={styles.overlayStatLabel}>fats</Text>
                                </View>
                                <View style={styles.overlayDivider} />
                                <View style={styles.overlayStat}>
                                    <Text style={styles.overlayStatValue}>{Math.round(totalCarbs)}g</Text>
                                    <Text style={styles.overlayStatLabel}>carbo</Text>
                                </View>
                            </View>

                            <Text style={styles.mealSummaryText} numberOfLines={2}>
                                {meal.summary}
                            </Text>
                        </View>
                    </LinearGradient>

                    {/* Back Button */}
                    <TouchableOpacity style={styles.backBtn} onPress={() => navigation.goBack()}>
                        <Ionicons name="chevron-back" size={24} color="#000" />
                    </TouchableOpacity>
                </View>

                <View style={styles.mainInfo}>
                    <Text style={styles.sectionHeading}>DETAILED BREAKDOWN</Text>

                    {/* Individual Item Cards */}
                    {meal.items?.map((item, idx) => (
                        <View key={idx} style={styles.itemCard}>
                            <View style={styles.itemHeader}>
                                <Text style={styles.itemName}>{item.foodName || item.name}</Text>
                            </View>

                            <Text style={styles.itemDescription}>{item.description}</Text>

                            <View style={styles.infoSection}>
                                <View style={styles.infoRow}>
                                    <View style={styles.infoBox}>
                                        <Text style={styles.infoValue}>{Math.round(item.calories || 0)}</Text>
                                        <Text style={styles.infoLabel}>CALORIES</Text>
                                    </View>
                                </View>

                                <View style={styles.miniGrid}>
                                    <View style={styles.miniStat}>
                                        <Text style={styles.miniValue}>{Math.round(item.protein || 0)}g</Text>
                                        <Text style={styles.miniLabel}>PROTEIN</Text>
                                    </View>
                                    <View style={styles.miniStat}>
                                        <Text style={styles.miniValue}>{Math.round(item.carbs || 0)}g</Text>
                                        <Text style={styles.miniLabel}>CARBS</Text>
                                    </View>
                                    <View style={styles.miniStat}>
                                        <Text style={styles.miniValue}>{Math.round(item.fat || 0)}g</Text>
                                        <Text style={styles.miniLabel}>FAT</Text>
                                    </View>
                                </View>
                            </View>

                            <View style={styles.ingredientsSection}>
                                <Text style={styles.ingredientsTitle}>KEY INGREDIENTS</Text>
                                <View style={styles.tagCloud}>
                                    {(item.ingredients || [item.foodName || item.name]).map((ing, i) => (
                                        <View key={i} style={styles.ingredientTag}>
                                            <Text style={styles.tagText}>{ing}</Text>
                                        </View>
                                    ))}
                                </View>
                            </View>
                        </View>
                    ))}
                </View>

                <View style={{ height: 120 }} />
            </ScrollView>

            {/* Preview Mode Buttons */}
            {isPreview ? (
                <View style={styles.previewButtonContainer}>
                    <TouchableOpacity
                        style={styles.discardButton}
                        onPress={handleDiscard}
                        activeOpacity={0.8}
                    >
                        <Text style={styles.discardButtonText}>Discard</Text>
                    </TouchableOpacity>

                    <TouchableOpacity
                        style={styles.addButton}
                        onPress={handleAddPress}
                        activeOpacity={0.8}
                    >
                        <Text style={styles.addButtonText}>Add</Text>
                    </TouchableOpacity>
                </View>
            ) : (
                // Original "Log to Diary" button (or viewing mode)
                <TouchableOpacity style={styles.logButton} onPress={() => navigation.goBack()}>
                    <Text style={styles.logButtonText}>Log to Diary</Text>
                </TouchableOpacity>
            )}

            <MealNameModal
                visible={modalVisible}
                onClose={() => setModalVisible(false)}
                onSubmit={handleSaveMeal}
                imageUri={imageUri || meal?.imageUri}
            />
        </View>
    );
};



const styles = StyleSheet.create({
    previewButtonContainer: {
        flexDirection: 'row',
        padding: 20,
        backgroundColor: '#FFF',
        borderTopWidth: 1,
        borderTopColor: '#F0F0F0',
        gap: 16,
    },
    discardButton: {
        flex: 1,
        backgroundColor: '#F5F5F5',
        paddingVertical: 16,
        borderRadius: 30,
        alignItems: 'center',
    },
    discardButtonText: {
        fontSize: 16,
        fontWeight: '700',
        color: '#666',
    },
    addButton: {
        flex: 1,
        backgroundColor: '#212529',
        paddingVertical: 16,
        borderRadius: 30,
        alignItems: 'center',
    },
    addButtonText: {
        fontSize: 16,
        fontWeight: '700',
        color: '#FFF',
    },
    container: {
        flex: 1,
        backgroundColor: '#F7F7F7',
    },
    scrollContent: { paddingBottom: 20 },
    imageHeader: {
        width: '100%',
        height: 520,
        backgroundColor: '#000',
        position: 'relative',
    },
    mainImage: { width: '100%', height: '100%', opacity: 0.95 },
    bottomOverlay: {
        position: 'absolute',
        bottom: 0,
        left: 0,
        right: 0,
        height: '60%',
        justifyContent: 'flex-end',
        paddingBottom: 40,
        paddingHorizontal: 24,
    },
    namingContent: { width: '100%' },
    macroRowOverlay: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        backgroundColor: 'rgba(0,0,0,0.5)', // Reduced tint for balanced visibility
        borderRadius: 20,
        paddingVertical: 12,
        paddingHorizontal: 16,
        borderWidth: 1,
        borderColor: 'rgba(255,255,255,0.1)',
        marginBottom: 20,
    },
    overlayStat: { alignItems: 'center', flex: 1 },
    overlayStatValue: { color: '#BD4B4B', fontSize: 16, fontWeight: '900' }, // Using Rust for macros as per previous high-fidelity state
    overlayStatLabel: { color: '#FFF', fontSize: 9, fontWeight: '700', marginTop: 1, opacity: 0.9 },
    overlayDivider: { width: 1, height: 16, backgroundColor: 'rgba(255,255,255,0.2)' },

    mealSummaryText: {
        fontSize: 28,
        fontWeight: '900',
        color: '#FFF',
        lineHeight: 36,
        textShadowColor: 'rgba(0, 0, 0, 0.5)',
        textShadowOffset: { width: 0, height: 2 },
        textShadowRadius: 10,
    },
    backBtn: {
        position: 'absolute',
        top: 54,
        left: 20,
        width: 36,
        height: 36,
        borderRadius: 18,
        backgroundColor: 'rgba(255,255,255,0.8)',
        justifyContent: 'center',
        alignItems: 'center',
        zIndex: 10,
    },
    mainInfo: {
        marginTop: 24,
        paddingHorizontal: 24,
    },
    sectionHeading: { fontSize: 12, fontWeight: '900', color: '#AAA', letterSpacing: 2, marginBottom: 20 },
    itemCard: {
        backgroundColor: '#FFF',
        borderRadius: 20,
        padding: 20,
        marginBottom: 20,
        borderWidth: 1,
        borderColor: '#F2F2F2',
    },
    itemHeader: { marginBottom: 12 },
    itemName: { fontSize: 24, fontWeight: '900', color: '#1A1A1A' },
    itemDescription: { fontSize: 14, color: '#666', lineHeight: 22, marginBottom: 20 },

    infoSection: { marginBottom: 20 },
    infoRow: { marginBottom: 12 },
    infoBox: {
        backgroundColor: '#F8F9FA',
        padding: 16,
        borderRadius: 16,
        borderWidth: 1,
        borderColor: '#F0F0F0'
    },
    infoValue: { fontSize: 14, fontWeight: '800', color: '#1A1A1A', marginBottom: 4 },
    infoLabel: { fontSize: 10, fontWeight: '700', color: '#999', letterSpacing: 1 },

    miniGrid: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        gap: 10,
    },
    miniStat: {
        flex: 1,
        minWidth: '45%',
        backgroundColor: '#F8F9FA',
        padding: 16,
        borderRadius: 16,
        borderWidth: 1,
        borderColor: '#F0F0F0',
    },
    miniValue: { fontSize: 14, fontWeight: '800', color: '#1A1A1A', marginBottom: 4 },
    miniLabel: { fontSize: 10, fontWeight: '700', color: '#999', letterSpacing: 1 },

    ingredientsSection: { marginTop: 4 },
    ingredientsTitle: { fontSize: 10, fontWeight: '900', color: '#BBB', letterSpacing: 1, marginBottom: 12 },
    tagCloud: { flexDirection: 'row', flexWrap: 'wrap' },
    ingredientTag: {
        backgroundColor: '#FFFBE6',
        borderWidth: 1,
        borderColor: '#FFE58F',
        paddingHorizontal: 10,
        paddingVertical: 5,
        borderRadius: 10,
        marginRight: 10,
        marginBottom: 10,
    },
    tagText: { fontSize: 12, color: '#856404', fontWeight: '600' },

    footer: {
        position: 'absolute',
        bottom: 0,
        left: 0,
        right: 0,
        height: 110,
        backgroundColor: '#fff',
        paddingHorizontal: 24,
        justifyContent: 'center',
        borderTopWidth: 1,
        borderTopColor: '#F0F0F0',
        paddingBottom: 30,
    },
    logBtn: {
        height: 60,
        borderRadius: 30,
        backgroundColor: '#30475E',
        justifyContent: 'center',
        alignItems: 'center',
    },
    logBtnText: { fontSize: 16, fontWeight: '900', color: '#FFF' }
});

export default FoodDetailScreen;
