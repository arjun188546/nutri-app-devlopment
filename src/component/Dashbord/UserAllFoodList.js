import React, { useState } from "react";
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  ActivityIndicator,
} from "react-native";
import { useNavigation } from "@react-navigation/native";
import { Ionicons } from "@expo/vector-icons";
import MealCard from "../MealCard";

const mealIcons = {
  Breakfast: "sunny-outline",
  Lunch: "restaurant-outline",
  Dinner: "moon-outline",
};

const UserAllFoodList = ({ userFood, userFoodDataIsLoading }) => {
  const navigation = useNavigation();
  const [expandedMeals, setExpandedMeals] = useState({});

  const toggleMeal = (mealType) => {
    setExpandedMeals(prev => ({ ...prev, [mealType]: !prev[mealType] }));
  };

  if (userFoodDataIsLoading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#D4FF00" />
      </View>
    );
  }

  const allFoods = {
    Breakfast: userFood?.breakfast || [],
    Lunch: userFood?.lunch || [],
    Dinner: userFood?.dinner || [],
  };

  const isEmpty = Object.values(allFoods).every(list => list.length === 0);

  if (isEmpty) {
    return (
      <View style={styles.emptyContainer}>
        <Ionicons name="receipt-outline" size={48} color="#DDD" />
        <Text style={styles.emptyText}>Your diary is empty for today.</Text>
      </View>
    );
  }

  const renderFoodItem = (item, mealType) => (
    <TouchableOpacity
      activeOpacity={0.8}
      key={item._id}
      onPress={() =>
        navigation.navigate("DiaryDetail", {
          name: item.item.name,
          calories: item.item.calories,
          protein: item.item.protein,
          fat: item.item.fat,
          carbs: item.item.carbs,
          quantity: item.quantity,
          id: item._id,
          servingSize: item.item.servingSize,
          mealType,
        })
      }
      style={styles.foodItemCard}
    >
      <View style={styles.foodInfo}>
        <Text style={styles.foodName}>{item.item.name}</Text>
        <Text style={styles.foodDetails}>
          {item.quantity} {item.item.servingSize || "serving"}
        </Text>
      </View>
      <View style={styles.calBadge}>
        <Text style={styles.calText}>{item.item.calories}</Text>
        <Text style={styles.unitText}> kcal</Text>
      </View>
    </TouchableOpacity>
  );

  return (
    <View style={styles.container}>
      {Object.entries(allFoods).map(([mealType, items]) => {
        if (items.length === 0) return null;

        // Calculate totals for the meal card
        const totalCalories = Math.round(items.reduce((sum, item) => sum + (item.item.calories || 0), 0));

        // Prepare meal object for MealCard
        // Extract images from items if available (assuming item.item.image or similar might exist)
        // Since we don't have explicit image URLs in the item data shown previously, 
        // we might just not pass imageUri, or pass items to MealCard to let it extract if possible.
        // If items don't have images, MealCard shows placeholder.
        const mealData = {
          mealName: mealType,
          totalCalories: totalCalories,
          items: items,
          // imageUri: items[0]?.item?.image // Example if available
        };

        const isExpanded = expandedMeals[mealType];

        return (
          <View key={mealType} style={styles.mealSection}>
            {/* Header Section with MealCard */}
            <View style={styles.mealHeaderWrapper}>
              <MealCard
                meal={mealData}
                onPress={() => toggleMeal(mealType)}
              />
            </View>

            {/* Expanded List of Items */}
            {isExpanded && (
              <View style={styles.itemsList}>
                {items.map((item) => renderFoodItem(item, mealType))}
              </View>
            )}
          </View>
        );
      })}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: 20,
    marginTop: 20,
  },
  loadingContainer: {
    padding: 60,
    alignItems: 'center',
  },
  emptyContainer: {
    padding: 60,
    alignItems: 'center',
    opacity: 0.5,
  },
  emptyText: {
    marginTop: 12,
    fontSize: 14,
    fontWeight: '600',
    color: '#999',
  },
  mealSection: {
    marginBottom: 10,
  },
  mealHeaderWrapper: {
    marginBottom: 0,
  },
  itemsList: {
    marginTop: -10,
    marginBottom: 20,
    marginLeft: 10,
    borderLeftWidth: 2,
    borderLeftColor: '#F0F0F0',
    paddingLeft: 10,
    paddingTop: 10,
  },
  foodItemCard: {
    backgroundColor: "#fff",
    borderRadius: 12,
    padding: 12,
    marginBottom: 8,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    borderWidth: 1,
    borderColor: '#F5F5F5',
  },
  foodInfo: {
    flex: 1,
  },
  foodName: {
    fontSize: 14,
    fontWeight: "700",
    color: "#1A1A1A",
    marginBottom: 2,
  },
  foodDetails: {
    fontSize: 11,
    color: "#888",
    fontWeight: "600",
  },
  calBadge: {
    flexDirection: 'row',
    alignItems: 'baseline',
    backgroundColor: '#F8F9FA',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
  },
  calText: {
    fontSize: 12,
    fontWeight: "800",
    color: "#000",
  },
  unitText: {
    fontSize: 9,
    color: "#666",
    fontWeight: "700",
  },
});

export default UserAllFoodList;
