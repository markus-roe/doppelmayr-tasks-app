import { useState } from 'react';
import { Pressable, Text as RNText, TextInput, View, type TextInputProps } from 'react-native';
import { Icon, type IconName } from '@/components/media-icons';
import { selectionHaptic } from '@/lib/haptic';
import { colors } from '@/theme/colors';

export function BrandButton({
  label,
  onPress,
  variant = 'filled',
  icon,
  disabled,
}: {
  label: string;
  onPress: () => void;
  variant?: 'filled' | 'outlined' | 'text';
  icon?: IconName;
  disabled?: boolean;
}) {
  const filled = variant === 'filled';
  const outlined = variant === 'outlined';
  const tint = filled ? colors.snow : outlined && icon ? colors.alpine : colors.night;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      disabled={disabled}
      onPress={() => {
        if (disabled) return;
        selectionHaptic();
        onPress();
      }}
      style={({ pressed }) => ({
        width: '100%',
        minHeight: outlined || filled ? 48 : 44,
        borderRadius: 4,
        borderCurve: 'continuous',
        alignItems: 'center',
        justifyContent: 'center',
        paddingHorizontal: 12,
        backgroundColor: filled ? colors.alpine : colors.snow,
        borderWidth: outlined ? 1 : 0,
        borderColor: colors.alpine,
        opacity: disabled ? 0.45 : pressed ? 0.72 : 1,
        cursor: disabled ? 'auto' : 'pointer',
      })}
    >
      {icon ? (
        <Icon name={icon} color={tint} />
      ) : (
        <RNText
          style={{
            color: tint,
            fontSize: 14,
            lineHeight: 20,
            fontWeight: '600',
            textAlign: 'center',
          }}
        >
          {label}
        </RNText>
      )}
    </Pressable>
  );
}

export function BrandCheckbox({ value }: { value: boolean }) {
  return (
    <View
      pointerEvents="none"
      style={{
        width: 24,
        height: 24,
        borderRadius: 4,
        borderCurve: 'continuous',
        borderWidth: value ? 0 : 1.5,
        borderColor: colors.alpine,
        backgroundColor: value ? colors.alpine : colors.snow,
        alignItems: 'center',
        justifyContent: 'center',
      }}
    >
      {value ? (
        <RNText style={{ color: colors.snow, fontSize: 14, lineHeight: 16, fontWeight: '700' }}>✓</RNText>
      ) : null}
    </View>
  );
}

export function BrandField({
  label,
  value,
  onChange,
  multiline,
  placeholder,
  style,
}: {
  label?: string;
  value: string;
  onChange: (value: string) => void;
  multiline?: boolean;
  placeholder?: string;
  style?: TextInputProps['style'];
}) {
  const [focused, setFocused] = useState(false);
  const inset = focused ? 15 : 16;

  return (
    <View style={{ gap: 6, flex: style ? 1 : undefined }}>
      {label ? (
        <RNText style={{ color: colors.grey3, fontSize: 14, lineHeight: 20, fontWeight: '600' }}>{label}</RNText>
      ) : null}
      <TextInput
        value={value}
        onChangeText={onChange}
        multiline={multiline}
        placeholder={placeholder}
        placeholderTextColor={colors.grey3}
        textAlignVertical={multiline ? 'top' : 'center'}
        selectionColor={colors.alpine}
        cursorColor={colors.alpine}
        onFocus={() => setFocused(true)}
        onBlur={() => setFocused(false)}
        style={[
          {
            minHeight: multiline ? 88 : 52,
            borderRadius: 4,
            borderCurve: 'continuous',
            borderWidth: focused ? 2 : 1,
            borderColor: focused ? colors.alpine : colors.grey1,
            backgroundColor: colors.snow,
            color: colors.night,
            fontSize: 16,
            lineHeight: 22,
            paddingHorizontal: inset,
            paddingVertical: multiline ? inset : 0,
          },
          style,
        ]}
      />
    </View>
  );
}
