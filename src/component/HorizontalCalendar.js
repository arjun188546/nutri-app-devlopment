import React, { useState, useEffect } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, ScrollView } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { verticalScale, moderateScale } from '../utils/Responsive';

const HorizontalCalendar = ({ selectedDate, onDateSelect }) => {
    // ... logic remains same ...
    const [currentWeek, setCurrentWeek] = useState(() => {
        return selectedDate ? new Date(selectedDate) : new Date();
    });

    // Update calendar if selectedDate changes significantly (optional, but good for sync)
    // For now, let's just make sure initial state is correct.

    const getDaysInWeek = (date) => {
        const days = [];
        const startOfWeek = new Date(date);
        startOfWeek.setDate(date.getDate() - date.getDay()); // Go to Sunday

        for (let i = 0; i < 7; i++) {
            const day = new Date(startOfWeek);
            day.setDate(startOfWeek.getDate() + i);
            days.push(day);
        }
        return days;
    };

    const days = getDaysInWeek(currentWeek);

    const isSameDay = (d1, d2) => {
        return d1.getFullYear() === d2.getFullYear() &&
            d1.getMonth() === d2.getMonth() &&
            d1.getDate() === d2.getDate();
    };

    const handlePrevWeek = () => {
        const prev = new Date(currentWeek);
        prev.setDate(currentWeek.getDate() - 7);
        setCurrentWeek(prev);
    };

    const handleNextWeek = () => {
        const next = new Date(currentWeek);
        next.setDate(currentWeek.getDate() + 7);
        setCurrentWeek(next);
    };

    const formatDateHeader = (date) => {
        const months = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
        return `${months[date.getMonth()]} ${date.getFullYear()}`;
    };

    const getDayName = (date) => {
        const dayNames = ['S', 'M', 'T', 'W', 'T', 'F', 'S'];
        return dayNames[date.getDay()];
    };

    return (
        <View style={styles.container}>
            <View style={styles.header}>
                <Text style={styles.monthText}>{formatDateHeader(currentWeek)}</Text>
                <View style={styles.navButtons}>
                    <TouchableOpacity onPress={handlePrevWeek} style={styles.navButton}>
                        <Ionicons name="chevron-back" size={moderateScale(20)} color="#555" />
                    </TouchableOpacity>
                    <TouchableOpacity onPress={handleNextWeek} style={styles.navButton}>
                        <Ionicons name="chevron-forward" size={moderateScale(20)} color="#555" />
                    </TouchableOpacity>
                </View>
            </View>

            <View style={styles.daysContainer}>
                {days.map((day, index) => {
                    // Fix timezone issue: Create date string from local date components
                    const year = day.getFullYear();
                    const month = String(day.getMonth() + 1).padStart(2, '0');
                    const dateNum = String(day.getDate()).padStart(2, '0');
                    const dayString = `${year}-${month}-${dateNum}`;

                    const isSelected = dayString === selectedDate;

                    // Check if day is in the future
                    const today = new Date();
                    today.setHours(0, 0, 0, 0);
                    const dayDate = new Date(day);
                    dayDate.setHours(0, 0, 0, 0);
                    const isFuture = dayDate > today;

                    return (
                        <TouchableOpacity
                            key={index}
                            style={[
                                styles.dayBox,
                                isSelected && styles.selectedDayBox,
                                isFuture && styles.disabledDayBox
                            ]}
                            onPress={() => !isFuture && onDateSelect(dayString)}
                            disabled={isFuture}
                        >
                            <Text style={[
                                styles.dayName,
                                isSelected && styles.selectedDayText,
                                isFuture && styles.disabledDayText
                            ]}>
                                {getDayName(day)}
                            </Text>
                            <Text style={[
                                styles.dateText,
                                isSelected && styles.selectedDayText,
                                isFuture && styles.disabledDayText
                            ]}>
                                {day.getDate().toString().padStart(2, '0')}
                            </Text>
                        </TouchableOpacity>
                    );
                })}
            </View>
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        backgroundColor: '#fff',
        borderRadius: moderateScale(20),
        padding: moderateScale(15),
        marginHorizontal: moderateScale(15),
        marginVertical: 0,
        marginBottom: verticalScale(10),
        shadowColor: '#000',
        shadowOffset: { width: 0, height: verticalScale(2) },
        shadowOpacity: 0.05,
        shadowRadius: moderateScale(10),
        elevation: 3,
    },
    header: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: verticalScale(15),
    },
    monthText: {
        fontSize: moderateScale(18),
        fontWeight: 'bold',
        color: '#333',
    },
    navButtons: {
        flexDirection: 'row',
    },
    navButton: {
        padding: moderateScale(5),
        marginLeft: moderateScale(10),
        backgroundColor: '#f5f5f5',
        borderRadius: moderateScale(15),
    },
    daysContainer: {
        flexDirection: 'row',
        justifyContent: 'space-between',
    },
    dayBox: {
        alignItems: 'center',
        justifyContent: 'center',
        paddingVertical: verticalScale(10),
        paddingHorizontal: moderateScale(8),
        borderRadius: moderateScale(15),
        width: moderateScale(40),
    },
    selectedDayBox: {
        backgroundColor: '#E5EBF1', // Light blue/slate tint matching #30475E
    },
    dayName: {
        fontSize: moderateScale(12),
        color: '#BBB',
        marginBottom: verticalScale(5),
    },
    dateText: {
        fontSize: moderateScale(14),
        fontWeight: '600',
        color: '#333',
    },
    selectedDayText: {
        color: '#30475E', // Darker green for text when selected
    },
    disabledDayBox: {
        opacity: 0.5,
    },
    disabledDayText: {
        color: '#E0E0E0',
    },
});

export default HorizontalCalendar;
