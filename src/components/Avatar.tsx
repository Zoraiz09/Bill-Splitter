import { Ionicons } from '@expo/vector-icons';
import { StyleSheet, Text, View } from 'react-native';
import { colors, font } from '../theme';

type Props = {
  initials?: string;
  color?: string;
  size?: number;
  selected?: boolean;
  dimmed?: boolean;
};

/** Round monogram avatar with optional selection check. */
export default function Avatar({ initials = '?', color = colors.primary, size = 56, selected, dimmed }: Props) {
  return (
    <View style={{ width: size, height: size }}>
      <View
        style={[
          styles.circle,
          {
            width: size,
            height: size,
            borderRadius: size / 2,
            backgroundColor: color,
            opacity: dimmed ? 0.45 : 1,
          },
        ]}
      >
        <Text style={[styles.initials, { fontSize: size * 0.34 }]}>{initials.toUpperCase()}</Text>
      </View>
      {selected ? (
        <View style={[styles.check, { borderRadius: 999 }]}>
          <Ionicons name="checkmark" size={11} color="#fff" />
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  circle: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  initials: {
    color: colors.textOnDark,
    fontWeight: font.black,
    letterSpacing: 0.5,
  },
  check: {
    position: 'absolute',
    right: -1,
    bottom: -1,
    width: 18,
    height: 18,
    backgroundColor: colors.card,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: colors.bg,
  },
});
