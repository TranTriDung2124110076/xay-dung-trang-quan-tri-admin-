import { useWindowDimensions } from 'react-native';
import { PremiumTokens } from '../theme';

export const SIDEBAR_WIDTH = 256;

export function useResponsiveLayout() {
  const { width, height } = useWindowDimensions();
  const isCompact = width < PremiumTokens.breakpoints.compact;
  const isDesktop = width >= PremiumTokens.breakpoints.wide;
  const isTablet = width >= PremiumTokens.breakpoints.tablet && !isDesktop;

  const horizontalPadding = isDesktop
    ? 28
    : isTablet
    ? 24
    : isCompact
    ? 14
    : 18;

  const availableWidth = isDesktop ? width - SIDEBAR_WIDTH : width;
  const contentMaxWidth = isDesktop ? 1080 : 820;

  return {
    width,
    height,
    isCompact,
    isTablet,
    isDesktop,
    horizontalPadding,
    contentMaxWidth,
    contentWidth: Math.min(availableWidth - horizontalPadding * 2, contentMaxWidth),
    columns: isDesktop ? 4 : isTablet ? 4 : 2,
  };
}
