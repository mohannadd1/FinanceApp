# Design System Documentation

## Overview
This document outlines the comprehensive design system for FinanceApp, providing consistent styling, components, and theming across the application.

## Color Palette

### Primary Colors
- **Primary 500**: `#3B82F6` - Main brand color
- **Primary 600**: `#2563EB` - Darker variant
- **Primary 400**: `#60A5FA` - Lighter variant

### Secondary Colors
- **Secondary 500**: `#8B5CF6` - Purple accent
- **Secondary 600**: `#7C3AED` - Darker variant
- **Secondary 400**: `#A78BFA` - Lighter variant

### Accent Colors
- **Accent 500**: `#4BC9C9` - Teal accent
- **Accent 600**: `#0D9488` - Darker variant
- **Accent 400**: `#2DD4BF` - Lighter variant

## Typography

### Font Sizes
- **xs**: 12px
- **sm**: 14px
- **base**: 16px
- **lg**: 18px
- **xl**: 20px
- **2xl**: 24px
- **3xl**: 30px
- **4xl**: 36px

### Font Weights
- **normal**: 400
- **medium**: 500
- **semibold**: 600
- **bold**: 700

## Spacing System
Based on 8px grid system:
- **xs**: 4px
- **sm**: 8px
- **md**: 16px
- **lg**: 24px
- **xl**: 32px
- **2xl**: 48px
- **3xl**: 64px

## Shadow System
- **sm**: `0 1px 2px rgba(0,0,0,0.05)`
- **base**: `0 1px 3px rgba(0,0,0,0.1)`
- **md**: `0 4px 6px rgba(0,0,0,0.1)`
- **lg**: `0 10px 15px rgba(0,0,0,0.1)`
- **xl**: `0 20px 25px rgba(0,0,0,0.1)`

## Border Radius
- **sm**: 4px
- **base**: 8px
- **md**: 12px
- **lg**: 16px
- **xl**: 20px
- **2xl**: 24px
- **full**: 9999px

## Components

### Cards
- **GlassCard**: Translucent card with blur effect
- **ElevatedCard**: Card with shadow elevation
- **GradientCard**: Card with gradient background

### Buttons
- **PrimaryButton**: Main action button
- **SecondaryButton**: Secondary action button
- **TertiaryButton**: Text-based button
- **GradientButton**: Button with gradient background
- **IconButton**: Button with icon only

### Loading Components
- **Skeleton**: Loading placeholder
- **SkeletonCard**: Card-shaped skeleton
- **SkeletonList**: List-shaped skeleton
- **LoadingSpinner**: Circular loading indicator
- **LoadingOverlay**: Full-screen loading overlay

### Alerts
- **ErrorAlert**: Error message display
- **SuccessAlert**: Success message display
- **Toast**: Temporary notification
- **EmptyState**: Empty state placeholder
- **ErrorBoundary**: Error boundary component

## Theme Support
- **Light Mode**: Default theme
- **Dark Mode**: Dark variant
- **High Contrast**: Accessibility mode
- **Auto Mode**: System preference detection

## Usage Examples

### Basic Card
```tsx
import { GlassCard, CardContent } from './components/Cards';

<GlassCard variant="medium" elevation="md">
  <CardContent>
    <Text>Card content</Text>
  </CardContent>
</GlassCard>
```

### Primary Button
```tsx
import { PrimaryButton } from './components/Buttons';

<PrimaryButton
  title="Click Me"
  onPress={() => console.log('Pressed')}
  size="md"
/>
```

### Loading State
```tsx
import { SkeletonCard } from './components/Loading';

<SkeletonCard width={200} height={100} />
```

## Accessibility
- Minimum 44px touch targets
- Screen reader support
- High contrast mode
- Dynamic font scaling
- Proper color contrast ratios

## Best Practices
1. Use consistent spacing with the 8px grid
2. Apply shadows according to elevation hierarchy
3. Use semantic color names
4. Ensure proper contrast ratios
5. Test with accessibility tools
6. Support dynamic font sizes
7. Use proper touch target sizes

