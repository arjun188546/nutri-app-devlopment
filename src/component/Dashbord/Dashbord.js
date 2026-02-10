import React, { useState, useCallback, useEffect, useMemo } from "react";
import {
    View,
    TouchableWithoutFeedback,
    ScrollView,
    Text,
    StyleSheet,
    ActivityIndicator,
} from "react-native";
import { useSelector } from "react-redux";
import { useFocusEffect } from "@react-navigation/native";
import { SafeAreaView } from "react-native-safe-area-context";

import NutritionCard from "./NutritionCard";
import DashboardHeader from "./DashboardHeader";
import FeaturedBanner from "./FeaturedBanner";
import MealCard from "../MealCard";
import { selectCurrentUser } from "../../redux/auth/authSlice";
import { useGetNutritionDetailsQuery } from "../../redux/caloriesRequirementData/NutriDetailsApiSlice";
import { useGetUserFoodQuery } from "../../redux/userAddedFood/userAllFoodApiSlice";
import HorizontalCalendar from "../HorizontalCalendar";
import { verticalScale, moderateScale, SCREEN_HEIGHT } from "../../utils/Responsive";

const Dashboard = ({ navigation, onMealPress, setSelectedDate, selectedDate }) => {
    const user = useSelector(selectCurrentUser);

    // REAL DATA: Fetch nutrition goals
    const { data: nutriData, isLoading: loadingNutri } = useGetNutritionDetailsQuery();

    // REAL DATA: Fetch logged meals
    const { data: userFoodData, isLoading: loadingFood } = useGetUserFoodQuery({
        userId: user?.id,
        date: selectedDate,
    });

    const displayNutri = useMemo(() => ({
        caloriegoal: nutriData?.caloriegoal || 2000,
        protein: nutriData?.protein || 100,
        fat: nutriData?.fat || 65,
        carbs: nutriData?.carbs || 250,
    }), [nutriData]);

    const displayFood = useMemo(() => ({
        totalCalories: Math.round(userFoodData?.totalCalories || 0),
        totalProtein: Math.round(userFoodData?.totalProtein || 0),
        totalFat: Math.round(userFoodData?.totalFat || 0),
        totalCarbs: Math.round(userFoodData?.totalCarbs || 0),
    }), [userFoodData]);

    if (loadingNutri || loadingFood) {
        return (
            <View style={styles.loader}>
                <ActivityIndicator size="large" color="#30475E" />
            </View>
        );
    }

    // Prepare meal list from Redux data
    const mealList = userFoodData?.food || [];

    return (
        <View style={styles.container}>
            {/* 1. Fixed Background Hero Layer */}
            <View style={styles.heroLayer}>
                <FeaturedBanner />
            </View>

            {/* 2. Absolute Header */}
            <DashboardHeader onMenuPress={() => navigation.navigate("DashboardSearch")} />

            {/* 3. Main Scrolling Layer */}
            <ScrollView
                showsVerticalScrollIndicator={false}
                contentContainerStyle={styles.scrollContent}
                stickyHeaderIndices={[]} // Disabled sticky behavior as requested
                bounces={true}
            >
                {/* 0. Spacer to let the hero show through */}
                <View style={styles.heroSpacer} />

                {/* 1. Rounded Top Handle Area */}
                <View style={styles.sheetHeader}>
                    <View style={styles.sheetHandle} />
                </View>

                {/* 2. Sticky Calendar Area */}
                <View style={styles.stickyCalendarWrapper}>
                    <HorizontalCalendar
                        selectedDate={selectedDate}
                        onDateSelect={setSelectedDate}
                    />
                </View>

                {/* 3. The rest of the content */}
                <View style={styles.contentBody}>
                    <View style={styles.macroSummary}>
                        <Text style={styles.macroTitle}>DAILY PERFORMANCE</Text>
                        <NutritionCard
                            consumed={displayFood.totalCalories}
                            goal={displayNutri.caloriegoal}
                            macros={[
                                { label: "Protein", current: displayFood.totalProtein, goal: displayNutri.protein, color: "#FF5252" },
                                { label: "Carbs", current: displayFood.totalCarbs, goal: displayNutri.carbs, color: "#FFA000" },
                                { label: "Fat", current: displayFood.totalFat, goal: displayNutri.fat, color: "#30475E" },
                            ]}
                        />
                    </View>

                    {/* Menu Section */}
                    <View style={styles.sectionHeader}>
                        <Text style={styles.sectionTitle}>Recently Analyzed</Text>
                        <TouchableWithoutFeedback onPress={() => navigation.navigate("Diary")}>
                            <Text style={styles.seeMore}>View History</Text>
                        </TouchableWithoutFeedback>
                    </View>

                    {/* AI Analyzed Meals Grid */}
                    <View style={styles.gridContainer}>
                        {(() => {
                            // Helper to extract displayable meals from history
                            let displayMeals = [];

                            if (mealList && Array.isArray(mealList)) {
                                mealList.forEach(log => {
                                    // If log has specific meal arrays (is a Daily Log)
                                    if (log.breakfast || log.lunch || log.dinner || log.snacks) {
                                        const categories = ['breakfast', 'lunch', 'dinner', 'snacks'];
                                        categories.forEach(cat => {
                                            if (log[cat] && log[cat].length > 0) {
                                                // Calculate totals for the meal category
                                                const items = log[cat];
                                                const totalCals = items.reduce((sum, item) => sum + (item.calories || 0), 0);

                                                displayMeals.push({
                                                    mealName: cat.charAt(0).toUpperCase() + cat.slice(1), // Capitalize
                                                    totalCalories: totalCals,
                                                    items: items,
                                                    // Use the first item's image as the main image if available
                                                    imageUri: items[0]?.imageUri || items[0]?.image || null
                                                });
                                            }
                                        });
                                    }
                                    // Fallback: If it's a flat list of meals (unlikely given previous logs but good for safety)
                                    else if (log.mealName) {
                                        displayMeals.push(log);
                                    }
                                });
                            }

                            return displayMeals.length > 0 ? (
                                displayMeals.map((meal, index) => (
                                    <MealCard
                                        key={index}
                                        meal={meal}
                                        onPress={() => onMealPress(meal)}
                                    />
                                ))
                            ) : (
                                <View style={styles.emptyContainer}>
                                    <Text style={styles.emptyText}>No AI meals yet. Use the (+) button to analyze!</Text>
                                </View>
                            );
                        })()}
                    </View>
                    <View style={{ height: verticalScale(120) }} />
                </View>
            </ScrollView>
        </View>
    );
};

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: "#000" },
    loader: { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: '#000' },
    heroLayer: {
        position: 'absolute',
        top: 0,
        left: 0,
        right: 0,
        height: verticalScale(440),
        zIndex: 0,
    },
    heroSpacer: {
        height: verticalScale(380), // Adjust this to show desired amount of banner
    },
    scrollContent: {
        flexGrow: 1,
    },
    contentBody: {
        backgroundColor: '#FFF',
        paddingHorizontal: moderateScale(20),
        zIndex: 2,
        minHeight: SCREEN_HEIGHT - verticalScale(60),
    },
    sheetHeader: {
        backgroundColor: '#FFF',
        borderTopLeftRadius: moderateScale(32),
        borderTopRightRadius: moderateScale(32),
        paddingTop: verticalScale(10),
        zIndex: 2,
    },
    stickyCalendarWrapper: {
        backgroundColor: '#FFF',
        paddingBottom: 0, // Removed extra padding
        zIndex: 10,
    },
    sheetHandle: {
        width: moderateScale(40),
        height: verticalScale(5),
        borderRadius: moderateScale(2.5),
        backgroundColor: '#E0E0E0',
        alignSelf: 'center',
        marginBottom: verticalScale(20),
    },
    sectionHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'baseline',
        marginBottom: verticalScale(16),
        marginTop: verticalScale(24)
    },
    sectionTitle: { fontSize: moderateScale(22), fontWeight: '900', color: '#000' },
    seeMore: { fontSize: moderateScale(12), color: '#888', fontWeight: '700' },
    gridContainer: { flexDirection: 'column', paddingBottom: 20 },
    emptyContainer: { width: '100%', padding: moderateScale(40), alignItems: 'center' },
    emptyText: { textAlign: 'center', color: '#999', fontSize: moderateScale(14) },
    macroSummary: {
        marginTop: 0,
        backgroundColor: '#fff',
        borderRadius: moderateScale(24),
        padding: moderateScale(24),
        shadowColor: '#000',
        shadowOffset: { width: 0, height: verticalScale(4) },
        shadowOpacity: 0.05,
        shadowRadius: moderateScale(15),
        elevation: 2
    },
    macroTitle: { fontSize: moderateScale(12), fontWeight: '900', color: '#BBB', letterSpacing: 2, marginBottom: verticalScale(16) },
});

export default Dashboard;
