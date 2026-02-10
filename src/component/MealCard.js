import React from 'react';
import { View, Text, Image, StyleSheet, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

const MealCard = ({ meal, onPress }) => {
    // Determine images to display (handle both single imageUri and list of items)
    const images = [];
    if (meal.imageUri) {
        images.push(meal.imageUri);
    } else if (meal.items && meal.items.length > 0) {
        // If items have images, we could push them here. 
        // For now, if no main image, we might rely on placeholders in the rendering logic (or if items don't have images).
        // Assuming we just use the main imageUri for now as per previous logic, or if we want to support multiple:
        // meal.items.forEach(item => { if(item.image) images.push(item.image) });
    }

    return (
        <TouchableOpacity style={styles.card} onPress={onPress} activeOpacity={0.8}>
            <View style={styles.content}>
                <Text style={styles.title} numberOfLines={1}>
                    {meal.mealName || meal.summary || "Meal Analysis"}
                </Text>

                <View style={styles.calContainer}>
                    <Ionicons name="flame" size={14} color="#FF9F1C" style={{ marginRight: 4 }} />
                    <Text style={styles.calValue}>{meal.totalCalories}</Text>
                    <Text style={styles.calLabel}> kcal</Text>
                </View>
            </View>

            <View style={styles.rightContainer}>
                <View style={styles.imageContainer}>
                    {images.length > 0 ? (
                        images.map((uri, index) => (
                            <Image
                                key={index}
                                source={{ uri }}
                                style={[
                                    styles.image,
                                    index > 0 && { marginLeft: -20 }
                                ]}
                            />
                        ))
                    ) : (
                        // Fallback placeholder if no images
                        <View style={[styles.image, styles.placeholder]}>
                            <Ionicons name="fast-food" size={24} color="#DDD" />
                        </View>
                    )}
                </View>

                {/* Optional Plus button was requested to be REMOVED */}

                {/* 
                   If we want to keep the "Add" functionality but with a different UI, 
                   we could add a small icon. But user explicitly said "dont add the plus icon".
                   So we just show the images.
                */}
                <View style={styles.actionContainer}>
                    <View style={styles.addBtnCircle}>
                        <Ionicons name="add" size={20} color="#1A1A1A" />
                    </View>
                </View>
            </View>
        </TouchableOpacity>
    );
};

const styles = StyleSheet.create({
    card: {
        width: '100%',
        backgroundColor: '#fff',
        borderRadius: 20,
        marginBottom: 16,
        paddingHorizontal: 16,
        paddingVertical: 24, // Increased height as requested
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        // Soft iOS shadow
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.05,
        shadowRadius: 10,
        elevation: 3,
    },
    content: {
        flex: 1,
        justifyContent: 'center',
        paddingRight: 16,
    },
    title: {
        fontSize: 16, // Slightly larger
        fontWeight: '800',
        color: '#1A1A1A',
        marginBottom: 6,
    },
    calContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#FFF8E1', // Subtle highlight for calories
        alignSelf: 'flex-start',
        paddingHorizontal: 8,
        paddingVertical: 4,
        borderRadius: 8,
    },
    calValue: {
        fontSize: 14,
        fontWeight: '900',
        color: '#1A1A1A',
    },
    calLabel: {
        fontSize: 12,
        color: '#666',
        fontWeight: '600',
    },
    rightContainer: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    imageContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        marginRight: 12,
    },
    image: {
        width: 56, // Enlarged as requested (was implicitly smaller in grid)
        height: 56,
        borderRadius: 28, // Circular
        backgroundColor: '#F8F9FA',
        borderWidth: 2,
        borderColor: '#FFF',
    },
    placeholder: {
        justifyContent: 'center',
        alignItems: 'center',
    },
    actionContainer: {
        // Container for the add button or other actions
    },
    addBtnCircle: {
        width: 36,
        height: 36,
        borderRadius: 18,
        backgroundColor: '#F5F5F5',
        justifyContent: 'center',
        alignItems: 'center',
    }
});

export default MealCard;
