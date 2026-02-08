import { Dimensions, PixelRatio } from 'react-native';

const { width, height } = Dimensions.get('window');

// Guideline sizes are based on standard ~5" screen mobile device (iPhone 11 / Pixel standard)
const guidelineBaseWidth = 375;
const guidelineBaseHeight = 812;

/**
 * Scale based on width.
 * Good for padding, margin, width, fontSize.
 */
const scale = size => width / guidelineBaseWidth * size;

/**
 * Scale based on height.
 * Good for height.
 */
const verticalScale = size => height / guidelineBaseHeight * size;

/**
 * Moderate scale.
 * Good for padding, margin, fontSize when you don't want it to scale too aggressively on tablets.
 * factor = 0.5 means it splits the difference between direct scaling and no scaling.
 */
const moderateScale = (size, factor = 0.5) => size + (scale(size) - size) * factor;

export { scale, verticalScale, moderateScale, width as SCREEN_WIDTH, height as SCREEN_HEIGHT };
