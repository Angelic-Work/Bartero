import { Text, type TextProps, StyleSheet } from 'react-native';

import { useThemeColor } from '@/hooks/useThemeColor';

export type DescriptionTextProps = TextProps & {
  lightColor?: string;
  darkColor?: string;
  type?: 'default' | 'title' | 'defaultSemiBold' | 'subtitle' | 'link';
};

export function DescriptionText({
  style,
  lightColor,
  darkColor,
  type = 'default',
  ...rest
}: DescriptionTextProps) {
  const color = useThemeColor({ light: lightColor, dark: darkColor }, 'text');

  return (
    <Text
      style={[
        { color },
        type === 'title' ? styles.title : undefined,
        type === 'subtitle' ? styles.subtitle : undefined,
        style,
      ]}
      {...rest}
    />
  );
}

const styles = StyleSheet.create({
    title: { 
        fontSize: 18, 
        fontWeight: "bold", 
        fontFamily: "Nunito", 
        color: "#46334F", 
        marginTop: 20, 
        marginBottom: 5
        },
      subtitle: { 
        fontSize: 14, 
        fontFamily: "Nunito", 
        color: "#828282", 
        marginBottom: 5
      },
});
