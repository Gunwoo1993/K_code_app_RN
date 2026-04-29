import React from 'react';
import { RouteProp, useRoute } from '@react-navigation/native';
import { RootStackParamList } from '../navigation/AppNavigator';
import { View, Text, StyleSheet } from 'react-native';
import { colors } from '../theme/colors';

type PlaceholderRoute = RouteProp<RootStackParamList, keyof RootStackParamList>;

export const PlaceholderScreen: React.FC = () => {
  const route = useRoute<PlaceholderRoute>();
  const title =
    (route.params as { title?: string } | undefined)?.title ?? '준비 중입니다';

  return (
    <View style={styles.container}>
      <View style={styles.card}>
        <Text style={styles.title}>{title}</Text>
        <Text style={styles.body}>
          이 화면은 웹앱 기능을 기반으로 순차적으로 포팅될 예정입니다.
        </Text>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 24,
  },
  card: {
    width: '100%',
    borderRadius: 24,
    backgroundColor: colors.surface,
    paddingHorizontal: 24,
    paddingVertical: 24,
    shadowColor: '#000',
    shadowOpacity: 0.08,
    shadowRadius: 16,
    shadowOffset: { width: 0, height: 8 },
    elevation: 4,
  },
  title: {
    fontSize: 18,
    fontWeight: '800',
    color: colors.textPrimary,
    marginBottom: 8,
  },
  body: {
    fontSize: 13,
    lineHeight: 20,
    color: colors.textSecondary,
  },
});

